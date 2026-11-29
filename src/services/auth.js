import { supabase } from "./supabase";

/**
 * Authentication Service using Supabase
 */
export const authService = {
  /**
   * Login to Supabase Auth
   */
  login: async (credentials) => {
    const { email, password } = credentials;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Fetch user profile to verify role
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profileError) throw profileError;

    if (profile.role !== "admin") {
      await supabase.auth.signOut();
      throw new Error("Unauthorized. Access restricted to administrators only.");
    }

    return { user: data.user, profile };
  },

  /**
   * Log out from Supabase Auth
   */
  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  /**
   * Request password reset email
   */
  forgotPassword: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  },

  /**
   * Update or reset user password
   */
  resetPassword: async (token, password) => {
    // In Supabase, resetPassword uses updated session or can be done after sign in with OTP
    // Assuming we're calling update with new password
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  /**
   * Get current user session/profile
   */
  verifyToken: async () => {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error) throw error;

    if (user) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      if (profile.role !== "admin") {
        await supabase.auth.signOut();
        return null;
      }

      return { user, profile };
    }

    return null;
  },
};
