import { AUTH_TOKEN_KEY, Storage } from '@/lib/storage';
import { create } from 'zustand';

export const USER_DATA_KEY = 'user_data';
export const THEME_KEY = 'app_theme';

export interface UserMetadata {
  email_verified: boolean;
  full_name: string;
  role: string;
  venue_id: string;
}

export interface User {
  id: string;
  email: string;
  user_metadata: UserMetadata;
  staffId: string;
  staffRole: string;
  venueName: string;
  restaurantName: string;
  last_sign_in_at: string;
  created_at: string;
  updated_at: string;
}

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  theme: 'light' | 'dark';
  signIn: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
  setTheme: (theme: 'light' | 'dark') => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isLoading: true,
  user: null,
  theme: 'dark',

  initialize: async () => {
    try {
      const [token, userData, themeData] = await Promise.all([
        Storage.get(AUTH_TOKEN_KEY),
        Storage.get(USER_DATA_KEY),
        Storage.get(THEME_KEY),
      ]);

      let user = null;
      if (userData) {
        try {
          user = JSON.parse(userData);
        } catch (e) {
          console.error('Failed to parse user data');
        }
      }

      const theme = (themeData === 'light' || themeData === 'dark') ? themeData : 'dark';

      set({ isAuthenticated: !!token, user, theme, isLoading: false });
    } catch (error) {
      console.error('Failed to initialize auth store:', error);
      set({ isLoading: false });
    }
  },

  signIn: async (token: string, user: User) => {
    try {
      await Promise.all([
        Storage.set(AUTH_TOKEN_KEY, token),
        Storage.set(USER_DATA_KEY, JSON.stringify(user)),
      ]);
      set({ isAuthenticated: true, user });
    } catch (error) {
      console.error('Failed to sign in:', error);
      throw error;
    }
  },

  signOut: async () => {
    try {
      await Promise.all([
        Storage.delete(AUTH_TOKEN_KEY),
        Storage.delete(USER_DATA_KEY),
      ]);
      set({ isAuthenticated: false, user: null });
    } catch (error) {
      console.error('Failed to sign out:', error);
      throw error;
    }
  },

  setTheme: async (theme: 'light' | 'dark') => {
    try {
      await Storage.set(THEME_KEY, theme);
      set({ theme });
    } catch (error) {
      console.error('Failed to set theme:', error);
    }
  },
}));
