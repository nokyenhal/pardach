# 📊 مقایسه سیستم کاتالوگ: src2 vs src

این سند مقایسه‌ای جامع بین پیاده‌سازی کاتالوگ در پروژه `src2` و پروژه اصلی `src` ارائه می‌دهد.

---

## 📁 ساختار کلی

### **src2 (پروژه قدیمی)**
```
src2/src2/features/designs/
├── api/
│   ├── designsApi.js          # React Query hooks
│   ├── designDetailApi.js
│   └── filtersApi.js
├── components/
│   ├── FileUpload.jsx
│   └── FilterBar.jsx
└── pages/
    ├── CatalogPage.jsx
    └── DesignDetailPage.jsx
```

### **src (پروژه اصلی)**
```
src/features/catalog/
├── components/
│   ├── BulkEditModal.tsx
│   ├── BulkUploadModal.tsx
│   ├── CatalogFilters.tsx
│   ├── CatalogGrid.tsx
│   ├── CatalogPage.tsx
│   ├── CatalogTabs.tsx
│   ├── FamilySelectionModal.tsx
│   ├── MobileCatalogView.tsx
│   └── index.ts
├── hooks/
│   ├── useCatalog.ts
│   └── index.ts
└── pages/
    ├── CatalogPage.tsx
    ├── CategoryManagementPage.tsx
    ├── CreateDesignPage.tsx
    ├── DesignDetailPage.tsx
    ├── DesignListPage.tsx
    ├── EditDesignPage.tsx
    ├── FamilyManagementPage.tsx
    ├── TagManagementPage.tsx
    ├── UploadDesignsPage.tsx
    ├── UploadPage.tsx
    └── index.ts
```

---

## 🔍 مقایسه تفصیلی

### 1. **ساختار و معماری**

| ویژگی | src2 | src |
|-------|------|-----|
| **سازماندهی** | Feature-based ساده | Feature-based پیشرفته با separation of concerns |
| **زبان** | JavaScript (.js/.jsx) | TypeScript (.ts/.tsx) |
| **State Management** | React Query hooks مستقیم در کامپوننت | Custom hook (useCatalog) + React Query |
| **کامپوننت‌ها** | 2 کامپوننت (FilterBar, FileUpload) | 8 کامپوننت تخصصی |
| **صفحات** | 2 صفحه (CatalogPage, DesignDetailPage) | 10 صفحه تخصصی |

### 2. **کامپوننت‌های کاتالوگ**

#### **src2:**
- ✅ **CatalogPage.jsx**: صفحه اصلی کاتالوگ با فیلتر و نمایش طرح‌ها
- ✅ **FilterBar.jsx**: نوار فیلتر ساده (جستجو، تگ‌ها، دسته‌بندی‌ها)
- ✅ **FileUpload.jsx**: کامپوننت آپلود فایل

#### **src:**
- ✅ **CatalogPage.tsx** (در components): کامپوننت اصلی با state management پیشرفته
- ✅ **CatalogGrid.tsx**: نمایش شبکه‌ای طرح‌ها با قابلیت انتخاب چندگانه
- ✅ **CatalogFilters.tsx**: فیلترهای پیشرفته (نوع، وضعیت، خانواده، تگ‌ها، مرتب‌سازی)
- ✅ **CatalogTabs.tsx**: نمایش تب‌بندی شده (همه، خانواده، دسته‌بندی، تگ‌ها، مورد علاقه، بایگانی)
- ✅ **BulkUploadModal.tsx**: مودال آپلود چندتایی
- ✅ **BulkEditModal.tsx**: مودال ویرایش گروهی
- ✅ **FamilySelectionModal.tsx**: انتخاب خانواده برای طرح‌ها
- ✅ **MobileCatalogView.tsx**: نمای بهینه‌شده موبایل

### 3. **صفحات (Pages)**

#### **src2:**
```
- CatalogPage.jsx        (صفحه اصلی)
- DesignDetailPage.jsx   (جزئیات طرح)
```

