import { supabase } from "./supabase";
import { notificationService } from './notifications';

/**
 * User and Pharmacy Management Service using Supabase
 */
export const userService = {
  /**
   * Get all user profiles with optional filters and pagination
   */
  getUsers: async ({
    page = 1,
    limit = 10,
    search = "",
    role = "",
    is_active = null,
  } = {}) => {
    let query = supabase.from("profiles").select("*", { count: "exact" });

    if (search)
      query = query.or(
        `first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`,
      );
    if (role) query = query.eq("role", role);
    if (is_active !== null) query = query.eq("is_active", is_active);

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw error;
    return { users: data, total: count };
  },

  /**
   * Get a specific user by ID with full details including their pharmacy profile if any
   */
  getUserById: async (id) => {
    const { data, error } = await supabase
      .from("profiles")
      .select()
      .eq("id", id)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update user details in profiles table
   */
  updateUser: async (id, data) => {
    const { data: profile, error } = await supabase
      .from("profiles")
      .update(data)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return profile;
  },

  /**
   * Update profile active status
   */
  updateUserStatus: async (id, status) => {
    const { data: profile, error } = await supabase
      .from("profiles")
      .update({ is_active: status === "active" })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return profile;
  },

  /**
   * Delete a user profile
   */
  deleteUser: async (id) => {
    const { error } = await supabase.from("profiles").delete().eq("id", id);

    if (error) throw error;
  },

  /**
   * Get pending pharmacy registrations
   */
  getPendingPharmacies: async () => {
    try {
      const { data, error } = await supabase
        .from("sellers")
        .select("*, profile:profiles!sellers_user_id_fkey(*)")
        .eq("approval_status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error in getPendingPharmacies:", error);
      throw error;
    }
  },

  /**
   * Approve a pharmacy registration
   */
  approvePharmacy: async (id, data) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Update pharmacy status
    const { data: pharmacy, error } = await supabase
      .from("sellers")
      .update({
        approval_status: "approved",
        approved_by: user?.id,
        approved_at: new Date().toISOString(),
        ...data,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    // Also update the role in the user profile to 'seller'
    await supabase
      .from("profiles")
      .update({ role: "seller" })
      .eq("id", pharmacy.user_id);

    // Notify the pharmacy applicant
    try {
      await notificationService.createNotification({
        user_id: pharmacy.user_id,
        type: 'seller',
        title: 'Pharmacy Approved',
        message: `Your pharmacy "${pharmacy.store_name}" has been approved! You can now start selling.`,
        related_id: pharmacy.id,
        related_type: 'pharmacy'
      });
    } catch (e) {
      console.error('Failed to send pharmacy approval notification:', e);
    }

    return pharmacy;
  },

  /**
   * Reject a pharmacy registration with reason
   */
  rejectPharmacy: async (id, reason) => {
    const { data, error } = await supabase
      .from("sellers")
      .update({
        approval_status: "rejected",
        rejection_reason: reason,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    // Notify the pharmacy applicant
    try {
      const { data: seller } = await supabase
        .from("sellers")
        .select('user_id, store_name')
        .eq('id', id)
        .single();

      if (seller) {
        await notificationService.createNotification({
          user_id: seller.user_id,
          type: 'seller',
          title: 'Pharmacy Application Update',
          message: `Your pharmacy "${seller.store_name}" registration was rejected. Reason: ${reason}`,
          related_id: id,
          related_type: 'pharmacy'
        });
      }
    } catch (e) {
      console.error('Failed to send pharmacy rejection notification:', e);
    }

    return data;
  },
};
