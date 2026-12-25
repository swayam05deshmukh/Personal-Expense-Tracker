const AUTH_KEYS = {
  USERS: 'finflow_users_v1',
  SESSION: 'finflow_session_v1',
  THEME: 'finflow_theme_v1',
};

function safeRead(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to read key "${key}":`, error);
    return fallback;
  }
}

function safeWrite(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to write key "${key}":`, error);
    return false;
  }
}

export function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

/**
 * NOTE: Client-side obfuscation strictly for simulated LocalStorage demo auth.
 * This is NOT production-grade password hashing or security.
 */
export function encodeDemoPassword(password = '', salt = '') {
  const input = `${salt}::${password}::finflow_demo_v1`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `sim_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function generateUserId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `usr-${crypto.randomUUID()}`;
  }
  return `usr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function loadUsers() {
  const data = safeRead(window.localStorage, AUTH_KEYS.USERS, []);
  return Array.isArray(data) ? data : [];
}

export function saveUsers(users) {
  return safeWrite(window.localStorage, AUTH_KEYS.USERS, users);
}

export function loadSession() {
  const persistent = safeRead(window.localStorage, AUTH_KEYS.SESSION, null);
  if (persistent && persistent.userId) {
    return { ...persistent, rememberMe: true };
  }
  const temporary = safeRead(window.sessionStorage, AUTH_KEYS.SESSION, null);
  if (temporary && temporary.userId) {
    return { ...temporary, rememberMe: false };
  }
  return null;
}

export function saveSession(session, rememberMe = true) {
  clearSession();
  const payload = {
    userId: session.userId,
    signedInAt: session.signedInAt || new Date().toISOString(),
    rememberMe: Boolean(rememberMe),
  };
  if (rememberMe) {
    safeWrite(window.localStorage, AUTH_KEYS.SESSION, payload);
  } else {
    safeWrite(window.sessionStorage, AUTH_KEYS.SESSION, payload);
  }
}

export function clearSession() {
  try {
    window.localStorage.removeItem(AUTH_KEYS.SESSION);
    window.sessionStorage.removeItem(AUTH_KEYS.SESSION);
  } catch (error) {
    console.error('Failed to clear session:', error);
  }
}

export function loadGlobalTheme() {
  const theme = safeRead(window.localStorage, AUTH_KEYS.THEME, 'light');
  return theme === 'dark' ? 'dark' : 'light';
}

export function saveGlobalTheme(theme) {
  safeWrite(window.localStorage, AUTH_KEYS.THEME, theme === 'dark' ? 'dark' : 'light');
}
