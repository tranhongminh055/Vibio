const STORAGE_KEY = 'vibio_support_client';
export const SUPPORT_UPDATED_EVENT = 'vibio-support-updated';

function createClientToken() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `vb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getSupportClientIdentity() {
  if (typeof window === 'undefined') {
    return { clientToken: '', userName: '', userEmail: '' };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.clientToken) {
        return {
          clientToken: String(parsed.clientToken),
          userName: String(parsed.userName || ''),
          userEmail: String(parsed.userEmail || '')
        };
      }
    }
  } catch {
    /* ignore storage read errors */
  }

  const fresh = {
    clientToken: createClientToken(),
    userName: '',
    userEmail: ''
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    /* ignore storage write errors */
  }
  return fresh;
}

export function saveSupportClientIdentity({ userName, userEmail }) {
  const current = getSupportClientIdentity();
  const next = {
    clientToken: current.clientToken || createClientToken(),
    userName: userName !== undefined ? String(userName).trim() : current.userName,
    userEmail: userEmail !== undefined ? String(userEmail).trim().toLowerCase() : current.userEmail
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SUPPORT_UPDATED_EVENT, { detail: next }));
  } catch {
    /* ignore */
  }
  return next;
}

export function emitSupportUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SUPPORT_UPDATED_EVENT));
  }
}

