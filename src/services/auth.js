import { del, get, patch, post } from './apiClient';
import { clearSession, getAccessToken, getDeviceId, setAccessToken } from './session';

/**
 * SBMS authentication service.
 *
 * All calls go to `/api/v1/auth`. The API sets the refresh token as an
 * HttpOnly cookie for web clients; only the access token is stored here.
 */
export const authService = {
  async login({ identifier, password, remember = true }) {
    const data = await post('/auth/login', {
      identifier,
      password,
      device_id: getDeviceId(),
    });
    setAccessToken(data.access_token, remember);
    return data;
  },

  async register(payload) {
    return post('/auth/register', payload);
  },

  async sendOtp({ destination, channel, purpose = 'login' }) {
    return post('/auth/otp/send', { destination, channel, purpose });
  },

  async verifyOtp({ challengeId, code, remember = true }) {
    const data = await post('/auth/otp/verify', {
      challenge_id: challengeId,
      code,
      device_id: getDeviceId(),
    });
    setAccessToken(data.access_token, remember);
    return data;
  },

  async completeMfa({ challengeId, code, remember = true }) {
    const data = await post('/auth/mfa/challenge', {
      mfa_challenge_id: challengeId,
      code,
      device_id: getDeviceId(),
    });
    setAccessToken(data.access_token, remember);
    return data;
  },

  async me() {
    if (!getAccessToken()) return null;
    return get('/auth/me');
  },

  async refresh() {
    const data = await post('/auth/refresh', {}, { headers: { 'X-Device-ID': getDeviceId() } });
    if (data?.access_token) setAccessToken(data.access_token, true);
    return data;
  },

  async updateMe(updates) {
    return patch('/auth/me', updates);
  },

  async logout() {
    try {
      await post('/auth/logout');
    } finally {
      clearSession();
    }
  },

  async logoutAll() {
    try {
      await post('/auth/logout-all');
    } finally {
      clearSession();
    }
  },

  async switchRole(role) {
    const data = await post('/auth/role', { role });
    setAccessToken(data.access_token, true);
    return data;
  },

  async sessions() {
    return get('/auth/sessions');
  },

  async revokeSession(sessionId) {
    return del(`/auth/sessions/${sessionId}`);
  },

  async forgotPassword(destination) {
    return post('/auth/password/forgot', { destination });
  },

  async resetPassword({ destination, challengeId, code, newPassword }) {
    return post('/auth/password/reset', {
      destination,
      otp_challenge_id: challengeId,
      code,
      new_password: newPassword,
    });
  },

  async requestEmailChange(email) {
    return post('/auth/me/email/change', { email });
  },

  async verifyEmailChange({ challengeId, code }) {
    return post('/auth/me/email/verify', { challenge_id: challengeId, code });
  },

  async enrollMfa() {
    return post('/auth/mfa/enrol');
  },

  async verifyMfa(code) {
    return post('/auth/mfa/verify', { code });
  },

  async disableMfa({ password, code }) {
    return post('/auth/mfa/disable', { password, code });
  },
};

export default authService;
