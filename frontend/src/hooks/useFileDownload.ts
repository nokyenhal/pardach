import { apiClient } from '../services/api/client';
import { useToast } from '../hooks/useToast';

export interface FileDownloadOptions {
  filename?: string;
  showToast?: boolean;
  onSuccess?: () => void;
  onError?: (error: any) => void;
}

export const useFileDownload = () => {
  const toast = useToast();

  const downloadFile = async (
    url: string, 
    options: FileDownloadOptions = {}
  ) => {
    const { 
      filename, 
      showToast = true, 
      onSuccess, 
      onError 
    } = options;

    try {
      const response = await apiClient.get(url, {
        responseType: 'blob',
      });

      // Create blob URL
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'download';
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      window.URL.revokeObjectURL(downloadUrl);

      if (showToast) {
        toast.success('فایل با موفقیت دانلود شد');
      }

      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('Download error:', error);
      
      if (showToast) {
        toast.error('خطا در دانلود فایل');
      }

      if (onError) {
        onError(error);
      }
    }
  };

  const downloadFromUrl = async (
    url: string,
    filename?: string
  ) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'download';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(downloadUrl);
      
      toast.success('فایل با موفقیت دانلود شد');
    } catch (error: any) {
      console.error('Download error:', error);
      toast.error('خطا در دانلود فایل');
    }
  };

  const previewFile = async (url: string) => {
    try {
      const response = await apiClient.get(url, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data]);
      const previewUrl = window.URL.createObjectURL(blob);
      
      // Open in new tab
      window.open(previewUrl, '_blank');
      
      // Clean up after a delay
      setTimeout(() => {
        window.URL.revokeObjectURL(previewUrl);
      }, 10000);
    } catch (error: any) {
      console.error('Preview error:', error);
      toast.error('خطا در پیش‌نمایش فایل');
    }
  };

  return {
    downloadFile,
    downloadFromUrl,
    previewFile,
  };
};

export default useFileDownload;
