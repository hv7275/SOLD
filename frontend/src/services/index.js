import api from './api';

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/auth/login/', { email, username: email, password });
    return res.data;
  },
  firebaseLogin: async (idToken) => {
    const res = await api.post('/auth/firebase/', { id_token: idToken });
    return res.data;
  },
  register: async (userData) => {
    const res = await api.post('/auth/register/', userData);
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get('/auth/profile/');
    return res.data;
  },
  getAddresses: async () => {
    const res = await api.get('/auth/addresses/');
    return res.data;
  },
  addAddress: async (addressData) => {
    const res = await api.post('/auth/addresses/', addressData);
    return res.data;
  }
};

export const productService = {
  getProducts: async (params = {}) => {
    const res = await api.get('/products/', { params });
    return res.data;
  },
  getProductDetail: async (slug) => {
    const res = await api.get(`/products/${slug}/`);
    return res.data;
  },
  getCategories: async () => {
    const res = await api.get('/products/categories/');
    return res.data;
  },
  addReview: async (slug, reviewData) => {
    // If reviewData is FormData (includes delivery image file), send multipart/form-data
    const isFormData = typeof FormData !== 'undefined' && reviewData instanceof FormData;
    const res = await api.post(`/products/${slug}/reviews/`, reviewData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {}
    });
    return res.data;
  },
  getPersonalizedRecommendations: async (limit = 8) => {
    const res = await api.get('/products/recommendations/', { params: { limit } });
    return res.data;
  },
  getSimilarProducts: async (slug, limit = 4) => {
    const res = await api.get(`/products/${slug}/similar/`, { params: { limit } });
    return res.data;
  }
};

export const orderService = {
  validateCoupon: async (code, cartSubtotal) => {
    const res = await api.post('/coupons/validate/', {
      code,
      cart_subtotal: cartSubtotal
    });
    return res.data;
  },
  createOrder: async (orderPayload) => {
    const res = await api.post('/orders/checkout/', orderPayload);
    return res.data;
  },
  getOrders: async () => {
    const res = await api.get('/orders/');
    return res.data;
  },
  trackOrder: async (orderNumber) => {
    const res = await api.get(`/orders/track/${orderNumber}/`);
    return res.data;
  },
  verifyRazorpayPayment: async (paymentData) => {
    const res = await api.post('/payments/razorpay/verify/', paymentData);
    return res.data;
  },
  createRazorpayOrder: async ({ amount, currency = 'INR', receipt, order_number }) => {
    const res = await api.post('/payments/razorpay/create-order/', {
      amount,
      currency,
      receipt,
      order_number
    });
    return res.data;
  },
  getDeliveryOrders: async () => {
    const res = await api.get('/orders/delivery/orders/');
    return res.data;
  },
  updateOrderStatus: async (orderNumber, payload) => {
    const res = await api.patch(`/orders/delivery/update-status/${orderNumber}/`, payload);
    return res.data;
  }
};

export const siteService = {
  getConfig: async () => {
    const res = await api.get('/site/config/');
    return res.data;
  },
  getFinancialAnalytics: async () => {
    const res = await api.get('/site/analytics/financials/');
    return res.data;
  },
  saveFinancialRecord: async (data) => {
    const res = await api.post('/site/analytics/financials/', data);
    return res.data;
  }
};
