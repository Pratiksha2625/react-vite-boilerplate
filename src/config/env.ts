/// <reference types="vite/client" />

// Centralized, typed access to Vite environment variables

const { VITE_API_BASE_URL, VITE_APP_NAME, VITE_ENABLE_MOCKS } = import.meta.env;

export const APP_NAME: string = VITE_APP_NAME || 'React Vite Boilerplate';

export const API_BASE_URL: string =
  VITE_API_BASE_URL ||
  (typeof window !== 'undefined' ? `${window.location.origin}/api` : '/api');

export const ENABLE_MOCKS: boolean =
  String(VITE_ENABLE_MOCKS).toLowerCase() === 'true';
