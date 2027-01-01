import {
  applyApiSecurityHeaders,
  assertSameOrigin,
  checkRateLimit
} from './_lib/security.js';

const UPSTREAM_HOSTS = {
  s1: 'https://phimapi.com',
  s2: 'https://phim.nguonc.com',
  s3: 'https://ophim1.com'
};

const ALLOWED_PATH_PREFIXES = {
  s1: ['/danh-sach/', '/v1/api/', '/phim/'],
  s2: ['/api/films/', '/api/film/'],
  s3: ['/v1/api/', '/phim/']
};

function isSafePath(sourceKey, rawPath) {
  if (typeof rawPath !== 'string') return false;
  if (rawPath.length < 2 || rawPath.length > 400) return false;
  if (!rawPath.startsWith('/')) return false;
  if (rawPath.includes('..') || rawPath.includes('//') || rawPath.includes('@') || /[\r\n\\]/.test(rawPath)) {
    return false;
  }
  const prefixes = ALLOWED_PATH_PREFIXES[sourceKey] || [];
  return prefixes.some((prefix) => rawPath.startsWith(prefix));
}

export default async function handler(req, res) {
  applyApiSecurityHeaders(res, {
    cacheControl: 'public, s-maxage=180, stale-while-revalidate=600'
  });

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Block cross-site leeching and direct automated scraping without valid site referer/origin
  if (!assertSameOrigin(req, { requireHeader: true })) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const rl = checkRateLimit(req, {
    namespace: 'media-proxy',
    limit: 180,
    windowMs: 60 * 1000
  });
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({ error: 'Too many requests' });
  }

  const sourceKey = String(req.query?.s || '').trim();
  const rawPath = String(req.query?.p || '').trim();

  if (!UPSTREAM_HOSTS[sourceKey] || !isSafePath(sourceKey, rawPath)) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  const targetUrl = `${UPSTREAM_HOSTS[sourceKey]}${rawPath}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const upstream = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'VIBIO-Gateway/1.0'
      },
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Upstream unavailable' });
    }

    const contentType = upstream.headers.get('content-type') || '';
    const text = await upstream.text();
    if (!contentType.includes('json') && !text.trim().startsWith('{') && !text.trim().startsWith('[')) {
      return res.status(502).json({ error: 'Invalid upstream payload' });
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).send(text);
  } catch {
    return res.status(504).json({ error: 'Gateway timeout' });
  }
}

