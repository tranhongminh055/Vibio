import crypto from 'node:crypto';
import {
  isValidClientToken,
  isValidTicketCode
} from './security.js';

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
    throw new Error('Database service unavailable');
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
    throw new Error(`Database request failed (${res.status})`);
  }

  return data;
}

export function generateTicketCode() {
  const num = crypto.randomInt(100000, 1000000);
  return `VB-${num}`;
}

export async function getTicketByCode(ticketCode) {
  if (!isValidTicketCode(ticketCode)) return null;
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
  if (!isValidClientToken(clientToken)) {
    throw new Error('Invalid client session');
  }

  if (ticketCode && isValidTicketCode(ticketCode)) {
    const existing = await getTicketByCode(ticketCode);
    // Strict ownership check: only owner with matching client_token may append to existing ticket
    if (existing && existing.client_token === clientToken) {
      await sbFetch(`support_tickets?id=eq.${Number(existing.id)}`, {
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
  const numericId = Number(ticketId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Invalid ticket reference');
  }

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
      ticket_id: numericId,
      sender_role: senderRole,
      sender_name: senderName,
      body,
      email_message_id: emailMessageId
    }
  });

  await sbFetch(`support_tickets?id=eq.${numericId}`, {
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
      ticket_id: Number(ticket.id),
      client_token: ticket.client_token,
      user_email: ticket.user_email,
      title: `Phản hồi mới (#${ticket.ticket_code})`,
      preview: cleanPreview || 'Quản trị viên vừa phản hồi yêu cầu hỗ trợ của bạn.',
      is_read: false
    }
  });
  return inserted?.[0] || null;
}

// Strict client_token scoping — prevents IDOR & PostgREST filter injection
export async function getTicketsForClient({ clientToken }) {
  if (!isValidClientToken(clientToken)) return [];

  const tickets = await sbFetch(
    `support_tickets?client_token=eq.${encodeURIComponent(clientToken)}&select=id,ticket_code,user_name,user_email,subject,status,is_pinned,last_message_at,created_at&order=is_pinned.desc,last_message_at.desc&limit=30`
  );
  if (!tickets?.length) return [];

  const ticketIds = tickets.map((t) => Number(t.id)).filter(Number.isInteger).join(',');
  if (!ticketIds) return [];

  const messages = await sbFetch(
    `support_messages?ticket_id=in.(${ticketIds})&select=id,ticket_id,sender_role,sender_name,body,created_at&order=created_at.asc`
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
    'support_tickets?select=id,ticket_code,user_name,user_email,subject,status,is_pinned,last_message_at,created_at&order=is_pinned.desc,last_message_at.desc&limit=60'
  );
  if (!tickets?.length) return [];

  const ticketIds = tickets.map((t) => Number(t.id)).filter(Number.isInteger).join(',');
  if (!ticketIds) return [];

  const messages = await sbFetch(
    `support_messages?ticket_id=in.(${ticketIds})&select=id,ticket_id,sender_role,sender_name,body,created_at&order=created_at.asc`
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

export async function listClientNotifications({ clientToken }) {
  if (!isValidClientToken(clientToken)) {
    return { unreadCount: 0, notifications: [] };
  }

  const rows = await sbFetch(
    `support_notifications?client_token=eq.${encodeURIComponent(clientToken)}&select=id,ticket_id,title,preview,is_read,created_at,support_tickets(ticket_code,subject,status)&order=created_at.desc&limit=30`
  );

  const list = rows || [];
  const unreadCount = list.filter((n) => !n.is_read).length;
  return { unreadCount, notifications: list };
}

export async function markClientNotificationsRead({ clientToken, notificationId }) {
  if (!isValidClientToken(clientToken)) {
    return { unreadCount: 0, notifications: [] };
  }

  const encodedToken = encodeURIComponent(clientToken);
  if (notificationId !== null && notificationId !== undefined) {
    const numId = Number(notificationId);
    if (!Number.isInteger(numId) || numId <= 0) {
      return listClientNotifications({ clientToken });
    }
    // Enforce ownership: must match BOTH id and client_token
    await sbFetch(`support_notifications?id=eq.${numId}&client_token=eq.${encodedToken}`, {
      method: 'PATCH',
      body: { is_read: true }
    });
    return listClientNotifications({ clientToken });
  }

  await sbFetch(`support_notifications?client_token=eq.${encodedToken}&is_read=eq.false`, {
    method: 'PATCH',
    body: { is_read: true }
  });

  return listClientNotifications({ clientToken });
}
