import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carpool_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('carpool_token');
      localStorage.removeItem('carpool_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  report: (id, reason) => api.post(`/users/${id}/report`, { reason }),
  block: (id) => api.post(`/users/${id}/block`),
};

// ── Groups ────────────────────────────────────────────────────────────────────
export const groupsAPI = {
  list: (params) => api.get('/groups', { params }),
  suggested: () => api.get('/groups/suggested'),
  get: (id) => api.get(`/groups/${id}`),
  create: (data) => api.post('/groups', data),
  update: (id, data) => api.put(`/groups/${id}`, data),
  delete: (id) => api.delete(`/groups/${id}`),
};

// ── Memberships ───────────────────────────────────────────────────────────────
export const membershipAPI = {
  join: (groupId) => api.post(`/groups/${groupId}/join`),
  approve: (groupId, userId) => api.put(`/groups/${groupId}/members/${userId}`, { action: 'approve' }),
  reject: (groupId, userId) => api.put(`/groups/${groupId}/members/${userId}`, { action: 'reject' }),
  leave: (groupId, userId) => api.delete(`/groups/${groupId}/members/${userId}`),
  completeRide: (groupId) => api.post(`/groups/${groupId}/rides/complete`),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsAPI = {
  list: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};


export default api;
