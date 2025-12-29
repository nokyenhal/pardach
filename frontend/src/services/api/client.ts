import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { handleApiError } from '../../utils/apiErrorHandler';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // افزایش timeout به 30 ثانیه
  headers: {
    'Content-Type': 'application/json',
  },
});

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Token management
const getStoredToken = () => localStorage.getItem('access_token') || localStorage.getItem('auth_token');
const getStoredRefreshToken = () => localStorage.getItem('refresh_token');
const setStoredTokens = (access: string, refresh: string) => {
  localStorage.setItem('access_token', access);
  localStorage.setItem('auth_token', access); // Keep for backward compatibility
  localStorage.setItem('refresh_token', refresh);
};
const clearStoredTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('auth_token');
  localStorage.removeItem('refresh_token');
};

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Log request in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, {
        data: config.data,
        headers: config.headers,
      });
    }

    // List of endpoints that don't require authentication
    const publicEndpoints = ['/auth/login/', '/auth/register/', '/auth/token/refresh/'];
    const isPublicEndpoint = publicEndpoints.some(endpoint => config.url?.includes(endpoint));

    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (!isPublicEndpoint) {
      // Log when token is missing for protected endpoints (only in development)
      if (process.env.NODE_ENV === 'development') {
        console.warn('API Request without token (protected endpoint):', config.url);
      }
    }
    return config;
  },
  (error) => {
    if (process.env.NODE_ENV === 'development') {
      console.error('[API Request Error]', error);
    }
    return Promise.reject(error);
  }
);

// Helper function for retry delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Response data interceptor - extract data from response
apiClient.interceptors.response.use(
  (response) => {
    // Return response as is - we'll handle data extraction in hooks
    return response;
  },
  undefined // No error handler here, handled below
);

// Response interceptor with token refresh and retry mechanism
const tokenInterceptor = apiClient.interceptors.response.use(
  undefined,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean; _retryCount?: number };

    // Handle 401 errors with token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = getStoredRefreshToken();
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh_token: refreshToken
          });

          // Handle both possible response formats
          const responseData = response.data?.data || response.data;
          const accessToken = responseData?.access_token || responseData?.access || response.data?.access;

          if (accessToken) {
            // Store tokens first
            setStoredTokens(accessToken, refreshToken);

            // Update the original request with new token
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;

            // Retry original request - it will use the new token from interceptor
            return apiClient(originalRequest);
          } else {
            throw new Error('Invalid refresh token response');
          }
        } catch (refreshError) {
          // Refresh failed - don't redirect immediately, just reject
          // This allows the component to handle the error gracefully
          clearStoredTokens();
          const apiError = handleApiError(refreshError as AxiosError);
          console.error('Token refresh failed:', apiError);
          // Only redirect if it's not already an auth route
          if (!window.location.pathname.includes('/auth')) {
            window.location.href = '/auth/login';
          }
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token - only redirect if not already on auth page
        clearStoredTokens();
        if (!window.location.pathname.includes('/auth')) {
          window.location.href = '/auth/login';
        }
        return Promise.reject(error);
      }
    }

    // Handle retryable errors (5xx, network errors)
    if (shouldRetry(error)) {
      const retryCount = originalRequest._retryCount || 0;
      if (retryCount < MAX_RETRIES) {
        originalRequest._retryCount = retryCount + 1;

        // Exponential backoff
        const delayMs = RETRY_DELAY * Math.pow(2, retryCount);
        await delay(delayMs);

        return apiClient(originalRequest);
      }
    }

    // Log error for debugging - اضافه کردن لاگ‌های دقیق‌تر
    if (process.env.NODE_ENV === 'development') {
      console.error('[API Error Details]', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          method: error.config?.method,
          url: error.config?.url,
          baseURL: error.config?.baseURL,
          data: error.config?.data,
        },
      });
    }

    const apiError = handleApiError(error);

    // Show error toast
    if (apiError.message) {
      toast.error(apiError.message);
    }

    console.error('API Request failed:', apiError);

    return Promise.reject(error);
  }
);

// Helper function to determine if request should be retried
function shouldRetry(error: AxiosError): boolean {
  // Retry on network errors
  if (!error.response) {
    return true;
  }

  // Retry on 5xx server errors
  if (error.response.status >= 500) {
    return true;
  }

  // Retry on 408 timeout
  if (error.response.status === 408) {
    return true;
  }

  return false;
}

export default apiClient;