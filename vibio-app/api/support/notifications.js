import {
  getSupportEnv,
  listClientNotifications,
  markClientNotificationsRead
} from '../_lib/supportStore.js';
import { syncAdminRepliesFromGmail } from '../_lib/gmailService.js';
import {
  applyApiSecurityHeaders,
  assertSameOrigin,
  checkRateLimit,
  isValidClientToken
} from '../_lib/security.js';

export default async function handler(req, res) {
  applyApiSecurityHeaders(res);

  if (!assertSameOrigin(req, { requireHeader: req.method === 'POST' })) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  const rl = checkRateLimit(req, {
    namespace: 'support-notif',
    limit: 45,
    windowMs: 60 * 1000
  });
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({ error: 'Quá nhiều yêu cầu.' });
  }

  const env = getSupportEnv();

  if (req.method === 'GET') {
    if (!env.dbConfigured) {
      return res.status(200).json({
        ok: true,
        configured: false,
        unreadCount: 0,
        notifications: []
      });
    }

    try {
      const clientToken = String(req.query?.clientToken || '').trim();
      if (!isValidClientToken(clientToken)) {
        return res.status(200).json({
          ok: true,
          configured: env.configured,
          unreadCount: 0,
          notifications: []
        });
      }

      if (env.mailConfigured) {
        // Always rate-limited passive sync for public callers
        await syncAdminRepliesFromGmail({ force: false });
      }

      const data = await listClientNotifications({ clientToken });
      return res.status(200).json({
        ok: true,
        configured: env.configured,
        ...data
      });
    } catch (err) {
      console.error('GET /api/support/notifications failed:', err.message);
      return res.status(500).json({ error: 'Không thể tải thông báo.' });
    }
  }

  if (req.method === 'POST') {
    if (!env.dbConfigured) {
      return res.status(200).json({ ok: true, unreadCount: 0, notifications: [] });
    }
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const clientToken = String(body.clientToken || '').trim();
      if (!isValidClientToken(clientToken)) {
        return res.status(400).json({ error: 'Phiên làm việc không hợp lệ.' });
      }
      const notificationId = body.notificationId ?? null;
      const data = await markClientNotificationsRead({ clientToken, notificationId });
      return res.status(200).json({ ok: true, ...data });
    } catch (err) {
      console.error('POST /api/support/notifications failed:', err.message);
      return res.status(500).json({ error: 'Không thể cập nhật trạng thái thông báo.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
