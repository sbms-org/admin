import { supabase } from './supabase';

export const notificationService = {
  getNotifications: async ({ limit = 50, unreadOnly = false } = {}) => {
    let query = supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  getUnreadCount: async () => {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false);

    if (error) throw error;
    return count || 0;
  },

  markAsRead: async (notificationId) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', notificationId);

    if (error) throw error;
  },

  markAllAsRead: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) throw error;
  },

  deleteNotification: async (notificationId) => {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;
  },

  clearAll: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('user_id', user.id);

    if (error) throw error;
  },

  createNotification: async ({ user_id, type, title, message, related_id, related_type, data }) => {
    const { data: notification, error } = await supabase
      .from('notifications')
      .insert([{
        user_id,
        type: type || 'system',
        title,
        message,
        related_id,
        related_type,
        data: data || null
      }])
      .select()
      .single();

    if (error) throw error;
    return notification;
  },

  createNotificationForAllCustomers: async ({ type, title, message, related_id, related_type, data }) => {
    const { data: customers, error: fetchError } = await supabase
      .from('profiles')
      .select('id')
      .eq('role', 'customer')
      .eq('is_active', true);

    if (fetchError) throw fetchError;
    if (!customers || customers.length === 0) return [];

    const notifications = customers.map(c => ({
      user_id: c.id,
      type: type || 'system',
      title,
      message,
      related_id,
      related_type,
      data: data || null
    }));

    const { data: created, error } = await supabase
      .from('notifications')
      .insert(notifications)
      .select();

    if (error) throw error;
    return created || [];
  },

  notifyAllAdmins: async ({ type, title, message, related_id, related_type, data }) => {
    const { data: admins, error: fetchError } = await supabase
      .from('profiles')
      .select('id')
      .eq('role', 'admin')
      .eq('is_active', true);

    if (fetchError) throw fetchError;
    if (!admins || admins.length === 0) return [];

    const notifications = admins.map(a => ({
      user_id: a.id,
      type: type || 'system',
      title,
      message,
      related_id,
      related_type,
      data: data || null
    }));

    const { data: created, error } = await supabase
      .from('notifications')
      .insert(notifications)
      .select();

    if (error) throw error;
    return created || [];
  },

  getNotificationPreferences: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('profiles')
      .select('notification_preferences')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data?.notification_preferences || {};
  },

  updateNotificationPreferences: async (preferences) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('profiles')
      .update({ notification_preferences: preferences })
      .eq('id', user.id);

    if (error) throw error;
  },

  subscribeToNotifications: (userId, callback) => {
    const subscription = supabase
      .channel('notifications-channel')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }
};
