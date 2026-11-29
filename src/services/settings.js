import { supabase } from './supabase';

const parseValue = (row) => {
  if (row.is_json && row.value) {
    try { return JSON.parse(row.value); } catch { return row.value; }
  }
  if (row.type === 'number' && row.value) {
    return Number(row.value);
  }
  if (row.type === 'boolean') {
    return row.value === 'true' || row.value === true;
  }
  return row.value;
};

const serializeValue = (value, type) => {
  if (type === 'json' && typeof value !== 'string') {
    return JSON.stringify(value);
  }
  if (type === 'boolean') {
    return value ? 'true' : 'false';
  }
  return String(value);
};

/**
 * Settings Service
 * Manages system key-value settings via Supabase
 */
export const settingsService = {
  /**
   * Get all system settings as a typed object
   */
  getSettings: async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .order('key', { ascending: true });

      if (error) throw error;

      const settingsObj = (data || []).reduce((acc, curr) => {
        acc[curr.key] = parseValue(curr);
        return acc;
      }, {});

      return {
        success: true,
        data: settingsObj,
        raw: data
      };
    } catch (error) {
      console.error("Error in getSettings:", error);
      return { success: false, message: error.message };
    }
  },

  /**
   * Get settings filtered by group
   */
  getSettingsByGroup: async (group) => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .eq('group', group)
        .order('key', { ascending: true });

      if (error) throw error;

      const settingsObj = (data || []).reduce((acc, curr) => {
        acc[curr.key] = parseValue(curr);
        return acc;
      }, {});

      return {
        success: true,
        data: settingsObj,
        raw: data
      };
    } catch (error) {
      console.error(`Error in getSettingsByGroup(${group}):`, error);
      return { success: false, message: error.message };
    }
  },

  /**
   * Update system settings with group and type metadata
   * payload: { key: value, ... }
   * groups: { key: groupName, ... }  (optional, defaults to 'general')
   * types: { key: type, ... }        (optional, defaults to 'string')
   */
  updateSettings: async (payload, groups = {}, types = {}) => {
    try {
      let settingsToUpdate = [];

      if (payload instanceof FormData) {
        const formDataObj = Object.fromEntries(payload.entries());

        if (payload.get('logo') instanceof File) {
          const file = payload.get('logo');
          const fileExt = file.name.split('.').pop();
          const fileName = `platform_logo_${Date.now()}.${fileExt}`;
          const filePath = `settings/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('settings')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('settings')
            .getPublicUrl(filePath);

          settingsToUpdate.push({ key: 'logoUrl', value: publicUrl, group: 'general', type: 'string' });
        }

        Object.keys(formDataObj).forEach(key => {
          if (key !== 'logo') {
            settingsToUpdate.push({
              key,
              value: formDataObj[key],
              group: groups[key] || 'general',
              type: types[key] || 'string'
            });
          }
        });
      } else {
        settingsToUpdate = Object.keys(payload).map(key => ({
          key,
          value: serializeValue(payload[key], types[key] || 'string'),
          group: groups[key] || 'general',
          type: types[key] || 'string'
        }));
      }

      const { data, error } = await supabase
        .from('settings')
        .upsert(settingsToUpdate, { onConflict: 'key' });

      if (error) throw error;

      return {
        success: true,
        data
      };
    } catch (error) {
      console.error("Error in updateSettings:", error);
      return { success: false, message: error.message };
    }
  },

  /**
   * Test SMTP Email Connection
   */
  testEmailConnection: async () => {
    throw new Error('Email settings must be configured in the Supabase Dashboard.');
  }
};
