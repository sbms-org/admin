import { supabase } from './supabase';

export const featureProductService = {
  /**
   * Get all featured products (admin)
   */
  getAllFeaturedProducts: async (filters = {}) => {
    let query = supabase
      .from('featured_product_payments')
      .select('*, product:products(*), seller:sellers(*)')
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.duration) {
      query = query.eq('duration_days', parseInt(filters.duration));
    }

    const { data, error } = await query;
    if (error) throw error;
    
    let results = data || [];
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      results = results.filter(fp => 
        fp.product?.name?.toLowerCase().includes(searchLower) ||
        fp.seller?.pharmacy_name?.toLowerCase().includes(searchLower)
      );
    }

    return results;
  },

  /**
   * Get featured product by ID
   */
  getFeaturedProductById: async (id) => {
    const { data, error } = await supabase
      .from('featured_product_payments')
      .select('*, product:products(*), seller:sellers(*)')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  /**
   * Create a new featured product payment record (pending)
   */
  createFeaturedProduct: async (payload) => {
    const { data, error } = await supabase
      .from('featured_product_payments')
      .insert([{
        product_id: payload.product_id,
        pharmacy_id: payload.pharmacy_id,
        duration_days: payload.duration_days,
        amount: payload.amount,
        tx_ref: payload.tx_ref,
        status: payload.status || 'active', // must be pending
        payment_status: 'active', // must be pending
        start_date: payload.start_date || null,
        end_date: payload.end_date || null,
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  /**
   * Get featured product by transaction reference
   */
  getFeaturedProductByTxRef: async (txRef) => {
    const { data, error } = await supabase
      .from('featured_product_payments')
      .select('*')
      .eq('tx_ref', txRef)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  /**
   * Activate featured product after payment confirmation
   * Auto-creates a payment record in the payments table
   */
  activateFeaturedProduct: async (id, startDate, endDate) => {
    const { data: fp, error: fetchError } = await supabase
      .from('featured_product_payments')
      .select('*, product:products(name), pharmacy:sellers(store_name, pharmacy_name)')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    const { data, error } = await supabase
      .from('featured_product_payments')
      .update({
        status: 'active',
        payment_status: 'completed',
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;

    if (fp?.tx_ref) {
      const { error: payError } = await supabase
        .from('payments')
        .insert([{
          order_id: null,
          chapa_tx_ref: fp.tx_ref,
          amount: fp.amount,
          status: 'completed',
          currency: 'ETB',
          payment_method: 'chapa',
          payment_data: {
            payment_type: 'featured_product',
            linked_id: id,
            product_name: fp.product?.name,
            pharmacy_name: fp.pharmacy?.store_name || fp.pharmacy?.pharmacy_name,
          },
          paid_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (payError) {
        console.error('Failed to create payment record (non-fatal):', payError);
      }
    }

    return data;
  },

  /**
   * Delete/Remove featured product
   */
  deleteFeaturedProduct: async (id) => {
    const { error } = await supabase
      .from('featured_product_payments')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  /**
   * Check if product is currently featured
   */
  isProductFeatured: async (productId) => {
    const { data } = await supabase
      .from('featured_product_payments')
      .select('id')
      .eq('product_id', productId)
      .eq('status', 'active')
      .gt('end_date', new Date().toISOString())
      .maybeSingle();
    
    return data !== null;
  },
};
