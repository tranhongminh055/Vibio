import nodemailer from 'nodemailer';
import { ImapFlow } from 'imapflow';
import {
  getSupportEnv,
  getTicketByCode,
  appendMessage,
  createReplyNotification
} from './supportStore.js';

let lastSyncAt = 0;
let syncPromise = null;

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createTransporter() {
  const { gmailUser, gmailAppPassword } = getSupportEnv();
  if (!gmailAppPassword) {
    throw new Error('Missing GMAIL_APP_PASSWORD environment variable');
  }
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: gmailUser,
      pass: gmailAppPassword
    }
  });
}

export async function sendSupportEmailToAdmin({
  ticketCode,
  userName,
  userEmail,
  subject,
  message,
  siteOrigin
}) {
  const { gmailUser } = getSupportEnv();
  const transporter = createTransporter();
  const adminUrl = `${siteOrigin || 'https://vibio-app.vercel.app'}/support-admin?ticket=${encodeURIComponent(ticketCode)}`;
  const emailSubject = `[VIBIO-SUPPORT #${ticketCode}] ${subject || 'Yêu cầu hỗ trợ'} — ${userName}`;

  const info = await transporter.sendMail({
    from: `"VIBIO Hỗ Trợ" <${gmailUser}>`,
    to: gmailUser,
    replyTo: `"${userName}" <${userEmail}>`,
    subject: emailSubject,
    headers: {
      'X-Priority': '1 (Highest)',
      'X-MSMail-Priority': 'High',
      Importance: 'High',
      'X-VIBIO-Origin': 'system'
    },
    text: [
      `YÊU CẦU HỖ TRỢ TỪ VIBIO [#${ticketCode}]`,
      `Người gửi: ${userName} (${userEmail})`,
      `Chủ đề: ${subject || 'Hỗ trợ chung'}`,
      '',
      'Nội dung tin nhắn:',
      message,
      '',
      '---',
      'Cách 1: Bấm Reply ngay email này (giữ nguyên mã #' + ticketCode + ' trên tiêu đề).',
      'Hệ thống sẽ tự động gửi email cho khách và đồng bộ lên chuông thông báo web.',
      `Cách 2: Trả lời nhanh tại: ${adminUrl}`
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #0d0d12; color: #ffffff; padding: 24px; border-radius: 14px; border: 1px solid #2b2b36;">
        <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #262632; padding-bottom:14px; margin-bottom:18px;">
          <span style="font-size:20px; font-weight:800; color:#e50914;">VIBIO HỖ TRỢ</span>
          <span style="background:#e50914; color:#fff; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700;">#${escapeHtml(ticketCode)}</span>
        </div>
        <p style="margin:0 0 8px;"><strong>Người gửi:</strong> ${escapeHtml(userName)} &lt;${escapeHtml(userEmail)}&gt;</p>
        <p style="margin:0 0 16px;"><strong>Chủ đề:</strong> ${escapeHtml(subject || 'Hỗ trợ người dùng VIBIO')}</p>
        <div style="background:#171721; border-left:4px solid #00d23a; padding:14px 16px; border-radius:8px; white-space:pre-wrap; line-height:1.6; color:#f3f4f6;">${escapeHtml(message)}</div>
        <div style="margin-top:20px; padding-top:16px; border-top:1px solid #262632;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block; background:#00d23a; color:#000000; text-decoration:none; font-weight:800; padding:10px 18px; border-radius:999px;">Trả lời nhanh &amp; đẩy thông báo web</a>
          <p style="margin-top:12px; font-size:12px; color:#9ca3af;">
            Hoặc bấm <strong>Reply</strong> trực tiếp email này (giữ nguyên mã <strong>#${escapeHtml(ticketCode)}</strong> trên tiêu đề): phản hồi sẽ gửi về <strong>${escapeHtml(userEmail)}</strong> và tự đồng bộ vào chuông thông báo trên web.
          </p>
        </div>
      </div>
    `
  });

  return info.messageId;
}

export async function sendReplyEmailToUser({ ticketCode, userEmail, userName, replyBody }) {
  const { gmailUser } = getSupportEnv();
  const transporter = createTransporter();

  const info = await transporter.sendMail({
    from: `"VIBIO Hỗ Trợ" <${gmailUser}>`,
    to: userEmail,
    replyTo: gmailUser,
    subject: `Re: [VIBIO-SUPPORT #${ticketCode}] Phản hồi hỗ trợ từ VIBIO`,
    headers: {
      'X-VIBIO-Origin': 'system'
    },
    text: [
      `Xin chào ${userName || 'bạn'},`,
      '',
      'Đội ngũ hỗ trợ VIBIO vừa phản hồi yêu cầu #' + ticketCode + ' của bạn:',
      '',
      replyBody,
      '',
      '---',
      'Bạn có thể xem lại cuộc trò chuyện và thông báo trực tiếp trên website VIBIO.'
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #0d0d12; color: #ffffff; padding: 24px; border-radius: 14px; border: 1px solid #2b2b36;">
        <div style="margin-bottom:14px;">
          <span style="font-size:20px; font-weight:800; color:#e50914;">VIBIO</span>
          <span style="color:#9ca3af; font-size:13px; margin-left:8px;">Phản hồi hỗ trợ #${escapeHtml(ticketCode)}</span>
        </div>
        <p style="margin:0 0 12px;">Xin chào <strong>${escapeHtml(userName || 'bạn')}</strong>,</p>
        <div style="background:#171721; border-left:4px solid #00d23a; padding:14px 16px; border-radius:8px; white-space:pre-wrap; line-height:1.6; color:#f3f4f6;">${escapeHtml(replyBody)}</div>
        <p style="margin-top:16px; font-size:12px; color:#9ca3af;">
          Thông báo phản hồi này cũng đã được hiển thị trên biểu tượng chuông thông báo tại website VIBIO.
        </p>
      </div>
    `
  });

  return info.messageId;
}

function createImapClient() {
  const { gmailUser, gmailAppPassword } = getSupportEnv();
  return new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: {
      user: gmailUser,
      pass: gmailAppPassword
    },
    logger: false,
    connectionTimeout: 7000,
    greetingTimeout: 7000
  });
}

export async function starSupportEmailInInbox(ticketCode) {
  const { gmailAppPassword } = getSupportEnv();
  if (!gmailAppPassword) return false;

  const client = createImapClient();
  try {
    await client.connect();
    const lock = await client.getMailboxLock('INBOX');
    try {
      await new Promise((r) => setTimeout(r, 1100));
      const uids = await client.search({
        subject: `[VIBIO-SUPPORT #${ticketCode}]`
      }, { uid: true });
      if (uids?.length > 0) {
        await client.messageFlagsAdd(uids, ['\\Flagged'], { uid: true });
        return true;
      }
      return false;
    } finally {
      lock.release();
    }
  } catch (err) {
    console.error('IMAP star warning:', err.message);
    return false;
  } finally {
    await client.logout().catch(() => {});
  }
}

function extractPlainTextFromRawSource(rawText) {
  if (!rawText) return '';
  let text = rawText;

  // Extract text/plain section if multipart email
  const boundaryMatch = rawText.match(/boundary="?([^"\r\n;]+)"?/i);
  if (boundaryMatch) {
    const boundary = boundaryMatch[1];
    const parts = rawText.split(`--${boundary}`);
    const plainPart = parts.find((p) => /Content-Type:\s*text\/plain/i.test(p));
    if (plainPart) {
      const idx = plainPart.search(/\r?\n\r?\n/);
      let body = idx >= 0 ? plainPart.slice(idx).trim() : plainPart;
      if (/Content-Transfer-Encoding:\s*base64/i.test(plainPart)) {
        body = Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8');
      } else if (/Content-Transfer-Encoding:\s*quoted-printable/i.test(plainPart)) {
        body = body
          .replace(/=\r?\n/g, '')
          .replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
      }
      text = body;
    }
  } else {
    const idx = rawText.search(/\r?\n\r?\n/);
    if (idx >= 0) text = rawText.slice(idx).trim();
  }

  // Strip quoted reply history from Gmail
  const lines = text.split(/\r?\n/);
  const cleaned = [];
  for (const line of lines) {
    if (/^(On .+ wrote:|Vào .+ đã viết:|---+ ?Original Message ?---+)/i.test(line.trim())) break;
    if (line.trim().startsWith('>')) break;
    cleaned.push(line);
  }
  return cleaned.join('\n').trim();
}

export async function syncAdminRepliesFromGmail({ force = false } = {}) {
  const { mailConfigured, dbConfigured } = getSupportEnv();
  if (!mailConfigured || !dbConfigured) return { synced: 0 };

  const now = Date.now();
  if (!force && now - lastSyncAt < 12000) {
    return { synced: 0, cached: true };
  }
  if (syncPromise) return syncPromise;

  lastSyncAt = now;
  syncPromise = (async () => {
    const client = createImapClient();
    let syncedCount = 0;

    try {
      await client.connect();
      const boxes = await client.list();
      const sentBox = boxes.find((b) => b.specialUse === '\\Sent') ||
        boxes.find((b) => /sent/i.test(b.path));
      if (!sentBox) return { synced: 0 };

      const lock = await client.getMailboxLock(sentBox.path);
      try {
        const sinceDate = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
        const uids = await client.search(
          { since: sinceDate, subject: 'VIBIO-SUPPORT' },
          { uid: true }
        );
        if (!uids || uids.length === 0) return { synced: 0 };

        const recentUids = uids.slice(-25);
        for await (const msg of client.fetch(recentUids, {
          uid: true,
          envelope: true,
          headers: ['x-vibio-origin'],
          source: true
        }, { uid: true })) {
          const originHdr = msg.headers ? msg.headers.toString('utf8') : '';
          if (/x-vibio-origin:\s*system/i.test(originHdr)) continue;

          const subject = msg.envelope?.subject || '';
          const match = subject.match(/#(VB-\d+)/i);
          if (!match) continue;

          const ticketCode = match[1].toUpperCase();
          const msgId = msg.envelope?.messageId || `imap-${msg.uid}-${ticketCode}`;
          const ticket = await getTicketByCode(ticketCode);
          if (!ticket) continue;

          const rawSource = msg.source ? msg.source.toString('utf8') : '';
          const replyText = extractPlainTextFromRawSource(rawSource);
          if (!replyText) continue;

          const inserted = await appendMessage({
            ticketId: ticket.id,
            senderRole: 'admin',
            senderName: 'Hỗ trợ VIBIO',
            body: replyText,
            emailMessageId: msgId
          });

          if (inserted) {
            await createReplyNotification({ ticket, replyBody: replyText });
            syncedCount += 1;
          }
        }
      } finally {
        lock.release();
      }
      return { synced: syncedCount };
    } catch (err) {
      console.error('Gmail IMAP sync error:', err.message);
      return { synced: syncedCount, error: err.message };
    } finally {
      await client.logout().catch(() => {});
      syncPromise = null;
    }
  })();

  return syncPromise;
}

