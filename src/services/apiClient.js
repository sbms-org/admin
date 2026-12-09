import axios from 'axios';
import {
  clearSession,
  getAccessToken,
  getDeviceId,
  setAccessToken,
} from './session';

// Explicit env wins; production builds fall back to the deployed Render API,
// while local development keeps using the same-origin Vite proxy.
const baseURL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? 'https://api-l6yn.onrender.com/api/v1'
    : '/api/v1');

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise = null;

function platform() {
  return import.meta.env.VITE_CLIENT_PLATFORM || 'web';
}

function headers() {
  return {
    'X-Device-ID': getDeviceId(),
    'X-Client-Platform': platform(),
  };
}

function unwrap(response) {
  if (response.status === 204) return undefined;
  return response.data?.data;
}

function normalizeError(error) {
  const payload = error?.response?.data;
  const message =
    payload?.error?.message ||
    payload?.message ||
    error?.message ||
    'Request failed';
  const normalized = new Error(message);
  normalized.status = error?.response?.status;
  normalized.code = payload?.error?.code || error?.code;
  normalized.details = payload?.error?.details;
  return normalized;
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post('/auth/refresh', {}, { headers: headers() })
      .then((response) => {
        const data = unwrap(response);
        if (!data?.access_token) throw new Error('Refresh failed');
        setAccessToken(data.access_token, true);
        return data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  Object.entries(headers()).forEach(([key, value]) => {
    config.headers[key] = value;
  });
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error?.response?.status;
    const url = original?.url || '';
    const skipRefresh =
      url.includes('/auth/login') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/register') ||
      url.includes('/auth/otp') ||
      url.includes('/auth/password') ||
      url.includes('/auth/mfa/challenge');
    const canRetry = status === 401 && original && !original.__retried && !skipRefresh;

    if (canRetry) {
      original.__retried = true;
      try {
        await refreshAccessToken();
        return api(original);
      } catch (refreshError) {
        clearSession();
        window.dispatchEvent(new CustomEvent('sbms:unauthorized'));
        throw normalizeError(refreshError);
      }
    }

    throw normalizeError(error);
  },
);

export function request(config) {
  return api.request(config).then(unwrap);
}

export function get(path, config) {
  return request({ ...config, method: 'get', url: path });
}

export function post(path, data, config) {
  return request({ ...config, method: 'post', url: path, data });
}

export function put(path, data, config) {
  return request({ ...config, method: 'put', url: path, data });
}

export function patch(path, data, config) {
  return request({ ...config, method: 'patch', url: path, data });
}

export function del(path, config) {
  return request({ ...config, method: 'delete', url: path });
}

export function newIdempotencyKey() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export { baseURL };
export default api;
