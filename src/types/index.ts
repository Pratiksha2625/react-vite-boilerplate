// Common types used across the application
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}
