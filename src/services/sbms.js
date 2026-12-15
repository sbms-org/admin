import { del, get, newIdempotencyKey, patch, post, put } from './apiClient';

/**
 * SBMS administration API. All calls are relative to `/api/v1`; authorization
 * is enforced by the API from the seeded role-permission matrix.
 */

export const platformService = {
  dashboard: () => get('/admin/dashboard'),
  insights: (params = {}) => get('/reports/insights', { params }),
  platformReport: (params = {}) => get('/admin/reports/platform', { params }),
  exportInsights: (payload) =>
    post('/reports/insights/export', payload, {
      headers: { 'Idempotency-Key': newIdempotencyKey() },
    }),
  getExport: (id) => get(`/reports/exports/${id}`),

  verifications: (params = {}) => get('/admin/verifications', { params }),
  verification: (id) => get(`/admin/verifications/${id}`),
  approveVerification: (id, levelGranted) =>
    post(`/admin/verifications/${id}/approve`, { level_granted: levelGranted }),
  rejectVerification: (id, reason) =>
    post(`/admin/verifications/${id}/reject`, { rejection_reason: reason }),

  categories: () => get('/admin/categories'),
  createCategory: (payload) => post('/admin/categories', payload),
  updateCategory: (id, payload) => patch(`/admin/categories/${id}`, payload),
  moveCategory: (id, parentId) => post(`/admin/categories/${id}/move`, { parent_id: parentId }),
  disableCategory: (id) => del(`/admin/categories/${id}`),

  meetingPlaces: () => get('/admin/meeting-places'),
  createMeetingPlace: (payload) => post('/admin/meeting-places', payload),
  updateMeetingPlace: (id, payload) => patch(`/admin/meeting-places/${id}`, payload),
  deleteMeetingPlace: (id) => del(`/admin/meeting-places/${id}`),

  settings: () => get('/admin/settings'),
  putSetting: (key, value, description) =>
    put(`/admin/settings/${key}`, { value, description }),

  featureFlags: () => get('/admin/feature-flags'),
  putFeatureFlag: (key, payload) => put(`/admin/feature-flags/${key}`, payload),

  localization: (params = {}) => get('/admin/localization-strings', { params }),
  putLocalization: (locale, key, value) =>
    put(`/admin/localization-strings/${locale}/${key}`, { value }),

  activity: (params = {}) => get('/admin/activity-events', { params }),

  badges: () => get('/admin/badges'),
  grantBadge: (providerId, payload) => post(`/admin/providers/${providerId}/badges`, payload),
  revokeBadge: (providerId, badgeId, reason) =>
    del(`/admin/providers/${providerId}/badges/${badgeId}`, { data: { reason } }),
};

export const userService = {
  list: (params = {}) => get('/admin/users', { params }),
  create: (payload) => post('/admin/users', payload),
  get: (id) => get(`/admin/users/${id}`),
  roles: () => get('/admin/users/roles'),
  permissions: () => get('/admin/users/permissions'),
  rolePermissions: (roleId) => get(`/admin/users/roles/${roleId}/permissions`),
  update: (id, payload) => patch(`/admin/users/${id}`, payload),
  suspend: (id) => post(`/admin/users/${id}/suspend`),
  unsuspend: (id) => post(`/admin/users/${id}/unsuspend`),
  assignRole: (id, roleId) => post(`/admin/users/${id}/roles`, { role_id: roleId }),
  replaceRoles: (id, roleIds) => put(`/admin/users/${id}/roles`, { role_ids: roleIds }),
  revokeRole: (id, roleId) => del(`/admin/users/${id}/roles/${roleId}`),
};

export const supportService = {
  createIssue: (payload) => post('/issues', payload),
  issues: (params = {}) => get('/issues', { params }),
  issue: (id) => get(`/issues/${id}`),
  updateIssue: (id, payload) => patch(`/issues/${id}`, payload),
  messages: (id) => get(`/issues/${id}/messages`),
  postMessage: (id, payload) => post(`/issues/${id}/messages`, payload),
  editMessage: (id, messageId, content) =>
    patch(`/issues/${id}/messages/${messageId}`, { content }),
  deleteMessage: (id, messageId) => del(`/issues/${id}/messages/${messageId}`),
  closeIssue: (id) => post(`/issues/${id}/close`),
  reopenIssue: (id) => post(`/issues/${id}/reopen`),
  sla: (id) => get(`/issues/${id}/sla`),
};

export const trustService = {
  reports: (params = {}) => get('/admin/reports', { params }),
  updateReport: (id, payload) => patch(`/admin/reports/${id}`, payload),
  riskFlags: () => get('/admin/risk-flags'),
  reviewRiskFlag: (id, payload) => post(`/admin/risk-flags/${id}/review`, payload),
  suspendUser: (userId, reason) => post(`/admin/users/${userId}/suspend`, { reason }),
  unsuspendUser: (userId) => post(`/admin/users/${userId}/unsuspend`),
  blacklist: () => get('/admin/blacklist'),
  addBlacklist: (payload) => post('/admin/blacklist', payload),
  removeBlacklist: (id) => del(`/admin/blacklist/${id}`),
};

export const communicationService = {
  notifications: (params = {}) => get('/notifications', { params }),
  unreadNotificationCount: () => get('/notifications/unread-count'),
  readNotification: (id) => patch(`/notifications/${id}/read`),
  readAllNotifications: () => post('/notifications/read-all'),
  notificationPreferences: () => get('/notification-preferences'),
  replaceNotificationPreferences: (payload) => put('/notification-preferences', payload),
  registerDevice: (payload) => post('/devices', payload),
  templates: () => get('/admin/notification-templates'),
  createTemplate: (payload) => post('/admin/notification-templates', payload),
  updateTemplate: (id, payload) => patch(`/admin/notification-templates/${id}`, payload),
};

export const authService = {
  sessions: () => get('/auth/sessions'),
  revokeSession: (id) => post(`/auth/sessions/${id}`),
};

export const catalogService = {
  categories: () => get('/categories'),
};
