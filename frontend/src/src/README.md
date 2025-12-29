# سیستم مدیریت سفارشات چاپ و طراحی

این پروژه یک سیستم مدیریت سفارشات چاپ و طراحی است که با React + TypeScript + Vite ساخته شده است.

## ساختار پروژه

```
src/
├── app/                          # تنظیمات اصلی اپلیکیشن
│   ├── router/                   # React Router v6
│   │   ├── routes.tsx           # تعریف مسیرها
│   │   ├── guards.tsx           # Route Guards
│   │   └── index.ts
│   ├── store/                    # Zustand stores
│   │   ├── auth.ts              # Authentication store
│   │   ├── ui.ts                # UI state store
│   │   └── index.ts
│   ├── providers/                # Context Providers
│   │   ├── AuthProvider.tsx
│   │   ├── ThemeProvider.tsx
│   │   └── index.ts
│   └── layout/                   # Layout components
│       ├── MainLayout.tsx
│       ├── AuthLayout.tsx
│       └── MobileLayout.tsx
├── features/                     # Feature-based modules
│   ├── auth/                     # احراز هویت
│   ├── orders/                   # سفارشات
│   ├── customers/                # مشتریان
│   ├── catalog/                  # کاتالوگ طرح‌ها
│   ├── sizes/                    # اندازه‌ها
│   ├── sets/                     # ست‌ها
│   ├── workshop/                 # کارگاه
│   └── dashboard/                # داشبورد
├── shared/                       # کامپوننت‌های مشترک
│   ├── components/
│   │   ├── ui/                   # UI components
│   │   ├── layout/               # Layout components
│   │   └── common/               # Common components
│   ├── hooks/                    # Shared hooks
│   ├── utils/                    # Utility functions
│   ├── types/                    # Shared types
│   └── constants/                # Constants
├── services/                     # سرویس‌ها
│   ├── api/                      # API services
│   ├── storage/                  # Storage services
│   └── auth/                     # Authentication services
├── styles/                       # استایل‌ها
│   ├── globals.css
│   ├── theme.ts
│   └── components/
├── App.tsx                       # App component
├── main.tsx                      # Entry point
└── vite.config.ts                # Vite config
```

## ویژگی‌های کلیدی

### 🎨 UI/UX
- **Material-UI**: استفاده از Material-UI برای طراحی مدرن و responsive
- **RTL Support**: پشتیبانی کامل از راست به چپ
- **Dark/Light Theme**: تم‌های روشن و تاریک
- **Mobile Responsive**: طراحی responsive برای موبایل

### 🔧 تکنولوژی‌ها
- **React 18**: آخرین نسخه React
- **TypeScript**: پشتیبانی کامل از TypeScript
- **Vite**: ابزار build سریع و مدرن
- **React Router v6**: مدیریت مسیرها
- **Zustand**: مدیریت state
- **React Query**: مدیریت server state
- **React Hook Form**: مدیریت فرم‌ها
- **Yup**: اعتبارسنجی فرم‌ها

### 🏗️ معماری
- **Feature-based Architecture**: سازماندهی کد بر اساس ویژگی‌ها
- **Clean Architecture**: جداسازی concerns
- **Reusable Components**: کامپوننت‌های قابل استفاده مجدد
- **Type Safety**: امنیت نوع داده‌ها

### 📱 صفحات اصلی
- **داشبورد**: آمار و اطلاعات کلی
- **سفارشات**: مدیریت سفارشات
- **کاتالوگ**: مدیریت طرح‌ها
- **اندازه‌ها**: مدیریت اندازه‌های مختلف
- **ست‌ها**: مدیریت مجموعه‌ها
- **کارگاه**: مدیریت وظایف کارگاه
- **مشتریان**: مدیریت مشتریان

## نصب و راه‌اندازی

### پیش‌نیازها
- Node.js 18+
- npm یا yarn

### نصب
```bash
# نصب dependencies
npm install

# اجرای پروژه در حالت development
npm run dev

# build برای production
npm run build

# اجرای tests
npm run test
```

## ساختار Feature ها

هر feature شامل ساختار زیر است:

```
features/feature-name/
├── api/                          # API calls
├── components/                   # Feature components
├── hooks/                        # Feature hooks
├── pages/                        # Feature pages
├── types/                        # Feature types
└── index.ts                      # Exports
```

## کامپوننت‌های مشترک

### UI Components
- `LoadingSpinner`: نمایش loading
- `ErrorBoundary`: مدیریت خطاها

### Layout Components
- `Header`: هدر اصلی
- `Sidebar`: منوی کناری
- `MainLayout`: Layout اصلی
- `AuthLayout`: Layout احراز هویت

## State Management

### Zustand Stores
- `useAuthStore`: مدیریت احراز هویت
- `useUIStore`: مدیریت UI state

### React Query
- مدیریت server state
- Cache management
- Background updates

## API Services

### ساختار API
```typescript
// مثال استفاده از API
import { ordersApi } from '@/services/api';

const { data, loading, error } = useQuery({
  queryKey: ['orders'],
  queryFn: ordersApi.getOrders,
});
```

## استایل‌ها

### Theme
- Material-UI theme customization
- RTL support
- Custom color palette

### CSS
- Global styles
- Component-specific styles
- Utility classes

## تست

```bash
# اجرای تمام تست‌ها
npm run test

# اجرای تست‌ها با coverage
npm run test:coverage

# اجرای E2E tests
npm run test:e2e
```

## Build و Deploy

```bash
# Build برای production
npm run build

# Build با optimization
npm run build:optimized

# Preview build
npm run preview
```

## مشارکت

1. Fork کنید
2. Feature branch ایجاد کنید
3. تغییرات را commit کنید
4. Pull request ارسال کنید

## مجوز

این پروژه تحت مجوز MIT منتشر شده است.