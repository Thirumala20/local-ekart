import axios from 'axios';

export const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'http://localhost:5001';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || `${API_ORIGIN}/api`
});

export const assetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}${path}`;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('localEkartToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
