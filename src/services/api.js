/**
 * DEPRECATED: This service instance is deprecated.
 * All API calls have been migrated to the Supabase client.
 * See src/services/supabase.js and individual service files.
 */
import axios from 'axios';

const API = axios.create({
  baseURL: 'DEPRECATED'
});

export default API;
