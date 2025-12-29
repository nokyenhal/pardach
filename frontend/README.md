# سیستم مدیریت سفارشات - Frontend

یک اپلیکیشن React مدرن برای مدیریت سفارشات با قابلیت‌های آفلاین و کنترل دسترسی مبتنی بر نقش.

## 🚀 ویژگی‌ها

- ⚛️ **React 18** با Hooks و Context API
- 🎨 **Bootstrap 5** برای UI مدرن
- 🔐 **کنترل دسترسی مبتنی بر نقش** (RBAC)
- 💾 **IndexedDB** برای ذخیره‌سازی آفلاین
- 📱 **PWA** با Service Worker
- 🌐 **RTL Support** برای زبان فارسی
- 📊 **جدول‌های پیشرفته** با React Table
- 📁 **آپلود فایل** با React Dropzone
- 📅 **تقویم شمسی** با Day.js
- 🎯 **TypeScript Ready**

## 📋 پیش‌نیازها

- Node.js 18+ 
- npm 9+
- Git

## 🛠️ نصب و راه‌اندازی

### 1. کلون کردن پروژه
```bash
git clone <repository-url>
cd frontend
```

### 2. نصب وابستگی‌ها
```bash
# نصب عادی
npm install

# یا نصب تمیز (در صورت مشکل)
npm run install:clean
```

### 3. اجرای پروژه

#### توسعه (Development)
```bash
# روش 1: سرور توسعه استاندارد
npm start

# روش 2: سرور توسعه بهینه
npm run start:dev
# یا
npm run dev
```

#### تولید (Production)
```bash
# Build و اجرای سرور تولید
npm run prod

# یا فقط build
npm run build:optimized

# سپس اجرای سرور
npm run serve
```

## 📜 دستورات موجود

### توسعه
- `npm start` - سرور توسعه استاندارد
- `npm run start:dev` - سرور توسعه بهینه
- `npm run dev` - مخفف start:dev

### تولید
- `npm run build` - Build استاندارد
- `npm run build:optimized` - Build بهینه
- `npm run start:prod` - سرور تولید
- `npm run prod` - Build + سرور تولید
- `npm run serve` - مخفف start:prod

### تست
- `npm test` - اجرای تست‌ها
- `npm run test:coverage` - تست با گزارش coverage
- `npm run test:ci` - تست برای CI/CD

### کیفیت کد
- `npm run lint` - بررسی ESLint
- `npm run lint:fix` - اصلاح خودکار ESLint
- `npm run format` - فرمت کردن کد با Prettier
- `npm run format:check` - بررسی فرمت کد
- `npm run check` - بررسی کامل (lint + format + test)

### نگهداری
- `npm run clean` - پاک کردن cache
- `npm run clean:all` - پاک کردن کامل
- `npm run install:clean` - نصب تمیز

### تحلیل
- `npm run build:analyze` - تحلیل bundle size

## 🏗️ ساختار پروژه

```
src/
├── components/          # کامپوننت‌های React
│   ├── common/         # کامپوننت‌های مشترک
│   ├── layout/         # کامپوننت‌های layout
│   ├── forms/          # فرم‌ها
│   ├── tables/         # جدول‌ها
│   └── admin/          # پنل مدیریت
├── contexts/           # React Contexts
├── hooks/              # Custom Hooks
├── services/           # سرویس‌ها (API, Database)
├── utils/              # توابع کمکی
├── config/             # تنظیمات
├── styles/             # استایل‌ها
└── App.js              # کامپوننت اصلی
```

## 🔐 سیستم کنترل دسترسی

### نقش‌ها
- **Admin**: دسترسی کامل
- **Manager**: مدیریت سفارشات و مشتریان
- **Operator**: ثبت و ویرایش سفارشات
- **Viewer**: فقط مشاهده

### مجوزها
- `orders.*` - مدیریت سفارشات
- `customers.*` - مدیریت مشتریان
- `catalog.*` - مدیریت کاتالوگ
- `sizes.*` - مدیریت اندازه‌ها
- `sets.*` - مدیریت ست‌ها
- `admin.*` - پنل مدیریت

## 🌐 متغیرهای محیطی

### Development
```bash
NODE_ENV=development
REACT_APP_ENV=development
REACT_APP_API_URL=http://localhost:3001
```

### Production
```bash
NODE_ENV=production
REACT_APP_ENV=production
REACT_APP_API_URL=https://api.yourdomain.com
```

## 🐳 Docker

### اجرا با Docker
```bash
# Build و اجرا
docker-compose up --build

# فقط اجرا
docker-compose up

# اجرای development
docker-compose --profile dev up
```

## 📊 Performance

- **Bundle Size**: < 2MB
- **First Load**: < 3s
- **Lighthouse Score**: 90+
- **PWA Score**: 100

## 🧪 تست

```bash
# اجرای همه تست‌ها
npm test

# تست با coverage
npm run test:coverage

# تست برای CI
npm run test:ci
```

## 📝 توسعه

### اضافه کردن کامپوننت جدید
```bash
# ایجاد کامپوننت
mkdir src/components/NewComponent
touch src/components/NewComponent/NewComponent.js
touch src/components/NewComponent/NewComponent.css
```

### اضافه کردن Context جدید
```bash
# ایجاد Context
touch src/contexts/NewContext.js
```

### اضافه کردن Hook جدید
```bash
# ایجاد Hook
touch src/hooks/useNewHook.js
```

## 🚀 Deployment

### Vercel
```bash
npm run build:optimized
vercel --prod
```

### Netlify
```bash
npm run build:optimized
netlify deploy --prod --dir=build
```

### Docker
```bash
docker build -t order-management-frontend .
docker run -p 3000:80 order-management-frontend
```

## 🤝 مشارکت

1. Fork کنید
2. Branch جدید بسازید (`git checkout -b feature/amazing-feature`)
3. Commit کنید (`git commit -m 'Add amazing feature'`)
4. Push کنید (`git push origin feature/amazing-feature`)
5. Pull Request بسازید

## 📄 مجوز

این پروژه تحت مجوز MIT منتشر شده است.

## 📞 پشتیبانی

برای سوالات و پشتیبانی:
- 📧 Email: support@example.com
- 💬 Discord: [Join Server]
- 📱 Telegram: [Join Channel]
