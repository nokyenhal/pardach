import React from 'react';
import { Snackbar, Alert, AlertColor } from '@mui/material';
import { useSnackbar } from 'notistack';

interface ToastProps {
  message: string;
  type?: AlertColor;
  duration?: number;
}

export const useToast = () => {
  const { enqueueSnackbar } = useSnackbar();

  const showToast = (message: string, type: AlertColor = 'info', duration = 4000) => {
    enqueueSnackbar(message, {
      variant: type,
      autoHideDuration: duration,
      anchorOrigin: {
        vertical: 'top',
        horizontal: 'left',
      },
    });
  };

  return {
    success: (message: string, duration?: number) => showToast(message, 'success', duration),
    error: (message: string, duration?: number) => showToast(message, 'error', duration),
    warning: (message: string, duration?: number) => showToast(message, 'warning', duration),
    info: (message: string, duration?: number) => showToast(message, 'info', duration),
  };
};

export default useToast;
