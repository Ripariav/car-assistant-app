import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// IP local del computador en la red — actualizar si cambia
const DEV_API_URL = 'http://192.168.1.17:8000';

const API_BASE_URL = DEV_API_URL;

const TOKEN_KEY = 'jwt_token';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const tokenStorage = {
  save: (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token),
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  delete: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};
