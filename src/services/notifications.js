import { communicationService } from './sbms';

/**
 * Notification facade kept for the existing layout components.
 * All data now comes from `/api/v1/notifications`.
 */
export const notificationService = {
  async getNotifications({ limit = 50, unreadOnly = false } = {}) {
    const result = await communicationService.notifications({
      limit,
      unread: unreadOnly ? 'true' : undefined,
    });
    return result?.items ?? [];
  },

  async getUnreadCount() {
    const items = await this.getNotifications({ limit: 100, unreadOnly: true });
    return items.length;
  },

  async markAsRead(notificationId) {
    await communicationService.readNotification(notificationId);
  },

  async markAllAsRead() {
    await communicationService.readAllNotifications();
  },

  // The API does not expose deletion of individual notifications.
  async deleteNotification() {
    return undefined;
  },

  async clearAll() {
    await communicationService.readAllNotifications();
  },

  // Real-time notifications are delivered over Socket.IO by the API; the
  // layout polls instead of opening a second channel.
  subscribeToNotifications() {
    return () => {};
  },
};
