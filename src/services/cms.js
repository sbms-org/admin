import { supabase } from './supabase';

/**
 * CMS Service using Supabase
 * Manages Banners and Static Pages
 */
export const cmsService = {
  // Banner Management ---------------------------------------------------------

  /**
   * Get all banners ordered by sort_order
   */
  getBanners: async () => {
    try {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error in getBanners:", error);
      throw error;
    }
  },

  /**
   * Create a new banner 
   */
  createBanner: async (payload) => {
    try {
      let bannerData = payload;

      // Handle FormData (multipart image upload)
      if (payload instanceof FormData) {
        const imageFile = payload.get('image');
        let imageUrl = payload.get('image_url');

        if (imageFile instanceof File) {
          imageUrl = await cmsService.uploadImage(imageFile, 'products');
        }

        const raw = Object.fromEntries(payload.entries());
        bannerData = {
          title: raw.title,
          image_url: imageUrl,
          link_url: raw.linkValue,
          link_type: raw.linkType || 'url',
          position: raw.position,
          sort_order: parseInt(raw.sortOrder || 0),
          start_date: raw.startDate ? new Date(raw.startDate).toISOString() : new Date().toISOString(),
          end_date: (raw.endDate && raw.endDate !== '') ? new Date(raw.endDate).toISOString() : null,
          is_active: raw.status === 'active' || raw.is_active === 'true' || raw.is_active === true,
          promotion_id: raw.promotion_id || null,
        };
      } else {
        bannerData = {
          ...bannerData,
          promotion_id: bannerData.promotion_id || null
        };
      }

      const { data: banner, error } = await supabase
        .from('banners')
        .insert([bannerData])
        .select()
        .single();

      if (error) throw error;
      return banner;
    } catch (error) {
      console.error("Error in createBanner:", error);
      throw error;
    }
  },

  /**
   * Update an existing banner 
   */
  updateBanner: async (id, payload) => {
    try {
      let bannerData = payload;

      if (payload instanceof FormData) {
        const imageFile = payload.get('image');
        let imageUrl = payload.get('image_url');

        if (imageFile instanceof File) {
          imageUrl = await cmsService.uploadImage(imageFile, 'products');
        }

        const raw = Object.fromEntries(payload.entries());
        bannerData = {
          title: raw.title,
          image_url: imageUrl,
          link_url: raw.linkValue,
          link_type: raw.linkType || 'url',
          position: raw.position,
          sort_order: parseInt(raw.sortOrder || 0),
          start_date: raw.startDate ? new Date(raw.startDate).toISOString() : new Date().toISOString(),
          end_date: (raw.endDate && raw.endDate !== '') ? new Date(raw.endDate).toISOString() : null,
          is_active: raw.status === 'active' || raw.is_active === 'true' || raw.is_active === true,
          promotion_id: raw.promotion_id || null,
        };
      } else {
        bannerData = {
          ...bannerData,
          promotion_id: bannerData.promotion_id || null
        };
      }

      const { data: banner, error } = await supabase
        .from('banners')
        .update(bannerData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return banner;
    } catch (error) {
      console.error("Error in updateBanner:", error);
      throw error;
    }
  },

  /**
   * Delete a banner
   */
  deleteBanner: async (id) => {
    const { error } = await supabase
      .from('banners')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  /**
   * Update multiple banners' sort order
   */
  reorderBanners: async (order) => {
    // order should be array of {id, sort_order}
    // Map UI name 'sortOrder' to DB name 'sort_order'
    const dbOrder = order.map(item => ({
      id: item.id,
      sort_order: item.sortOrder ?? item.sort_order
    }));

    const { error } = await supabase
      .from('banners')
      .upsert(dbOrder);

    if (error) throw error;
  },

  // Static Page Management ----------------------------------------------------

  /**
   * Get all static pages
   */
  getPages: async () => {
    try {
      const { data, error } = await supabase
        .from('static_pages')
        .select('*')
        .order('title', { ascending: true });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error in getPages:", error);
      throw error;
    }
  },

  /**
   * Get specific page details
   */
  getPageById: async (id) => {
    const { data, error } = await supabase
      .from('static_pages')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update a static page
   */
  updatePage: async (id, data) => {
    const { data: page, error } = await supabase
      .from('static_pages')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return page;
  },

  /**
   * Upload image to Supabase Storage
   */
  uploadImage: async (file, bucket = 'products') => {
    const fileExt = file.name.split('.').pop();
    const fileName = `banners/${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return publicUrl;
  }
};
