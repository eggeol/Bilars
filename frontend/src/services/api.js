import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const fallbackMessage = 'An unexpected error occurred';
    const apiMessage = error?.response?.data?.message;
    // Keep a normalized message for easier UI handling.
    error.normalizedMessage = apiMessage || fallbackMessage;
    return Promise.reject(error);
  }
);

export default api;
