import { defineStore } from 'pinia';
import api from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    initialized: false,
    loading: false
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.user)
  },
  actions: {
    async initializeAuth() {
      if (this.initialized) {
        return;
      }

      this.loading = true;
      try {
        const response = await api.get('/auth/me');
        this.user = response.data.data.user;
      } catch (_error) {
        this.user = null;
      } finally {
        this.initialized = true;
        this.loading = false;
      }
    },

    async login(payload) {
      const response = await api.post('/auth/login', payload);
      this.user = response.data.data.user;
      this.initialized = true;
      return response.data;
    },

    async register(payload) {
      const response = await api.post('/auth/register', payload);
      this.user = response.data.data.user;
      this.initialized = true;
      return response.data;
    },

    async logout() {
      await api.post('/auth/logout');
      this.user = null;
      this.initialized = true;
    },

    async updateProfile(payload) {
      const response = await api.put('/users/me', payload);
      this.user = response.data.data.user;
      return response.data;
    }
  }
});
