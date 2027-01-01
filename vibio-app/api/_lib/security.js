import crypto from 'node:crypto';

export const CANONICAL_ORIGIN = 'https://vibio-app.vercel.app';

const ALLOWED_HOST_PATTERNS = [
  /^vibio-app\.vercel\.app$/i,
  /^vibio-6d50b\.vercel\.app$/i,
  /^vibio-[a-z0-9-]+-tranhongminh055s-projects\.vercel\.app$/i,
  /^localhost(:\d+)?$/i,
  /^127\.0\.0\.1(:\d+)?$/i
];

// In-memory sliding window store per serverless instance
const rateBuckets = new Map();

export function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim().slice(0, 64);
  }
  return 'unknown';
}

export function checkRateLimit(req, { namespace, limit, windowMs }) {
  const ip = getClientIp(req);
  const key = `${namespace}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  let timestamps = rateBuckets.get(key) || [];
  timestamps = timestamps.filter((t) => t > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  rateBuckets.set(key, timestamps);

  // Prevent unbounded memory growth
  if (rateBuckets.size > 2000) {
    for (const [k, list] of rateBuckets.entries()) {
      if (!list.length || list[list.length - 1] < cutoff) {
        rateBuckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function applyApiSecurityHeaders(res, { cacheControl = 'no-store' } = {}) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', cacheControl);
}

function isAllowedHost(host = '') {
  return ALLOWED_HOST_PATTERNS.some((re) => re.test(host));
}

export function assertSameOrigin(req, { requireHeader = false } = {}) {
  const origin = String(req.headers.origin || '').trim();
  const referer = String(req.headers.referer || '').trim();
  const secFetchSite = String(req.headers['sec-fetch-site'] || '').trim().toLowerCase();

  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'same-site' && secFetchSite !== 'none') {
    return false;
  }

  if (origin) {
    try {
      const u = new URL(origin);
      return isAllowedHost(u.host);
    } catch {
      return false;
    }
  }

  if (referer) {
    try {
      const u = new URL(referer);
      return isAllowedHost(u.host);
    } catch {
      return false;
    }
  }

  return !requireHeader;
}

export function timingSafeEqualSecret(provided, expected) {
  if (!provided || !expected) return false;
  const h1 = crypto.createHash('sha256').update(String(provided)).digest();
  const h2 = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(h1, h2);
}

// Strict PostgREST-safe validators (blocks `,`, `(`, `)`, `*`, quotes, CR/LF)
export function isValidClientToken(token) {
  return typeof token === 'string' && /^[a-zA-Z0-9_-]{12,64}$/.test(token);
}

export function isValidTicketCode(code) {
  return typeof code === 'string' && /^VB-\d{6}$/.test(code);
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  if (email.length < 5 || email.length > 160) return false;
  if (/[\r\n,()*;"'\\<>]/.test(email)) return false;
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

export function sanitizeText(value, maxLen = 500) {
  return String(value || '')
    .replace(/\u0000/g, '')
    .replace(/[\r\n]+/g, '\n')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeSingleLine(value, maxLen = 160) {
  return String(value || '')
    .replace(/[\r\n\u0000]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

