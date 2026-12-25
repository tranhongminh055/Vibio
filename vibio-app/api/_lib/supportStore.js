const DEFAULT_SUPABASE_URL = 'https://tvxgincgialvhjitvbtb.supabase.co';
const DEFAULT_ADMIN_EMAIL = 'mt1479233@gmail.com';

export function getSupportEnv() {
  const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/$/, '');
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const gmailUser = (process.env.GMAIL_USER || DEFAULT_ADMIN_EMAIL).trim();
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  const adminSecret = process.env.ADMIN_REPLY_SECRET || '';

  const missing = [];
  if (!supabaseServiceKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!gmailAppPassword) missing.push('GMAIL_APP_PASSWORD');

  return {
    supabaseUrl,
    supabaseServiceKey,
    gmailUser,
    gmailAppPassword,
    adminSecret,
    configured: missing.length === 0,
    dbConfigured: Boolean(supabaseServiceKey),
    mailConfigured: Boolean(gmailAppPassword),
    missing
  };
}

export async function sbFetch(path, { method = 'GET', body, headers = {} } = {}) {
  const { supabaseUrl, supabaseServiceKey } = getSupportEnv();
  if (!supabaseServiceKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
  }

  const authHeaders = supabaseServiceKey.startsWith('sb_secret_')
    ? { apikey: supabaseServiceKey }
    : {
      apikey: supabaseServiceKey,
      Authorization: `Bearer ${supabaseServiceKey}`
    };

  const res = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    method,
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const msg = data?.message || data?.error || `Supabase HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data;
}

export function generateTicketCode() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `VB-${num}`;
}

export async function getTicketByCode(ticketCode) {
  const rows = await sbFetch(
    `support_tickets?ticket_code=eq.${encodeURIComponent(ticketCode)}&select=*&limit=1`
  );
  return rows?.[0] || null;
}

export async function createOrReuseTicket({
  ticketCode,
  clientToken,
  userName,
  userEmail,
  subject
}) {
  if (ticketCode) {
    const existing = await getTicketByCode(ticketCode);
    if (existing) {
      await sbFetch(`support_tickets?id=eq.${existing.id}`, {
        method: 'PATCH',
        body: {
          status: 'open',
          is_pinned: true,
          last_message_at: new Date().toISOString()
        }
      });
      return existing;
    }
  }

  const newCode = generateTicketCode();
  const inserted = await sbFetch('support_tickets', {
    method: 'POST',
    body: {
      ticket_code: newCode,
      client_token: clientToken,
      user_name: userName,
      user_email: userEmail.toLowerCase(),
      subject: subject || 'Hỗ trợ người dùng VIBIO',
      status: 'open',
      is_pinned: true,
      last_message_at: new Date().toISOString()
    }
  });
  return inserted[0];
}

export async function appendMessage({
  ticketId,
  senderRole,
  senderName,
  body,
  emailMessageId = null
}) {
  if (emailMessageId) {
    const existing = await sbFetch(
      `support_messages?email_message_id=eq.${encodeURIComponent(emailMessageId)}&select=id&limit=1`
    );
    if (existing?.length > 0) {
      return null;
    }
  }

  const inserted = await sbFetch('support_messages', {
    method: 'POST',
    body: {
      ticket_id: ticketId,
      sender_role: senderRole,
      sender_name: senderName,
      body,
      email_message_id: emailMessageId
    }
  });

  await sbFetch(`support_tickets?id=eq.${ticketId}`, {
    method: 'PATCH',
    body: {
      status: senderRole === 'admin' ? 'replied' : 'open',
      last_message_at: new Date().toISOString()
    }
  });

  return inserted?.[0] || null;
}

export async function createReplyNotification({ ticket, replyBody }) {
  const cleanPreview = String(replyBody || '').replace(/\s+/g, ' ').trim().slice(0, 140);
  const inserted = await sbFetch('support_notifications', {
    method: 'POST',
    body: {
      ticket_id: ticket.id,
      client_token: ticket.client_token,
      user_email: ticket.user_email,
      title: `Phản hồi mới (#${ticket.ticket_code})`,
      preview: cleanPreview || 'Quản trị viên vừa phản hồi yêu cầu hỗ trợ của bạn.',
      is_read: false
    }
  });
  return inserted?.[0] || null;
}

