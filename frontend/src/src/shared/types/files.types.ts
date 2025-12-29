// domain/files/types.ts
export type FileOwner = 'customer' | 'workshop' | 'designer';

export type MimeType = 'image/png' | 'image/jpeg' | 'image/svg+xml' | 'application/pdf';

export interface LocalFile {
  id: string;                 // uuid
  originalName: string;
  mime: MimeType;
  sizeBytes: number;          // محدود 10MB (قابل تنظیم)
  width?: number;             // اگر raster
  height?: number;
  pages?: number;             // اگر PDF
  checksum: string;           // SHA-1 برای جلوگیری از تکرار
  createdAt: number;
  owner: FileOwner;
  thumbnails: Thumbnail[];    // 128, 512
}

export interface Thumbnail {
  w: number;
  h: number;
  blobUrl: string;
}

export interface FileUploadProgress {
  fileId: string;
  progress: number; // 0-100
  status: 'uploading' | 'processing' | 'completed' | 'error';
  error?: string;
}

export interface FileValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ImageMetadata {
  width: number;
  height: number;
  mime: MimeType;
  size: number;
}
