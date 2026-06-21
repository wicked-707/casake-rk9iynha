import api from './axios';

export const partnersApi = {
  list: (type) => api.get('/partners', { params: { type } }),
  get: (id) => api.get(`/partners/${id}`),
  nearby: (lat, lng) => api.get('/partners/nearby', { params: { lat, lng } }),
  categories: () => api.get('/partners/categories'),
};
