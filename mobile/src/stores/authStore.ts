import { create } from 'zustand';
import type { User } from '../utils/types';
import { api, loadTokens, saveTokens, clearTokens } from '../services/api';
import { setLocale } from '../i18n';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; displayName?: string }) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    try {
      await loadTokens();
      set({ isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    const result = await api.login(email, password) as {
      user: User;
      accessToken: string;
      refreshToken: string;
    };
    await saveTokens(result.accessToken, result.refreshToken);
    if (result.user.locale) setLocale(result.user.locale);
    set({ user: result.user, isAuthenticated: true });
  },

  register: async (data) => {
    const result = await api.register(data) as {
      user: User;
      accessToken: string;
      refreshToken: string;
    };
    await saveTokens(result.accessToken, result.refreshToken);
    set({ user: result.user, isAuthenticated: true });
  },

  logout: async () => {
    await clearTokens();
    set({ user: null, isAuthenticated: false });
  },
}));
