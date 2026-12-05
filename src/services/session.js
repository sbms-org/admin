/**
 * SBMS browser session storage.
 *
 * The refresh token is an HttpOnly cookie set by the API for web clients; only
 * the short-lived access token and a stable device id are kept in the browser.
 */

const ACCESS_KEY = 'sbms_access_token';
const DEVICE_KEY = 'sbms_device_id';

function safeGet(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private mode; the session then lasts for
    // the lifetime of the page, which is acceptable.
  }
}

function safeRemove(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // ignore
  }
}

export function getAccessToken() {
  return safeGet(localStorage, ACCESS_KEY) || safeGet(sessionStorage, ACCESS_KEY);
}

export function setAccessToken(token, remember = true) {
  if (!token) return;
  clearAccessToken();
  safeSet(remember ? localStorage : sessionStorage, ACCESS_KEY, token);
}

export function clearAccessToken() {
  safeRemove(localStorage, ACCESS_KEY);
  safeRemove(sessionStorage, ACCESS_KEY);
}

export function getDeviceId() {
  let deviceId = safeGet(localStorage, DEVICE_KEY);
  if (!deviceId) {
    deviceId = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    safeSet(localStorage, DEVICE_KEY, deviceId);
  }
  return deviceId;
}

export function clearSession() {
  clearAccessToken();
  safeRemove(localStorage, 'token');
  safeRemove(localStorage, 'user');
  safeRemove(sessionStorage, 'token');
}
