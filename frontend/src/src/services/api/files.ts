import { apiClient } from './client';

export interface FileItem {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface FileUploadResponse {
  success: boolean;
  message: string;
  file?: FileItem;
}

export interface FileAccessLog {
  id: string;
  file_path: string;
  user: string;
  access_type: 'view' | 'download' | 'upload' | 'delete';
  ip_address: string;
  user_agent: string;
  created_at: string;
}

// Files API
export const filesApi = {
  // Upload file
  uploadFile: async (
    orderId: string,
    sectionId: string,
    fileType: 'customer_reference' | 'final_design',
    file: File
  ): Promise<FileUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('section_id', sectionId);

    const response = await apiClient.post(
      `/orders/files/upload/${orderId}/${fileType}/`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },

  // Download file
  downloadFile: (filePath: string): string => {
    return `${apiClient.defaults.baseURL}/orders/files/download/${filePath}/`;
  },

  // Preview file
  previewFile: (filePath: string): string => {
    return `${apiClient.defaults.baseURL}/orders/files/preview/${filePath}/`;
  },

  // Get file access logs
  getFileAccessLogs: (params?: {
    file_path?: string;
    user?: string;
    access_type?: string;
    page?: number;
    page_size?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: FileAccessLog[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/orders/files/access-logs/?${queryParams.toString()}`);
  },

  // Delete file
  deleteFile: (filePath: string) => {
    return apiClient.delete(`/orders/files/delete/${filePath}/`);
  },

  // Get file info
  getFileInfo: (filePath: string) => {
    return apiClient.get<FileItem>(`/orders/files/info/${filePath}/`);
  },

  // Check file access
  checkFileAccess: (filePath: string) => {
    return apiClient.get<{ has_access: boolean }>(`/orders/files/check-access/${filePath}/`);
  },
};
