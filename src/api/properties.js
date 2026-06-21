import api from './axios';

export const propertiesApi = {
  list: (params = {}) => api.get('/properties', { params }),
  get: (id) => api.get(`/properties/${id}`),
  featured: () => api.get('/properties/featured'),
  nearby: (lat, lng, radius = 5) =>
    api.get('/properties/nearby', { params: { lat, lng, radius } }),
  search: (query) => api.get('/properties/search', { params: { q: query } }),

  create: (data) =>
    api.post('/properties', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) =>
    api.post(`/properties/${id}?_method=PUT`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id) => api.delete(`/properties/${id}`),

  myListings: () => api.get('/dashboard/properties'),
  toggleStatus: (id) => api.patch(`/properties/${id}/toggle-status`),
};
