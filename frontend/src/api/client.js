import axios from 'axios';

export const TOKEN_KEY = 'qa_jwt';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(err);
  },
);

export function getErrorMessage(err) {
  return err?.response?.data?.error?.message || err?.message || 'Неизвестная ошибка';
}
