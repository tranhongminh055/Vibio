import {
  getSupportEnv,
  listClientNotifications,
  markClientNotificationsRead
} from '../_lib/supportStore.js';
import { syncAdminRepliesFromGmail } from '../_lib/gmailService.js';

export default async function handler(req, res) {
  const env = getSupportEnv();

  if (req.method === 'GET') {
    if (!env.dbConfigured) {
      return res.status(200).json({
        ok: true,
        configured: false,
        missing: env.missing,
        unreadCount: 0,
        notifications: []
      });
    }

    try {
      const clientToken = String(req.query?.clientToken || '').trim();
      const userEmail = String(req.query?.email || '').trim().toLowerCase();
      if (!clientToken && !userEmail) {
        return res.status(200).json({
          ok: true,
          configured: env.configured,
          missing: env.missing,
          unreadCount: 0,
          notifications: []
        });
      }

      if (env.mailConfigured) {
        await syncAdminRepliesFromGmail({ force: req.query?.force === '1' });
      }

      const data = await listClientNotifications({ clientToken, userEmail });
      return res.status(200).json({
        ok: true,
        configured: env.configured,
        missing: env.missing,
        ...data
      });
    } catch (err) {
      console.error('GET /api/support/notifications failed:', err);
      return res.status(500).json({ error: err.message || 'Không thể tải thông báo.' });
    }
  }

  if (req.method === 'POST') {
    if (!env.dbConfigured) {
      return res.status(200).json({ ok: true, unreadCount: 0, notifications: [] });
    }
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const clientToken = String(body.clientToken || '').trim();
      const userEmail = String(body.email || '').trim().toLowerCase();
      const notificationId = body.notificationId || null;
      const data = await markClientNotificationsRead({ clientToken, userEmail, notificationId });
      return res.status(200).json({ ok: true, ...data });
    } catch (err) {
      console.error('POST /api/support/notifications failed:', err);
      return res.status(500).json({ error: err.message || 'Không thể cập nhật trạng thái thông báo.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}