#### **src:**
```
- CatalogPage.tsx              (صفحه اصلی کاتالوگ)
- DesignListPage.tsx           (لیست کامل طرح‌ها)
- DesignDetailPage.tsx         (جزئیات طرح)
- CreateDesignPage.tsx         (ایجاد طرح جدید)
- EditDesignPage.tsx           (ویرایش طرح)
- UploadPage.tsx               (صفحه آپلود)
- UploadDesignsPage.tsx        (آپلود چندتایی)
- CategoryManagementPage.tsx   (مدیریت دسته‌بندی‌ها)
- FamilyManagementPage.tsx     (مدیریت خانواده‌ها)
- TagManagementPage.tsx        (مدیریت تگ‌ها)
```

### 4. **API Layer و Data Fetching**

#### **src2:**
```javascript
// designsApi.js
export const useDesigns = (filters = {}) => {
  return useQuery({
    queryKey: DESIGNS_QUERY_KEYS.list(filters),
    queryFn: async () => {
      const response = await api.designs.list(filters);
      return response.data;
    },
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
};
```
- ✅ استفاده مستقیم از React Query
- ✅ Query keys سازمان‌یافته
- ✅ Hooks جداگانه برای categories, tags, printLocations

#### **src:**
```typescript
// useCatalog.ts
export const useCatalog = () => {
  // استفاده از services/api/designs.ts و catalog-meta.ts
  // State management مرکزی
  // فیلترها، مرتب‌سازی، انتخاب‌ها
  // CRUD operations
};
```
- ✅ Custom hook مرکزی (useCatalog)
- ✅ جداسازی API calls در services/api/
- ✅ مدیریت state یکپارچه
- ✅ TypeScript interfaces برای type safety

### 5. **قابلیت‌های فیلترینگ**

#### **src2:**
```javascript
const [filters, setFilters] = useState({ 
  page: 1, 
  search: '', 
  tags: [], 
  categories: [] 
});
```
- ✅ جستجو (search)
- ✅ فیلتر بر اساس تگ‌ها
- ✅ فیلتر بر اساس دسته‌بندی‌ها
- ✅ Pagination

#### **src:**
```typescript
interface CatalogFilters {
  search: string;
  type: string;
  status: string;
  family: string;
  category: string;
  tags: string[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}
```
- ✅ جستجو (search)
- ✅ فیلتر بر اساس نوع (type)
- ✅ فیلتر بر اساس وضعیت (status)
- ✅ فیلتر بر اساس خانواده (family)
- ✅ فیلتر بر اساس دسته‌بندی (category)
- ✅ فیلتر بر اساس تگ‌ها (tags)
- ✅ مرتب‌سازی پیشرفته (sortBy, sortOrder)
- ✅ نمایش فیلترهای فعال
- ✅ Quick filter presets

### 6. **نمایش و UI/UX**

#### **src2:**
- ✅ Grid layout ساده
- ✅ Design cards با تصویر و اطلاعات
- ✅ Pagination
- ✅ Loading skeletons
- ✅ Error handling

#### **src:**
- ✅ Grid layout با کنترل چگالی (2, 3, 4, 6 ستون)
- ✅ View modes (Grid, List, Table)
- ✅ Design cards پیشرفته با قابلیت‌های تعاملی
- ✅ انتخاب چندگانه (Multi-select)
- ✅ Bulk actions (حذف، ویرایش، صادرات گروهی)
- ✅ Tab-based navigation
- ✅ Mobile-optimized view
- ✅ Progress indicators برای آپلود
- ✅ Advanced animations و hover effects

### 7. **مدیریت State**

#### **src2:**
```javascript
// State مدیریت شده در کامپوننت
const [filters, setFilters] = useState({...});
const { data, isLoading, error } = useDesigns(queryParams);
```
- ✅ Local state در کامپوننت
- ✅ React Query برای data fetching

#### **src:**
```typescript
// State مدیریت شده در custom hook
const {
  designs,
  families,
  loading,
  error,
  selectedDesigns,
  filters,
  sortBy,
  gridDensity,
  // ... و بسیاری دیگر
} = useCatalog();
```
- ✅ Centralized state در useCatalog hook
- ✅ مدیریت انتخاب‌ها (selectedDesigns)
- ✅ مدیریت فیلترها و مرتب‌سازی
- ✅ مدیریت چگالی شبکه
- ✅ Computed values (filteredDesigns, catalogStats)

