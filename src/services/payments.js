import { supabase } from './supabase';

const CHAPA_VERIFY_URL = 'https://api.chapa.co/v1/transaction/verify';

const getChapaSecretKey = () => {
  return localStorage.getItem('chapa_secret_key') || 'CHASECK_TEST-iWOLGti88iaY6ooTKzk9LeXt7c8uOuOD';
};

const formatFeaturedProductPayment = (fp) => ({
  id: fp.id,
  payment_type: 'featured_product',
  transaction_id: fp.tx_ref || fp.id,
  chapa_tx_ref: fp.tx_ref,
  amount: fp.amount,
  status: fp.status === 'active' ? 'completed' : fp.status,
  currency: 'ETB',
  payment_method: 'chapa',
  created_at: fp.created_at,
  paid_at: fp.start_date,
  payment_data: { duration_days: fp.duration_days },
  featured_product: {
    id: fp.id,
    product_id: fp.product_id,
    product_name: fp.product?.name,
    pharmacy_name: fp.pharmacy?.store_name || fp.pharmacy?.pharmacy_name,
    pharmacy_id: fp.pharmacy_id,
    duration_days: fp.duration_days,
    start_date: fp.start_date,
    end_date: fp.end_date,
    auto_renew: fp.auto_renew,
  },
});

const formatSubscriptionPayment = (sub) => ({
  id: sub.id,
  payment_type: 'subscription',
  transaction_id: sub.tx_ref || sub.id,
  chapa_tx_ref: sub.tx_ref,
  amount: sub.amount,
  status: sub.status === 'active' ? 'completed' : sub.status,
  currency: 'ETB',
  payment_method: 'chapa',
  created_at: sub.created_at,
  paid_at: sub.subscription_start_date,
  payment_data: { subscription_type: sub.subscription_type },
  subscription: {
    id: sub.id,
    pharmacy_name: sub.pharmacy?.store_name || sub.pharmacy?.pharmacy_name,
    pharmacy_id: sub.pharmacy_id,
    subscription_type: sub.subscription_type,
    start_date: sub.subscription_start_date,
    end_date: sub.subscription_end_date,
    auto_renew: sub.auto_renew,
    renewal_count: sub.renewal_count,
  },
});

