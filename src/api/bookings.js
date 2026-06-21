import api from './axios';

export const bookingsApi = {
  list: () => api.get('/bookings'),
  get: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
  confirm: (id) => api.patch(`/bookings/${id}/confirm`),
};
