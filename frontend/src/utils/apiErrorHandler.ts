import { AxiosError } from 'axios';
import { useToast } from '../hooks/useToast';

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, any>;
  status?: number;
}

export const handleApiError = (error: AxiosError): ApiError => {
  const response = error.response;
  
  if (response) {
    const data = response.data as any;
    
    // Handle validation errors
    if (response.status === 400 && data.errors) {
      const errorMessages = Object.values(data.errors).flat();
      return {
        message: errorMessages.join(', '),
        code: 'VALIDATION_ERROR',
        details: data.errors,
        status: response.status,
      };
    }
    
    // Handle authentication errors
    if (response.status === 401) {
      return {
        message: 'لطفاً دوباره وارد شوید',
        code: 'AUTHENTICATION_ERROR',
        status: response.status,
      };
    }
    
    // Handle authorization errors
    if (response.status === 403) {
      return {
        message: 'شما دسترسی لازم را ندارید',
        code: 'AUTHORIZATION_ERROR',
        status: response.status,
      };
    }
    
    // Handle not found errors
    if (response.status === 404) {
      return {
        message: 'منبع مورد نظر یافت نشد',
        code: 'NOT_FOUND_ERROR',
        status: response.status,
      };
    }
    
    // Handle server errors
    if (response.status >= 500) {
      return {
        message: 'خطای سرور. لطفاً بعداً تلاش کنید',
        code: 'SERVER_ERROR',
        status: response.status,
      };
    }
    
    // Handle other errors
    return {
      message: data.message || data.detail || 'خطایی رخ داده است',
      code: data.code || 'UNKNOWN_ERROR',
      status: response.status,
    };
  }
  
  // Handle network errors
  if (error.request) {
    return {
      message: 'خطا در اتصال به سرور. لطفاً اتصال اینترنت خود را بررسی کنید',
      code: 'NETWORK_ERROR',
    };
  }
  
  // Handle other errors
  return {
    message: error.message || 'خطای نامشخص',
    code: 'UNKNOWN_ERROR',
  };
};

export const useApiErrorHandler = () => {
  const toast = useToast();
  
  const handleError = (error: AxiosError, customMessage?: string) => {
    const apiError = handleApiError(error);
    const message = customMessage || apiError.message;
    
    console.error('API Error:', apiError);
    
    // Show toast notification
    toast.error(message);
    
    return apiError;
  };
  
  return { handleError };
};

export default handleApiError;
