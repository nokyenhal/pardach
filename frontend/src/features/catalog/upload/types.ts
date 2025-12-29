// Backend design_kind values: flower, half_flower, benook, tool, tek, darzi
export type DesignTypeKey =
  | "flower"      // گل
  | "half_flower" // کپ گل
  | "benook"      // بنک
  | "tool"        // ابزار
  | "tek"         // تک
  | "darzi";      // درزی

export type UploadItemStatus =
  | "queued"       // انتخاب شده ولی هنوز پردازش متا نشده
  | "processing"   // در حال استخراج thumb/meta
  | "ready"        // آماده و قابل انتخاب
  | "applied"      // apply انجام شده
  | "error";       // فایل خراب یا API خطا

export interface SvgMeta {
  width?: number;
  height?: number;
  unit?: "px" | "mm" | "cm" | "in";
  viewBox?: string;
  derivedFrom?: "widthHeight" | "viewBox" | "unknown";
}

export interface UploadItem {
  clientId: string;          // uuid
  file: File;
  fileName: string;
  previewUrl?: string;       // ObjectURL یا dataURL برای رندر <img/>
  svgMeta?: SvgMeta;
  status: UploadItemStatus;
  typeKey?: DesignTypeKey;   // REQUIRED برای خروج نهایی
  tagIds: string[];          // اختیاری
  familyId?: string;         // اختیاری
  // برای نوع گل:
  familyCreateMode?: "none" | "create_per_item" | "assign_existing";
  serverId?: string;         // اگر به backend ذخیره شد
  errorMessage?: string;
}

export interface TagOption {
  id: string;
  name: string;
}

export interface FamilyOption {
  id: string;
  name: string;
}

export interface DesignTypeOption {
  key: DesignTypeKey;
  label: string;
}

export interface BulkApplyPayload {
  clientIds: string[];
  typeKey: DesignTypeKey;
  tagIds?: string[];
  familyMode?: "none" | "assign_existing" | "create_per_item";
  familyId?: string;            // when assign_existing
}

