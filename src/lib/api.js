import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 25000 });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('sahulat_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
api.interceptors.response.use((r) => r, (err) => {
  if (err.response?.status === 401 && localStorage.getItem('sahulat_token')) {
    localStorage.removeItem('sahulat_token');
    window.dispatchEvent(new Event('sahulat:logout'));
  }
  return Promise.reject(err);
});

export const errMsg = (e) => e.response?.data?.message || (e.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check your connection and try again' : e.message || 'Something went wrong');
export default api;
