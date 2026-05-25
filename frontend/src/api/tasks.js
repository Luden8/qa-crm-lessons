import { apiClient } from './client';

export const tasksApi = {
  list: (params) => apiClient.get('/tasks', { params }).then((r) => r.data.tasks),
  getById: (id) => apiClient.get(`/tasks/${id}`).then((r) => r.data.task),
  create: (data) => apiClient.post('/tasks', data).then((r) => r.data.task),
  update: (id, data) => apiClient.patch(`/tasks/${id}`, data).then((r) => r.data.task),
  remove: (id) => apiClient.delete(`/tasks/${id}`).then((r) => r.data),
};
