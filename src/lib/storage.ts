import * as SecureStore from 'expo-secure-store';

export const Storage = {
  get: async (key: string) => await SecureStore.getItemAsync(key),
  set: async (key: string, value: string) => await SecureStore.setItemAsync(key, value),
  delete: async (key: string) => await SecureStore.deleteItemAsync(key),
  clearAll: async () => {
    // SecureStore doesn't have a clearAll, so we delete known keys or use a different approach if needed.
    // For now, let's at least handle the auth token.
    await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_LANGUAGE_KEY);
  },
};

export const AUTH_TOKEN_KEY = 'auth_token';
export const USER_LANGUAGE_KEY = 'user_lang';
