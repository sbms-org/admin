/**
 * Featured Products Service
 * Handles featured product management with Chapa payment integration
 */

import { supabase } from './supabase';

const CHAPA_PUBLIC_KEY = 'CHAPUBK_TEST-sTK9QNa1MBvsBipUXiTFg6rb1c7wRIJd';

/**
 * Get all featured products with filters
 */
export const getFeaturedProducts = async (filters = {}) => {
  try {
    let query = supabase
      .from('featured_product_payments')
      .select('*, product:products(*), pharmacy:sellers(*)')
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.duration) {
      query = query.eq('duration_days', parseInt(filters.duration));
    }

    if (filters.sort === 'end_date') {
      query = query.order('end_date', { ascending: true });
    } else if (filters.sort === 'amount') {
      query = query.order('amount', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query;
    if (error) throw error;
    
    let results = data || [];
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      results = results.filter(fp => 
        fp.product?.name?.toLowerCase().includes(searchLower) ||
        fp.pharmacy?.store_name?.toLowerCase().includes(searchLower) ||
        fp.pharmacy?.business_name?.toLowerCase().includes(searchLower)
      );
    }
    
    return results;
  } catch (error) {
    console.error('Error fetching featured products:', error);
    throw error;
  }
};

/**
 * Get featured product by ID
 */
export const getFeaturedProductById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('featured_product_payments')
      .select('*, product:products(*), seller:sellers(*)')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching featured product:', error);
    throw error;
  }
};

/**
 * Create a new featured product payment record (pending)
 */
export const createFeaturedProduct = async (payload) => {
  try {
    const { data, error } = await supabase
      .from('featured_product_payments')
      .insert([{
        product_id: payload.product_id,
        pharmacy_id: payload.pharmacy_id,
        duration_days: payload.duration_days,
        amount: payload.amount,
        tx_ref: payload.tx_ref,
        status: 'pending',
        payment_status: 'pending',
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating featured product:', error);
    throw error;
  }
};

/**
 * Delete/Remove featured product
 */
export const deleteFeaturedProduct = async (id) => {
  try {
    const { error } = await supabase
      .from('featured_product_payments')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting featured product:', error);
    throw error;
  }
};

/**
 * Get featured product by transaction reference
 */
export const getFeaturedProductByTxRef = async (txRef) => {
  try {
    const { data, error } = await supabase
      .from('featured_product_payments')
      .select('*')
      .eq('tx_ref', txRef)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching featured product by tx_ref:', error);
    throw error;
  }
};

/**
 * Activate featured product after payment
 * Also creates a corresponding payment record in the payments table
 */
export const activateFeaturedProduct = async (id, startDate, endDate) => {
  try {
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

    // Auto-create payment record in payments table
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
  } catch (error) {
    console.error('Error activating featured product:', error);
    throw error;
  }
};