export const paymentService = {
  getTransactions: async ({ page = 1, limit = 10, search = '', status = '', type = '' } = {}) => {
    let featuredQuery = supabase
      .from('featured_product_payments')
      .select('*, product:products(name), pharmacy:sellers(store_name, pharmacy_name)')
      .order('created_at', { ascending: false });

    let subscriptionQuery = supabase
      .from('pharmacy_subscriptions')
      .select('*, pharmacy:sellers(store_name, pharmacy_name)')
      .order('created_at', { ascending: false });

    if (status) {
      const fpStatus = status === 'completed' ? 'active' : status;
      featuredQuery = featuredQuery.eq('status', fpStatus);
      const subStatus = status === 'completed' ? 'active' : status === 'pending' ? 'pending_payment' : status;
      if (subStatus !== 'pending') {
        subscriptionQuery = subscriptionQuery.eq('status', subStatus);
      } else {
        subscriptionQuery = subscriptionQuery.eq('status', 'pending_payment');
      }
    }

    let featuredData = [];
    let subscriptionData = [];

    if (!type || type === 'featured_product') {
      const { data: fData, error: fError } = await featuredQuery;
      if (fError) console.error('Error fetching featured payments:', fError);
      else featuredData = (fData || []).map(formatFeaturedProductPayment);
    }

    if (!type || type === 'subscription') {
      const { data: sData, error: sError } = await subscriptionQuery;
      if (sError) console.error('Error fetching subscription payments:', sError);
      else subscriptionData = (sData || []).map(formatSubscriptionPayment);
    }

    let allPayments = [...featuredData, ...subscriptionData];

    if (search) {
      const q = search.toLowerCase();
      allPayments = allPayments.filter(p =>
        (p.chapa_tx_ref && p.chapa_tx_ref.toLowerCase().includes(q)) ||
        (p.featured_product?.product_name && p.featured_product.product_name.toLowerCase().includes(q)) ||
        (p.featured_product?.pharmacy_name && p.featured_product.pharmacy_name.toLowerCase().includes(q)) ||
        (p.subscription?.pharmacy_name && p.subscription.pharmacy_name.toLowerCase().includes(q))
      );
    }

    allPayments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const total = allPayments.length;
    const from = (page - 1) * limit;
    const paged = allPayments.slice(from, from + limit);

    return { data: paged, transactions: paged, total };
  },

  getTransactionById: async (idOrTxRef) => {
    const { data: fp, error: fpError } = await supabase
      .from('featured_product_payments')
      .select('*, product:products(*), pharmacy:sellers(*)')
      .or(`id.eq.${idOrTxRef},tx_ref.eq.${idOrTxRef}`)
      .maybeSingle();

    if (fpError) throw fpError;
    if (fp) return formatFeaturedProductPayment(fp);

    const { data: sub, error: subError } = await supabase
      .from('pharmacy_subscriptions')
      .select('*, pharmacy:sellers(*)')
      .or(`id.eq.${idOrTxRef},tx_ref.eq.${idOrTxRef}`)
      .maybeSingle();

    if (subError) throw subError;
    if (sub) return formatSubscriptionPayment(sub);

    throw new Error('Transaction not found');
  },

  getPaymentLogs: async ({ page = 1, limit = 10, search = '', status = '' } = {}) => {
    let featuredQuery = supabase
      .from('featured_product_payments')
      .select('*, product:products(name)')
      .order('created_at', { ascending: false });

    let subscriptionQuery = supabase
      .from('pharmacy_subscriptions')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) {
      const fpStatus = status === 'success' ? 'active' : status === 'error' ? 'failed' : status;
      if (status === 'pending') {
        featuredQuery = featuredQuery.in('status', ['pending', 'pending_payment']);
      } else {
        featuredQuery = featuredQuery.eq('status', fpStatus);
        const subStatus = status === 'completed' ? 'active' : status === 'pending' ? 'pending_payment' : status;
        if (subStatus !== 'pending') {
          subscriptionQuery = subscriptionQuery.eq('status', subStatus);
        }
      }
    }

    const { data: fData } = await featuredQuery;
    const { data: sData } = await subscriptionQuery;

    const featuredLogs = (fData || []).map(fp => ({
      id: fp.id,
      createdAt: fp.created_at,
      transactionId: fp.tx_ref || fp.id,
      status: fp.status,
      level: fp.status === 'active' ? 'success' : fp.status === 'failed' ? 'error' : 'info',
      message: `Featured product payment: ${fp.product?.name || 'Unknown product'}`,
      source: 'Chapa',
    }));

    const subscriptionLogs = (sData || []).map(sub => ({
      id: sub.id,
      createdAt: sub.created_at,
      transactionId: sub.tx_ref || sub.id,
      status: sub.status,
      level: sub.status === 'active' ? 'success' : sub.status === 'failed' ? 'error' : 'info',
      message: `Subscription payment: ${sub.subscription_type} plan`,
      source: 'Chapa',
    }));

    let allLogs = [...featuredLogs, ...subscriptionLogs].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    if (search) {
      const q = search.toLowerCase();
      allLogs = allLogs.filter(l => l.transactionId?.toLowerCase().includes(q));
    }

    const total = allLogs.length;
    const from = (page - 1) * limit;
    const paged = allLogs.slice(from, from + limit);

    return { logs: paged, total };
  },

  createPayment: async ({ type, linked_id, chapa_tx_ref, amount, status, notes }) => {
    const paymentRecord = {
      order_id: null,
      chapa_tx_ref,
      amount,
      status: status || 'completed',
      currency: 'ETB',
      payment_method: 'chapa',
      payment_data: { payment_type: type, linked_id, notes },
      paid_at: new Date().toISOString(),
    };

    const { data: payment, error: payError } = await supabase
      .from('payments')
      .insert([paymentRecord])
      .select()
      .single();

    if (payError) throw payError;

    if (linked_id) {
      if (type === 'featured_product') {
        const { error: linkError } = await supabase
          .from('featured_product_payments')
          .update({ payment_id: payment.id })
          .eq('id', linked_id);
        if (linkError) throw linkError;
      } else if (type === 'subscription') {
        const { error: linkError } = await supabase
          .from('pharmacy_subscriptions')
          .update({ payment_id: payment.id })
          .eq('id', linked_id);
        if (linkError) throw linkError;
      }
    }

    return payment;
  },

  getPendingPayments: async (type) => {
    if (type === 'featured_product') {
      const { data, error } = await supabase
        .from('featured_product_payments')
        .select('id, product:products(name), pharmacy:sellers(store_name, pharmacy_name), amount, tx_ref, created_at')
        .in('status', ['pending', 'pending_payment'])
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(fp => ({
        id: fp.id,
        label: `${fp.product?.name || 'Unknown'} - ${fp.pharmacy?.store_name || fp.pharmacy?.pharmacy_name || 'Unknown'} (${fp.amount} ETB)`,
        tx_ref: fp.tx_ref,
        amount: fp.amount,
      }));
    }

    if (type === 'subscription') {
      const { data, error } = await supabase
        .from('pharmacy_subscriptions')
        .select('id, subscription_type, pharmacy:sellers(store_name, pharmacy_name), amount, tx_ref, created_at')
        .eq('status', 'pending_payment')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(sub => ({
        id: sub.id,
        label: `${sub.subscription_type} Plan - ${sub.pharmacy?.store_name || sub.pharmacy?.pharmacy_name || 'Unknown'} (${sub.amount} ETB)`,
        tx_ref: sub.tx_ref,
        amount: sub.amount,
      }));
    }

    return [];
  },

  verifyChapaTransaction: async (txRef) => {
    const secretKey = getChapaSecretKey();
    if (!secretKey) {
      throw new Error('Chapa secret key not configured');
    }

    const response = await fetch(`${CHAPA_VERIFY_URL}/${txRef}`, {
      headers: { Authorization: `Bearer ${secretKey}` },
    });

    if (!response.ok) {
      throw new Error('Failed to verify transaction with Chapa');
    }

    return response.json();
  },

  retryPayment: async (id) => {
    throw new Error('Payment retries should be initiated via the payment gateway or an Edge Function.');
  },

  updateChapaSettings: async (settings) => {
    const settingsToUpsert = Object.entries(settings).map(([key, value]) => ({
      key: `chapa_${key}`,
      value: String(value),
      group: 'payment_gateway',
      type: 'string',
    }));

    const { data, error } = await supabase
      .from('settings')
      .upsert(settingsToUpsert);

    if (error) throw error;
    return data;
  },
};
