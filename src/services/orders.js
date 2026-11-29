import { supabase } from "./supabase";
import { notificationService } from "./notifications";

/**
 * Order Management Service using Supabase
 */
export const orderService = {
  /**
   * Get all orders with filtering and pagination
   */
  getOrders: async ({
    page = 1,
    limit = 10,
    search = "",
    status = "",
  } = {}) => {
    let query = supabase
      .from("orders")
      .select("*, profiles(first_name, last_name, email)", { count: "exact" });

    if (search) query = query.ilike("order_number", `%${search}%`);
    if (status) query = query.eq("order_status", status);

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw error;
    
    // Process data to match expectations of OrderList.jsx
    const processedOrders = (data || []).map(order => ({
      ...order,
      orderNumber: order.order_number, // Support both snake and camel case
      customer: {
        fullName: order.profiles ? `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim() : 'Guest',
        email: order.profiles?.email
      },
      customerName: order.profiles ? `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim() : 'Guest',
      customerEmail: order.profiles?.email,
      totalAmount: order.total_amount,
      status: order.order_status,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
    }));

    return { data: { orders: processedOrders, total: count } };
  },

  /**
   * Get specific order details including items and user profile
   */
  getOrderById: async (id) => {
    const { data, error } = await supabase
      .from("orders")
      .select(
        "*, profiles(*), order_items(*, products(*, sellers(*))), points_payments(*)",
      )
      .eq("id", id)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update order status with notes or tracking info
   */
  updateOrderStatus: async (id, status, trackingData = {}) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Update order status
    const { data: order, error } = await supabase
      .from("orders")
      .update({
        order_status: status,
        updated_by: user?.id,
        updated_at: new Date().toISOString(),
        ...trackingData,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    // Log in history table (optional but good practice)
    await supabase.from("order_status_history").insert([
      {
        order_id: id,
        new_status: status,
        updated_by: user?.id,
        notes: trackingData.admin_notes || "Status updated by administrator",
      },
    ]);

    // Notify the customer about order status change
    try {
      await notificationService.createNotification({
        user_id: order.user_id,
        type: 'order',
        title: 'Order Status Updated',
        message: `Your order #${order.order_number || id} is now ${status}.`,
        related_id: id,
        related_type: 'order'
      });
    } catch (e) {
      console.error('Failed to send order notification:', e);
    }

    return order;
  },

  /**
   * Update prescription verification status
   */
  updatePrescriptionStatus: async (id, status) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: order, error } = await supabase
      .from("orders")
      .update({
        prescription_status: status,
        updated_by: user?.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    // Log in history
    await supabase.from("order_status_history").insert([
      {
        order_id: id,
        new_status: `prescription_${status}`,
        updated_by: user?.id,
        notes: `Prescription marked as ${status}`,
      },
    ]);

    return order;
  },
};
