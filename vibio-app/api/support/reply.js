import {
  getSupportEnv,
  getTicketByCode,
  appendMessage,
  createReplyNotification,
  sbFetch
} from '../_lib/supportStore.js';
import { sendReplyEmailToUser } from '../_lib/gmailService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const env = getSupportEnv();
  if (!env.configured) {
    return res.status(503).json({
      error: `Hệ thống hỗ trợ chưa cấu hình biến môi trường: ${env.missing.join(', ')}`,
      missing: env.missing
    });
  }

  const providedSecret = String(req.headers['x-admin-secret'] || '').trim();
  const expectedSecret = env.adminSecret || env.gmailAppPassword;
  if (!expectedSecret || !providedSecret || providedSecret !== expectedSecret) {
    return res.status(401).json({ error: 'Không đúng mật khẩu quản trị hỗ trợ.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const ticketCode = String(body.ticketCode || '').trim();
    const action = String(body.action || 'reply');

    if (!ticketCode) {
      return res.status(400).json({ error: 'Thiếu mã yêu cầu hỗ trợ (ticketCode).' });
    }

    const ticket = await getTicketByCode(ticketCode);
    if (!ticket) {
      return res.status(404).json({ error: `Không tìm thấy yêu cầu #${ticketCode}.` });
    }

    if (action === 'togglePin') {
      const nextPinned = !ticket.is_pinned;
      await sbFetch(`support_tickets?id=eq.${ticket.id}`, {
        method: 'PATCH',
        body: { is_pinned: nextPinned }
      });
      return res.status(200).json({ ok: true, is_pinned: nextPinned });
    }

    const replyBody = String(body.replyBody || '').trim();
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
    console.error('POST /api/support/reply failed:', err);
    return res.status(500).json({ error: err.message || 'Không thể gửi phản hồi.' });
  }
}

