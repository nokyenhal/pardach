import { useState, useCallback, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { notificationsApi } from '../../services/api';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface ToastNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number; // ms, default 5000
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);
  const timeoutRefs = useRef(new Map<string, NodeJS.Timeout>());

  // Mutations for server notifications
  const markAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
  });

  const addNotification = useCallback((notification: Omit<ToastNotification, 'id'>) => {
    const id = Date.now() + Math.random().toString();
    const newNotification: ToastNotification = {
      id,
      type: 'info', // success, error, warning, info
      title: '',
      message: '',
      duration: 5000,
      ...notification
    };

    setNotifications(prev => [...prev, newNotification]);

    // Auto remove if not persistent
    if (newNotification.duration && newNotification.duration > 0) {
      const timeoutId = setTimeout(() => {
        removeNotification(id);
      }, newNotification.duration);
      
      timeoutRefs.current.set(id, timeoutId);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    
    // Clear timeout if exists
    const timeoutId = timeoutRefs.current.get(id);
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutRefs.current.delete(id);
    }
  }, []);

  const clearAllNotifications = useCallback(() => {
    // Clear all timeouts
    timeoutRefs.current.forEach(timeoutId => clearTimeout(timeoutId));
    timeoutRefs.current.clear();
    
    setNotifications([]);
  }, []);

  const showSuccess = useCallback((message: string, title = 'موفقیت', options = {}) => {
    return addNotification({
      type: 'success',
      title,
      message,
      duration: 4000,
      ...options
    });
  }, [addNotification]);

  const showError = useCallback((message: string, title = 'خطا', options = {}) => {
    return addNotification({
      type: 'error',
      title,
      message,
      duration: 8000,
      ...options
    });
  }, [addNotification]);

  const showWarning = useCallback((message: string, title = 'هشدار', options = {}) => {
    return addNotification({
      type: 'warning',
      title,
      message,
      duration: 6000,
      ...options
    });
  }, [addNotification]);

  const showInfo = useCallback((message: string, title = 'اطلاعات', options = {}) => {
    return addNotification({
      type: 'info',
      title,
      message,
      duration: 5000,
      ...options
    });
  }, [addNotification]);

  const showLoading = useCallback((message: string, title = 'در حال پردازش...', options = {}) => {
    return addNotification({
      type: 'info',
      title,
      message,
      duration: 0, // Persistent
      ...options
    });
  }, [addNotification]);

  const showConfirm = useCallback((
    message: string, 
    title = 'تأیید', 
    onConfirm?: () => void, 
    onCancel?: () => void, 
    options = {}
  ) => {
    const notificationId = addNotification({
      type: 'info',
      title,
      message,
      duration: 0, // Persistent
      action: {
        label: 'تأیید',
        onClick: () => {
          onConfirm?.();
          removeNotification(notificationId);
        }
      },
      ...options
    });
    return notificationId;
  }, [addNotification, removeNotification]);

  const showPersistent = useCallback((message: string, title = '', options = {}) => {
    return addNotification({
      type: 'info',
      title,
      message,
      duration: 0, // Persistent
      ...options
    });
  }, [addNotification]);

  // Database operation notifications
  const showDatabaseSuccess = useCallback((operation: string, entity: string) => {
    const messages: Record<string, string> = {
      create: `${entity} با موفقیت ایجاد شد`,
      update: `${entity} با موفقیت به‌روزرسانی شد`,
      delete: `${entity} با موفقیت حذف شد`,
      load: `${entity} با موفقیت بارگذاری شد`
    };
    
    return showSuccess(messages[operation] || `${operation} ${entity} با موفقیت انجام شد`);
  }, [showSuccess]);

  const showDatabaseError = useCallback((operation: string, entity: string, error: any) => {
    const messages: Record<string, string> = {
      create: `خطا در ایجاد ${entity}`,
      update: `خطا در به‌روزرسانی ${entity}`,
      delete: `خطا در حذف ${entity}`,
      load: `خطا در بارگذاری ${entity}`
    };
    
    return showError(
      `${messages[operation] || `خطا در ${operation} ${entity}`}: ${error.message || error}`,
      'خطای پایگاه داده'
    );
  }, [showError]);

  // File upload notifications
  const showUploadProgress = useCallback((current: number, total: number, fileName: string) => {
    const progress = Math.round((current / total) * 100);
    return showLoading(
      `در حال آپلود ${fileName} (${current}/${total}) - ${progress}%`,
      'آپلود فایل'
    );
  }, [showLoading]);

  const showUploadSuccess = useCallback((count: number) => {
    return showSuccess(
      `${count} فایل با موفقیت آپلود شد`,
      'آپلود موفق'
    );
  }, [showSuccess]);

  const showUploadError = useCallback((error: any) => {
    return showError(
      `خطا در آپلود فایل: ${error.message || error}`,
      'خطای آپلود'
    );
  }, [showError]);

  // Form validation notifications
  const showValidationError = useCallback((errors: Record<string, string>) => {
    const errorMessages = Object.values(errors).join(', ');
    return showError(
      `لطفاً خطاهای زیر را برطرف کنید: ${errorMessages}`,
      'خطای اعتبارسنجی'
    );
  }, [showError]);

  const showFormSuccess = useCallback((entity: string) => {
    return showSuccess(
      `${entity} با موفقیت ثبت شد`,
      'ثبت موفق'
    );
  }, [showSuccess]);

  // Network notifications
  const showNetworkError = useCallback(() => {
    return showError(
      'خطا در اتصال به شبکه. لطفاً اتصال اینترنت خود را بررسی کنید.',
      'خطای شبکه'
    );
  }, [showError]);

  const showOfflineMode = useCallback(() => {
    return showWarning(
      'شما در حالت آفلاین هستید. تغییرات در حالت محلی ذخیره می‌شوند.',
      'حالت آفلاین'
    );
  }, [showWarning]);

  const showOnlineMode = useCallback(() => {
    return showSuccess(
      'اتصال به شبکه برقرار شد.',
      'آنلاین شدید'
    );
  }, [showSuccess]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach(timeoutId => clearTimeout(timeoutId));
      timeoutRefs.current.clear();
    };
  }, []);

  return {
    // State
    notifications,
    
    // Basic actions
    addNotification,
    removeNotification,
    clearAllNotifications,
    
    // Type-specific notifications
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showLoading,
    showConfirm,
    showPersistent,
    
    // Domain-specific notifications
    showDatabaseSuccess,
    showDatabaseError,
    showUploadProgress,
    showUploadSuccess,
    showUploadError,
    showValidationError,
    showFormSuccess,
    showNetworkError,
    showOfflineMode,
    showOnlineMode,
    
    // Server notification actions
    markAsRead: markAsReadMutation.mutate,
    markAllAsRead: markAllAsReadMutation.mutate,
    isMarkingAsRead: markAsReadMutation.isPending,
    isMarkingAllAsRead: markAllAsReadMutation.isPending
  };
};
