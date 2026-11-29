import { supabase } from './supabase';
import { notificationService } from './notifications';

export const promotionService = {
  getPromotions: async ({ status, search, page = 1, limit = 50 } = {}) => {
    let query = supabase
      .from('promotions')
      .select('*, banner:banner_id(*), creator:created_by(id, email, first_name, last_name)', { count: 'exact' });

    if (status) query = query.eq('status', status);
    if (search) query = query.ilike('title', `%${search}%`);

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;
    return { promotions: data || [], total: count || 0 };
  },

  getPromotionById: async (id) => {
    const { data, error } = await supabase
      .from('promotions')
      .select('*, banner:banner_id(*), creator:created_by(id, email, first_name, last_name)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  createPromotion: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from('promotions')
      .insert([{ ...payload, created_by: user?.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  updatePromotion: async (id, payload) => {
    const { data, error } = await supabase
      .from('promotions')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deletePromotion: async (id) => {
    const { error } = await supabase
      .from('promotions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  activatePromotion: async (id) => {
    const { data, error } = await supabase
      .from('promotions')
      .update({ status: 'active' })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Notify all customers about the new promotion
    try {
      await notificationService.createNotificationForAllCustomers({
        type: 'promotion',
        title: 'New Promotion Available!',
        message: `Check out "${data.title}" - limited time offers available!`,
        related_id: data.id,
        related_type: 'promotion'
      });
    } catch (e) {
      console.error('Failed to send promotion notification:', e);
    }

    return data;
  },

  endPromotion: async (id) => {
    const { data, error } = await supabase
      .from('promotions')
      .update({ status: 'ended' })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getPromotionOffers: async (promotionId) => {
    const { data, error } = await supabase
      .from('offer_products')
      .select('*, product:product_id(*), pharmacy:pharmacy_id(store_name, store_logo)')
      .eq('promotion_id', promotionId);

    if (error) throw error;
    return data || [];
  },

  getActivePromotions: async () => {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('promotions')
      .select('*')
      .eq('status', 'active')
      .lte('start_date', now)
      .gte('end_date', now)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }
};