### 8. **قابلیت‌های پیشرفته**

#### **src2:**
- ✅ مشاهده طرح‌ها
- ✅ فیلتر ساده
- ✅ جستجو
- ✅ مشاهده جزئیات
- ✅ Quick order (سفارش سریع)

#### **src:**
- ✅ مشاهده طرح‌ها با فیلترهای پیشرفته
- ✅ ایجاد طرح جدید
- ✅ ویرایش طرح
- ✅ حذف طرح
- ✅ آپلود تک فایل
- ✅ آپلود چندتایی (Bulk upload)
- ✅ ویرایش گروهی (Bulk edit)
- ✅ مدیریت خانواده‌ها
- ✅ مدیریت دسته‌بندی‌ها
- ✅ مدیریت تگ‌ها
- ✅ نمایش مورد علاقه (Favorites)
- ✅ بایگانی (Archive)
- ✅ Export/Import
- ✅ انتخاب چندگانه و عملیات گروهی

### 9. **Type Safety**

#### **src2:**
- ❌ JavaScript - بدون type checking
- ❌ خطاهای runtime ممکن

#### **src:**
- ✅ TypeScript - type safety کامل
- ✅ Interfaces برای همه entities
- ✅ Type checking در compile time
- ✅ IntelliSense بهتر

### 10. **سازماندهی API Services**

#### **src2:**
```
src2/src2/features/designs/api/
├── designsApi.js
├── designDetailApi.js
└── filtersApi.js
```
- ✅ API hooks در همان feature folder

#### **src:**
```
src/services/api/
├── designs.ts
├── catalog-meta.ts
└── ...
```
- ✅ جداسازی API services در پوشه services
- ✅ استفاده مجدد از API functions در multiple features
- ✅ سازماندهی بهتر برای مقیاس‌پذیری

---

## 📈 خلاصه مقایسه

| معیار | src2 | src | برتری |
|-------|------|-----|-------|
| **ساختار** | ساده | پیشرفته و مقیاس‌پذیر | ✅ src |
| **Type Safety** | ❌ | ✅ | ✅ src |
| **تعداد کامپوننت‌ها** | 2 | 8 | ✅ src |
| **تعداد صفحات** | 2 | 10 | ✅ src |
| **قابلیت فیلترینگ** | پایه | پیشرفته | ✅ src |
| **State Management** | ساده | پیشرفته | ✅ src |
| **UI/UX** | خوب | عالی | ✅ src |
| **قابلیت‌های مدیریتی** | محدود | جامع | ✅ src |
| **Mobile Support** | ❌ | ✅ | ✅ src |
| **Bulk Operations** | ❌ | ✅ | ✅ src |
| **Code Organization** | خوب | عالی | ✅ src |

---

## 🎯 توصیه‌ها

### برای استفاده از src (پروژه اصلی):
✅ **مزایا:**
- ساختار مقیاس‌پذیر و حرفه‌ای
- Type safety با TypeScript
- قابلیت‌های مدیریتی کامل
- UI/UX پیشرفته
- پشتیبانی موبایل
- Bulk operations

❌ **نکات:**
- پیچیدگی بیشتر برای پروژه‌های کوچک
- یادگیری اولیه بیشتر

### برای استفاده از src2:
✅ **مزایا:**
- سادگی و سرعت پیاده‌سازی
- مناسب برای پروژه‌های کوچک

❌ **نکات:**
- قابلیت‌های محدود
- عدم type safety
- مقیاس‌پذیری کمتر

---

## 🔄 راه‌حل‌های Migration

اگر می‌خواهید از src2 به src مهاجرت کنید:

1. **مرحله 1**: استفاده از `useCatalog` hook به جای `useDesigns`
2. **مرحله 2**: جایگزینی `FilterBar` با `CatalogFilters`
3. **مرحله 3**: استفاده از `CatalogGrid` و `CatalogTabs`
4. **مرحله 4**: اضافه کردن صفحات مدیریتی
5. **مرحله 5**: اضافه کردن TypeScript types

---

**تاریخ ایجاد:** $(date)
**نسخه:** 1.0
