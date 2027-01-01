import {
  getSupportEnv,
  createOrReuseTicket,
  appendMessage
} from '../_lib/supportStore.js';
import {
  sendSupportEmailToAdmin,
  starSupportEmailInInbox
} from '../_lib/gmailService.js';
import {
  CANONICAL_ORIGIN,
  applyApiSecurityHeaders,
  assertSameOrigin,
  checkRateLimit,
  isValidClientToken,
  isValidEmail,
  isValidTicketCode,
  sanitizeSingleLine,
  sanitizeText
} from '../_lib/security.js';

export default async function handler(req, res) {
  applyApiSecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!assertSameOrigin(req, { requireHeader: true })) {
    return res.status(403).json({ error: 'Yêu cầu không hợp lệ.' });
  }

  const rl = checkRateLimit(req, {
    namespace: 'support-send',
    limit: 5,
    windowMs: 10 * 60 * 1000
  });
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: 'Bạn gửi quá nhanh. Vui lòng chờ vài phút trước khi gửi tiếp.'
    });
  }

  const env = getSupportEnv();
  if (!env.configured) {
    return res.status(503).json({
      error: 'Hệ thống hỗ trợ đang tạm bảo trì. Vui lòng thử lại sau.',
      configured: false
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const clientToken = String(body.clientToken || '').trim();
    const userName = sanitizeSingleLine(body.userName, 80);
    const userEmail = String(body.userEmail || '').trim().toLowerCase();
    const subject = sanitizeSingleLine(body.subject, 160);
    const message = sanitizeText(body.message, 3000);
    const rawTicketCode = String(body.ticketCode || '').trim().toUpperCase();
    const ticketCode = rawTicketCode && isValidTicketCode(rawTicketCode) ? rawTicketCode : '';

    if (!isValidClientToken(clientToken) || !userName || !userEmail || !message) {
      return res.status(400).json({
        error: 'Vui lòng nhập đầy đủ họ tên, email và nội dung cần hỗ trợ.'
      });
    }

    if (!isValidEmail(userEmail)) {
      return res.status(400).json({ error: 'Địa chỉ email không hợp lệ.' });
    }

    const ticket = await createOrReuseTicket({
      ticketCode,
      clientToken,
      userName,
      userEmail,
      subject
    });

    const emailMessageId = await sendSupportEmailToAdmin({
      ticketCode: ticket.ticket_code,
      userName: ticket.user_name,
      userEmail: ticket.user_email,
      subject: ticket.subject,
      message,
      siteOrigin: CANONICAL_ORIGIN
    });

    const savedMessage = await appendMessage({
      ticketId: ticket.id,
      senderRole: 'user',
      senderName: userName,
      body: message,
      emailMessageId
    });

    const starred = await starSupportEmailInInbox(ticket.ticket_code);

    return res.status(200).json({
      ok: true,
      ticket: {
        ticket_code: ticket.ticket_code,
        subject: ticket.subject,
        status: ticket.status
      },
      message: savedMessage
        ? {
          id: savedMessage.id,
          sender_role: savedMessage.sender_role,
          sender_name: savedMessage.sender_name,
          body: savedMessage.body,
          created_at: savedMessage.created_at
        }
        : null,
      starred
    });
  } catch (err) {
    console.error('POST /api/support/send failed:', err.message);
    return res.status(500).json({
      error: 'Không thể gửi yêu cầu hỗ trợ lúc này. Vui lòng thử lại sau.'
    });
  }
}
