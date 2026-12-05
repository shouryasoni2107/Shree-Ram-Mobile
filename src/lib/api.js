async function request(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw Object.assign(new Error(data?.error || `The shop service could not respond (${res.status}).`), { status: res.status });
  }
  if (!data) throw new Error('The shop service returned an unexpected response. Try again shortly.');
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
  adminLoginWithUsername: (username, password) =>
    request('/api/admin/login/username', { method: 'POST', body: JSON.stringify({ username, password }) }),
  adminMe: () => request('/api/admin/me'),
  adminSetUsername: (username) =>
    request('/api/admin/username', { method: 'PUT', body: JSON.stringify({ username }) }),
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
