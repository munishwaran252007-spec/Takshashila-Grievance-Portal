import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tu_portal_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

export const complaintAPI = {
  getMeta: () => api.get('/complaints/meta'),
  create: (payload) => api.post('/complaints', payload),
  getMyComplaints: (params) => api.get('/complaints/my', { params }),
  getAllComplaints: (params) => api.get('/complaints', { params }),
  getStats: () => api.get('/complaints/stats'),
  getById: (id) => api.get(`/complaints/${id}`),
  updateByHOD: (id, payload) => api.patch(`/complaints/${id}`, payload),
};

export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  create: (payload) => api.post('/users', payload),
};

export default api;
