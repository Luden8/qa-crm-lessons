import { apiClient } from './client';

export const authApi = {
  login: (login, password) => apiClient.post('/auth/login', { login, password }).then((r) => r.data),
  register: (data) => apiClient.post('/auth/register', data).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (token, password) => apiClient.post('/auth/reset-password', { token, password }).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
};
