/**
 * Axios HTTP client.
 *
 * Single source of truth for talking to the FastAPI backend. The frontend
 * is fully decoupled from the backend's location — base URL comes from
 * env.API_BASE_URL. Anything that needs the API goes through this client.
 */
import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import { tokenStore } from '@/lib/auth/tokenStore';
import { ApiError, toApiError } from './errors';

export const http: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

// ---- Request interceptor ----------------------------------------------------
http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token && config.headers) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

// ---- Response interceptor ---------------------------------------------------
let onUnauthorized: (() => void) | null = null;

/** Wire the auth store's logout side-effect AFTER both modules are loaded. */
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

http.interceptors.response.use(
  (resp) => resp,
  (error: unknown) => {
    const apiError = toApiError(error);
    if (apiError.isUnauthorized()) {
      tokenStore.clear();
      onUnauthorized?.();
    }
    return Promise.reject(apiError);
  },
);

// ---- Tiny typed wrappers ----------------------------------------------------
async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const resp = await http.request<T>(config);
    return resp.data;
  } catch (err) {
    throw err instanceof ApiError ? err : toApiError(err);
  }
}

export const apiGet = <T>(url: string, config?: AxiosRequestConfig) =>
  request<T>({ ...config, method: 'GET', url });

export const apiPost = <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
  request<T>({ ...config, method: 'POST', url, data });

export const apiPut = <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
  request<T>({ ...config, method: 'PUT', url, data });

export const apiDelete = <T>(url: string, config?: AxiosRequestConfig) =>
  request<T>({ ...config, method: 'DELETE', url });
