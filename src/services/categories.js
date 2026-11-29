import { supabase } from './supabase';

/**
 * Categories Service
 * Handles CRUD operations for product categories via Supabase
 */
export const categoryService = {
  /**
   * Get all categories
   * Returns flat list or nested if needed, but UI usually transforms flat list
   */
  getCategories: async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error in getCategories:", error);
      throw error;
    }
  },

  /**
   * Create a new category 
   */
  createCategory: async (payload) => {
    try {
      let categoryData = payload;

      // Handle FormData (multipart image upload)
      if (payload instanceof FormData) {
        const imageFile = payload.get('image');
        let iconUrl = null;

        if (imageFile instanceof File) {
          const fileExt = imageFile.name.split('.').pop();
          const fileName = `cat_${Date.now()}.${fileExt}`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('categories')
            .upload(filePath, imageFile);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('categories')
            .getPublicUrl(filePath);
          
          iconUrl = publicUrl;
        }

        categoryData = Object.fromEntries(payload.entries());
        delete categoryData.image; 
        categoryData.icon_url = iconUrl;
        
        // Map UI names to DB names
        if (categoryData.parentId) {
          categoryData.parent_id = categoryData.parentId;
          delete categoryData.parentId;
        } else {
          categoryData.parent_id = null;
          delete categoryData.parentId;
        }
      }

      const { data: category, error } = await supabase
        .from('categories')
        .insert([categoryData])
        .select()
        .single();

      if (error) throw error;
      return category;
    } catch (error) {
      console.error("Error in createCategory:", error);
      throw error;
    }
  },

  /**
   * Update a category
   */
  updateCategory: async (id, payload) => {
    try {
      let categoryData = payload;

      if (payload instanceof FormData) {
        const imageFile = payload.get('image');
        let iconUrl = payload.get('icon_url');

        if (imageFile instanceof File) {
          const fileExt = imageFile.name.split('.').pop();
          const fileName = `cat_${Date.now()}.${fileExt}`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('categories')
            .upload(filePath, imageFile);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('categories')
            .getPublicUrl(filePath);
          
          iconUrl = publicUrl;
        }

        categoryData = Object.fromEntries(payload.entries());
        delete categoryData.image;
        categoryData.icon_url = iconUrl;

        if (categoryData.parentId) {
          categoryData.parent_id = categoryData.parentId;
          delete categoryData.parentId;
        } else {
          categoryData.parent_id = null;
          delete categoryData.parentId;
        }
      }

      const { data: category, error } = await supabase
        .from('categories')
        .update(categoryData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return category;
    } catch (error) {
      console.error("Error in updateCategory:", error);
      throw error;
    }
  },

  /**
   * Delete a category
   */
  deleteCategory: async (id) => {
    // Check if category has children or products (UI handles this but safety first)
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
  },

  /**
   * Reorder categories
   */
  reorderCategories: async (order) => {
    // Ensure accurate field mapping if necessary
    const dbOrder = order.map(item => ({
      id: item.id,
      sort_order: item.sort_order ?? item.sortOrder
    }));

    const { data, error } = await supabase
      .from('categories')
      .upsert(dbOrder);

    if (error) throw error;
    return data;
  }
};
