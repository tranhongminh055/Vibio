export function mediaProxyUrl(source, path) {
  const params = new URLSearchParams({
    s: source,
    p: path
  });
  return `/api/media?${params.toString()}`;
}

export async function fetchMediaJson(source, path, { signal } = {}) {
  const res = await fetch(mediaProxyUrl(source, path), { signal });
  if (!res.ok) {
    throw new Error(`Media HTTP ${res.status}`);
  }
  return res.json();
}

