import { apiClient } from './client';

export const usersApi = {
  list: (params) => apiClient.get('/users', { params }).then((r) => r.data.users),
  getById: (id) => apiClient.get(`/users/${id}`).then((r) => r.data.user),
  create: (data) => apiClient.post('/users', data).then((r) => r.data.user),
  update: (id, data) => apiClient.patch(`/users/${id}`, data).then((r) => r.data.user),
  changeRole: (id, role) => apiClient.patch(`/users/${id}/role`, { role }).then((r) => r.data.user),
  remove: (id) => apiClient.delete(`/users/${id}`).then((r) => r.data),
};
