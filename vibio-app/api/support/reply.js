import {
  getSupportEnv,
  getTicketByCode,
  appendMessage,
  createReplyNotification,
  sbFetch
} from '../_lib/supportStore.js';
import { sendReplyEmailToUser } from '../_lib/gmailService.js';
import {
  applyApiSecurityHeaders,
  assertSameOrigin,
  checkRateLimit,
  timingSafeEqualSecret,
  isValidTicketCode,
  sanitizeText
} from '../_lib/security.js';

export default async function handler(req, res) {
  applyApiSecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!assertSameOrigin(req, { requireHeader: true })) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  const env = getSupportEnv();
  if (!env.configured) {
    return res.status(503).json({ error: 'Hệ thống hỗ trợ chưa sẵn sàng.' });
  }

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

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const ticketCode = String(body.ticketCode || '').trim().toUpperCase();
    const action = String(body.action || 'reply');

    if (!isValidTicketCode(ticketCode)) {
      return res.status(400).json({ error: 'Mã yêu cầu hỗ trợ không hợp lệ.' });
    }

    const ticket = await getTicketByCode(ticketCode);
    if (!ticket) {
      return res.status(404).json({ error: `Không tìm thấy yêu cầu #${ticketCode}.` });
    }

    if (action === 'togglePin') {
      const nextPinned = !ticket.is_pinned;
      await sbFetch(`support_tickets?id=eq.${Number(ticket.id)}`, {
        method: 'PATCH',
        body: { is_pinned: nextPinned }
      });
      return res.status(200).json({ ok: true, is_pinned: nextPinned });
    }

    const replyBody = sanitizeText(body.replyBody, 4000);
    if (!replyBody) {
      return res.status(400).json({ error: 'Vui lòng nhập nội dung phản hồi.' });
    }

    const emailMessageId = await sendReplyEmailToUser({
      ticketCode: ticket.ticket_code,
      userEmail: ticket.user_email,
      userName: ticket.user_name,
      replyBody
    });

    const savedMessage = await appendMessage({
      ticketId: ticket.id,
      senderRole: 'admin',
      senderName: 'Hỗ trợ VIBIO',
      body: replyBody,
      emailMessageId
    });

    const notification = await createReplyNotification({
      ticket,
      replyBody
    });

    return res.status(200).json({
      ok: true,
      message: savedMessage,
      notification
    });
  } catch (err) {
    console.error('POST /api/support/reply failed:', err.message);
    return res.status(500).json({ error: 'Không thể gửi phản hồi lúc này.' });
  }
}
