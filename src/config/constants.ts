// Centralized application constants

export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  COUNTER: '/counter',
} as const;

export const STORAGE_KEYS = {
  USER: 'app:user',
  THEME: 'app:theme',
} as const;

export const QUERY_KEYS = {
  USER: 'user',
} as const;

export const UI = {
  DEFAULT_PAGE_TITLE: 'React Vite Boilerplate',
  TOAST_DURATION_MS: 3000,
} as const;
