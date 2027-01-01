import {
  getSupportEnv,
  getTicketsForClient,
  getAllTicketsForAdmin
} from '../_lib/supportStore.js';
import { syncAdminRepliesFromGmail } from '../_lib/gmailService.js';
import {
  applyApiSecurityHeaders,
  assertSameOrigin,
  checkRateLimit,
  timingSafeEqualSecret,
  isValidClientToken
} from '../_lib/security.js';

export default async function handler(req, res) {
  applyApiSecurityHeaders(res);

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!assertSameOrigin(req, { requireHeader: false })) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  const env = getSupportEnv();
  if (!env.dbConfigured) {
    return res.status(200).json({
      ok: true,
      configured: false,
      tickets: []
    });
  }

  try {
    const isAdmin = req.query?.admin === '1';
    if (isAdmin) {
      const providedSecret = String(req.headers['x-admin-secret'] || '').trim();
      const expectedSecret = env.adminSecret || env.gmailAppPassword;
      if (!timingSafeEqualSecret(providedSecret, expectedSecret)) {
        const failLimit = checkRateLimit(req, {
          namespace: 'admin-auth-fail',
          limit: 6,
          windowMs: 15 * 60 * 1000
        });
        if (!failLimit.allowed) {
          res.setHeader('Retry-After', String(failLimit.retryAfterSec));
          return res.status(429).json({ error: 'Quá nhiều lần thử sai. Vui lòng thử lại sau 15 phút.' });
        }
        return res.status(401).json({ error: 'Sai mật khẩu quản trị.' });
      }

      if (req.query?.sync === '1' && env.mailConfigured) {
        await syncAdminRepliesFromGmail({ force: true });
      }
      const tickets = await getAllTicketsForAdmin();
      return res.status(200).json({ ok: true, configured: env.configured, tickets });
    }

    const rl = checkRateLimit(req, {
      namespace: 'support-tickets',
      limit: 40,
      windowMs: 60 * 1000
    });
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      return res.status(429).json({ error: 'Quá nhiều yêu cầu. Vui lòng chờ giây lát.' });
    }

    const clientToken = String(req.query?.clientToken || '').trim();
    if (!isValidClientToken(clientToken)) {
      return res.status(200).json({ ok: true, configured: env.configured, tickets: [] });
    }

    if (env.mailConfigured) {
      // Never allow unauthenticated callers to bypass IMAP sync throttle
      await syncAdminRepliesFromGmail({ force: false });
    }

    const tickets = await getTicketsForClient({ clientToken });
    return res.status(200).json({
      ok: true,
      configured: env.configured,
      tickets
    });
  } catch (err) {
    console.error('GET /api/support/tickets failed:', err.message);
    return res.status(500).json({ error: 'Không thể tải danh sách hỗ trợ lúc này.' });
  }
}
