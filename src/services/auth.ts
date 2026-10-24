import { api, tokenStorage } from './api';
import type { UserProfile } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<boolean> {
    try {
      const form = new FormData();
      form.append('username', email);
      form.append('password', password);
      const res = await api.post('/auth/login', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.access_token) {
        await tokenStorage.save(res.data.access_token);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  async register(email: string, password: string): Promise<boolean> {
    try {
      const res = await api.post('/auth/register', { email, password });
      return res.status === 201;
    } catch {
      return false;
    }
  },

  async logout(): Promise<void> {
    await tokenStorage.delete();
  },

  async isAuthenticated(): Promise<boolean> {
    return (await tokenStorage.get()) != null;
  },

  async fetchMe(): Promise<UserProfile | null> {
    try {
      const res = await api.get('/auth/me');
      const d = res.data;
      return {
        userId: d.id,
        email: d.email ?? '',
        name: d.name ?? '',
        phone: d.phone ?? '',
        photoUrl: d.avatar_url ?? '',
      };
    } catch {
      return null;
    }
  },

  async updateAvatarUrl(url: string): Promise<void> {
    try {
      await api.patch('/auth/me', { avatar_url: url });
    } catch {}
  },
};
