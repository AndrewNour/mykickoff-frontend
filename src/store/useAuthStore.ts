import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../services/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: string;
  predictionPoints: number;
  preferences?: any;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (user: AuthUser, accessToken: string, refreshToken: string) => void;
  updateUser: (partial: Partial<AuthUser>) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: (user, accessToken, refreshToken) => set({ user, accessToken, refreshToken }),
      updateUser: (partial) => {
        const cur = get().user;
        if (cur) set({ user: { ...cur, ...partial } });
      },
      logout: async () => {
        try {
          if (get().accessToken) await api.post('/auth/logout');
        } catch {
          // ignore
        }
        set({ user: null, accessToken: null, refreshToken: null });
      },
    }),
    { name: 'mykickoff-auth' }
  )
);
