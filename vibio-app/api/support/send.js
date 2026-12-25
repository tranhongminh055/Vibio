import {
  getSupportEnv,
  createOrReuseTicket,
  appendMessage
} from '../_lib/supportStore.js';
import {
  sendSupportEmailToAdmin,
  starSupportEmailInInbox
} from '../_lib/gmailService.js';

function getRequestOrigin(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'vibio-app.vercel.app';
  return `${proto}://${host}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const env = getSupportEnv();
  if (!env.configured) {
    return res.status(503).json({
      error: `Hệ thống hỗ trợ chưa cấu hình biến môi trường: ${env.missing.join(', ')}`,
      configured: false,
      missing: env.missing
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const clientToken = String(body.clientToken || '').trim();
    const userName = String(body.userName || '').trim();
    const userEmail = String(body.userEmail || '').trim().toLowerCase();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();
    const ticketCode = String(body.ticketCode || '').trim();

    if (!clientToken || !userName || !userEmail || !message) {
      return res.status(400).json({
        error: 'Vui lòng nhập đầy đủ họ tên, email và nội dung cần hỗ trợ.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
      return res.status(400).json({ error: 'Địa chỉ email không hợp lệ.' });
    }

    if (message.length > 5000) {
      return res.status(400).json({ error: 'Nội dung tin nhắn quá dài (tối đa 5000 ký tự).' });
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
      siteOrigin: getRequestOrigin(req)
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
      ticket,
      message: savedMessage,
      starred
    });
  } catch (err) {
    console.error('POST /api/support/send failed:', err);
    return res.status(500).json({
      error: err.message || 'Không thể gửi yêu cầu hỗ trợ lúc này.'
    });
  }
}

