export interface Size {
  id: string;
  name: string;
  description?: string;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SizeStats {
  total: number;
  activeSizes: number;
  inactiveSizes: number;
  recentSizes: number;
  uniqueCategories: number;
  byCategory: Record<string, number>;
}

export interface SizeFilters {
  search?: string;
  category?: string;
  isActive?: boolean;
  sortBy?: 'name' | 'category' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface SizeFormData {
  name: string;
  description?: string;
  category: string;
  isActive: boolean;
}

export interface SizeValidationErrors {
  name?: string;
  description?: string;
  category?: string;
}
