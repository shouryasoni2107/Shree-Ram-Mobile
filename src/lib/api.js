const ADMIN_TOKEN_KEY = 'srm_admin_token';

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

async function request(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getAdminToken();
  if (token && url.startsWith('/api/admin')) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Public
  getBootstrap: () => request('/api/public/bootstrap'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/api/public/products?${qs.toString()}`);
  },
  getServices: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/api/public/services?${qs.toString()}`);
  },
  createRepairBooking: (payload) =>
    request('/api/public/repairs', { method: 'POST', body: JSON.stringify(payload) }),
  createCscRequest: (payload) =>
    request('/api/public/csc-requests', { method: 'POST', body: JSON.stringify(payload) }),
  createInquiry: (payload) =>
    request('/api/public/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  trackStatus: (q) => request(`/api/public/track?q=${encodeURIComponent(q)}`),

  // Admin Auth
  adminLogin: (payload) =>
    request('/api/admin/login', { method: 'POST', body: JSON.stringify(payload) }),
  adminLogout: () =>
    request('/api/admin/logout', { method: 'POST' }),
  adminMe: () => request('/api/admin/me'),
  adminChangePassword: (payload) =>
    request('/api/admin/change-password', { method: 'POST', body: JSON.stringify(payload) }),
  adminDashboard: () => request('/api/admin/dashboard'),

  // Admin Products
  adminGetProducts: () => request('/api/admin/products'),
  adminCreateProduct: (payload) =>
    request('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteProduct: (id) =>
    request(`/api/admin/products/${id}`, { method: 'DELETE' }),

  // Admin Repairs
  adminGetRepairs: () => request('/api/admin/repairs'),
  adminCreateRepair: (payload) =>
    request('/api/admin/repairs', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateRepair: (id, payload) =>
    request(`/api/admin/repairs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteRepair: (id) =>
    request(`/api/admin/repairs/${id}`, { method: 'DELETE' }),

  // Admin CSC
  adminGetCsc: () => request('/api/admin/csc-requests'),
  adminCreateCsc: (payload) =>
    request('/api/admin/csc-requests', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateCsc: (id, payload) =>
    request(`/api/admin/csc-requests/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteCsc: (id) =>
    request(`/api/admin/csc-requests/${id}`, { method: 'DELETE' }),

  // Admin Inquiries
  adminGetInquiries: () => request('/api/admin/inquiries'),
  adminUpdateInquiry: (id, payload) =>
    request(`/api/admin/inquiries/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteInquiry: (id) =>
    request(`/api/admin/inquiries/${id}`, { method: 'DELETE' }),

  // Admin Services
  adminGetServices: () => request('/api/admin/services'),
  adminCreateService: (payload) =>
    request('/api/admin/services', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateService: (id, payload) =>
    request(`/api/admin/services/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteService: (id) =>
    request(`/api/admin/services/${id}`, { method: 'DELETE' }),

  // Admin Settings
  adminGetSettings: () => request('/api/admin/settings'),
  adminUpdateSettings: (payload) =>
    request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};