export async function getTicketsForClient({ clientToken, userEmail }) {
  const filters = [];
  if (clientToken) {
    filters.push(`client_token.eq.${clientToken}`);
  }
  if (userEmail) {
    filters.push(`user_email.eq.${userEmail.toLowerCase()}`);
  }
  if (filters.length === 0) return [];

  const query = filters.length === 1
    ? filters[0].replace('.eq.', '=eq.')
    : `or=(${filters.join(',')})`;

  const tickets = await sbFetch(
    `support_tickets?${query}&select=*&order=is_pinned.desc,last_message_at.desc&limit=30`
  );
  if (!tickets?.length) return [];

  const ticketIds = tickets.map((t) => t.id).join(',');
  const messages = await sbFetch(
    `support_messages?ticket_id=in.(${ticketIds})&select=*&order=created_at.asc`
  );

  const byTicket = new Map();
  for (const msg of messages || []) {
    if (!byTicket.has(msg.ticket_id)) byTicket.set(msg.ticket_id, []);
    byTicket.get(msg.ticket_id).push(msg);
  }

  return tickets.map((t) => ({
    ...t,
    messages: byTicket.get(t.id) || []
  }));
}

export async function getAllTicketsForAdmin() {
  const tickets = await sbFetch(
    'support_tickets?select=*&order=is_pinned.desc,last_message_at.desc&limit=60'
  );
  if (!tickets?.length) return [];

  const ticketIds = tickets.map((t) => t.id).join(',');
  const messages = await sbFetch(
    `support_messages?ticket_id=in.(${ticketIds})&select=*&order=created_at.asc`
  );

  const byTicket = new Map();
  for (const msg of messages || []) {
    if (!byTicket.has(msg.ticket_id)) byTicket.set(msg.ticket_id, []);
    byTicket.get(msg.ticket_id).push(msg);
  }

  return tickets.map((t) => ({
    ...t,
    messages: byTicket.get(t.id) || []
  }));
}

export async function listClientNotifications({ clientToken, userEmail }) {
  const filters = [];
  if (clientToken) filters.push(`client_token.eq.${clientToken}`);
  if (userEmail) filters.push(`user_email.eq.${userEmail.toLowerCase()}`);
  if (filters.length === 0) return { unreadCount: 0, notifications: [] };

  const query = filters.length === 1
    ? filters[0].replace('.eq.', '=eq.')
    : `or=(${filters.join(',')})`;

  const rows = await sbFetch(
    `support_notifications?${query}&select=*,support_tickets(ticket_code,subject,status)&order=created_at.desc&limit=30`
  );

  const list = rows || [];
  const unreadCount = list.filter((n) => !n.is_read).length;
  return { unreadCount, notifications: list };
}

export async function markClientNotificationsRead({ clientToken, userEmail, notificationId }) {
  if (notificationId) {
    await sbFetch(`support_notifications?id=eq.${Number(notificationId)}`, {
      method: 'PATCH',
      body: { is_read: true }
    });
    return listClientNotifications({ clientToken, userEmail });
  }

  const filters = [];
  if (clientToken) filters.push(`client_token.eq.${clientToken}`);
  if (userEmail) filters.push(`user_email.eq.${userEmail.toLowerCase()}`);
  if (filters.length === 0) return { unreadCount: 0, notifications: [] };

  const query = filters.length === 1
    ? filters[0].replace('.eq.', '=eq.')
    : `or=(${filters.join(',')})`;

  await sbFetch(`support_notifications?${query}&is_read=eq.false`, {
    method: 'PATCH',
    body: { is_read: true }
  });

  return listClientNotifications({ clientToken, userEmail });
}

