import { useCallback } from 'react';
import { AxiosError } from 'axios';
import { useSnackbar } from 'notistack';
import { handleApiError, ApiError } from '../../utils/apiErrorHandler';

/**
 * Hook برای مدیریت یکپارچه خطاهای API
 */
export const useErrorHandler = () => {
  const { enqueueSnackbar } = useSnackbar();

  /**
   * مدیریت خطای API با نمایش Toast
   */
  const handleError = useCallback(
    (error: unknown, customMessage?: string, options?: { showToast?: boolean; logError?: boolean }) => {
      const { showToast = true, logError = true } = options || {};

      // تبدیل به AxiosError اگر نیست
      const axiosError = error instanceof AxiosError ? error : new AxiosError(String(error));

      // پردازش خطا
      const apiError: ApiError = handleApiError(axiosError);
      const message = customMessage || apiError.message;

      // لاگ خطا
      if (logError) {
        console.error('API Error:', {
          message: apiError.message,
          code: apiError.code,
          status: apiError.status,
          details: apiError.details,
          originalError: error,
        });
      }

      // نمایش Toast
      if (showToast) {
        enqueueSnackbar(message, {
          variant: 'error',
          autoHideDuration: 5000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'left',
          },
        });
      }

      return apiError;
    },
    [enqueueSnackbar]
  );

  /**
   * مدیریت خطا با retry
   */
  const handleErrorWithRetry = useCallback(
    async (
      error: unknown,
      retryFn: () => Promise<any>,
      maxRetries: number = 3,
      retryDelay: number = 1000
    ): Promise<any> => {
      const apiError = handleError(error, undefined, { showToast: false });

      // اگر خطا قابل retry است
      if (apiError.code === 'NETWORK_ERROR' || (apiError.status && apiError.status >= 500)) {
        for (let i = 0; i < maxRetries; i++) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * (i + 1)));
          try {
            return await retryFn();
          } catch (retryError) {
            if (i === maxRetries - 1) {
              handleError(retryError, 'تلاش مجدد ناموفق بود. لطفاً دوباره تلاش کنید');
              throw retryError;
            }
          }
        }
      }

      throw error;
    },
    [handleError]
  );

  return {
    handleError,
    handleErrorWithRetry,
  };
};

