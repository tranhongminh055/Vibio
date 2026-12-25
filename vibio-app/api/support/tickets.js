import {
  getSupportEnv,
  getTicketsForClient,
  getAllTicketsForAdmin
} from '../_lib/supportStore.js';
import { syncAdminRepliesFromGmail } from '../_lib/gmailService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const env = getSupportEnv();
  if (!env.dbConfigured) {
    return res.status(200).json({
      ok: true,
      configured: false,
      missing: env.missing,
      tickets: []
    });
  }

  try {
    const isAdmin = req.query?.admin === '1';
    if (isAdmin) {
      const providedSecret = String(req.headers['x-admin-secret'] || '').trim();
      const expectedSecret = env.adminSecret || env.gmailAppPassword;
      if (!expectedSecret || !providedSecret || providedSecret !== expectedSecret) {
        return res.status(401).json({ error: 'Sai mật khẩu quản trị hỗ trợ.' });
      }
      if (req.query?.sync === '1' && env.mailConfigured) {
        await syncAdminRepliesFromGmail({ force: true });
      }
      const tickets = await getAllTicketsForAdmin();
      return res.status(200).json({ ok: true, configured: env.configured, tickets });
    }

    const clientToken = String(req.query?.clientToken || '').trim();
    const userEmail = String(req.query?.email || '').trim().toLowerCase();
    if (!clientToken && !userEmail) {
      return res.status(200).json({ ok: true, configured: env.configured, tickets: [] });
    }

    if (req.query?.sync === '1' && env.mailConfigured) {
      await syncAdminRepliesFromGmail({ force: true });
    } else if (env.mailConfigured) {
      await syncAdminRepliesFromGmail({ force: false });
    }

    const tickets = await getTicketsForClient({ clientToken, userEmail });
    return res.status(200).json({
      ok: true,
      configured: env.configured,
      missing: env.missing,
      tickets
    });
  } catch (err) {
    console.error('GET /api/support/tickets failed:', err);
    return res.status(500).json({ error: err.message || 'Không thể tải danh sách hỗ trợ.' });
  }
}

