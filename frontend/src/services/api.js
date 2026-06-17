import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost/bookkspayfun/backend/api';

export const BACKEND_URL = API_BASE_URL.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('bookkspayfun_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers['X-Auth-Token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const payload = error.response?.data || {
      success: false,
      message: 'No se pudo conectar con el servidor PHP.',
    };
    return Promise.reject(payload);
  },
);

export function publicFileUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/assets/')) return path;
  return `${BACKEND_URL}/${path.replace(/^\/+/, '')}`;
}

export default api;
