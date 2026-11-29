import { supabase } from "./supabase";

/**
 * Dashboard Service
 * Handles stats and overview metrics using Supabase
 * Admin-only: returns global system-wide statistics
 */
export const dashboardService = {
  getStats: async () => {
    try {
      const [products, orders, revenue, prescriptions] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("total_amount").eq("payment_status", "paid"),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("prescription_status", "pending")
      ]);

      const { count: userCount } = await supabase.from("profiles").select("id", { count: "exact", head: true });
      const { count: sellerCount } = await supabase.from("sellers").select("id", { count: "exact", head: true });

      const totalRevenue = (revenue.data || []).reduce((acc, item) => acc + Number(item.total_amount), 0);

      return {
        users: userCount || 0,
        sellers: sellerCount || 0,
        products: products.count || 0,
        orders: orders.count || 0,
        revenue: totalRevenue,
        pendingPrescriptions: prescriptions.count || 0,
        trends: {
          users: { value: 12, direction: 'up' },
          sellers: { value: 5, direction: 'up' },
          products: { value: 8, direction: 'up' },
          orders: { value: 15, direction: 'up' },
          revenue: { value: 20, direction: 'up' }
        }
      };
    } catch (error) {
      console.error("Error in getStats:", error);
      throw error;
    }
  },

  getOverview: async () => {
    try {
      const [ordersResult, productsResult] = await Promise.all([
        supabase
          .from("orders")
          .select("*, profiles(first_name, last_name, email)")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("products")
          .select("*, categories(name), sellers(store_name)")
          .order("created_at", { ascending: false })
          .limit(5)
      ]);

      return {
        recentOrders: ordersResult.data || [],
        latestProducts: productsResult.data || [],
        latestSellers: []
      };
    } catch (error) {
      console.error("Error in getOverview:", error);
      throw error;
    }
  }
};
