import axios from 'axios';
import { Storage, AUTH_TOKEN_KEY } from './storage';

// In development, point to your computer's local network IP address instead of localhost.
// Your computer's current local network IP is: 192.168.0.183
const BASE_URL = __DEV__ 
  ? 'http://192.168.0.183:3000' 
  : 'https://youdine.online';

const ApiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach the auth token from MMKV
ApiClient.interceptors.request.use(
  async (config) => {
    const token = await Storage.get(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: handle errors globally
ApiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.log(error)
    const message = error.response?.data?.error || error.message || 'An unexpected error occurred';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

export { ApiClient };
