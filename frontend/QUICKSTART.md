# 🚀 راهنمای شروع سریع

## ⚡ اجرای فوری (5 دقیقه)

### 1. نصب وابستگی‌ها
```bash
cd frontend
npm install
```

### 2. اجرای پروژه
```bash
# روش 1: سرور توسعه
npm start

# روش 2: سرور بهینه
npm run dev
```

### 3. باز کردن مرورگر
```
http://localhost:3000
```

## 🎯 تست سریع

### تغییر نقش کاربر
1. در header، dropdown "تغییر نقش" را پیدا کنید
2. نقش‌های مختلف را انتخاب کنید:
   - **مدیر سیستم**: دسترسی کامل
   - **مدیر**: مدیریت سفارشات
   - **اپراتور**: ثبت سفارشات
   - **مشاهده‌گر**: فقط مشاهده

### تست کنترل دسترسی
- تب‌های مختلف را کلیک کنید
- دکمه‌های مختلف را تست کنید
- ببینید که برخی دکمه‌ها بر اساس نقش مخفی می‌شوند

## 🔧 دستورات مفید

```bash
# اجرای سریع
npm run dev          # سرور توسعه
npm run prod         # سرور تولید

# پاک کردن و نصب مجدد
npm run install:clean

# بررسی کیفیت کد
npm run check

# Build بهینه
npm run build:optimized
```

## 📱 تست PWA

1. Build کنید: `npm run build:optimized`
2. سرور تولید اجرا کنید: `npm run serve`
3. در Chrome: DevTools > Application > Service Workers
4. "Install App" را تست کنید

## 🐛 حل مشکلات رایج

### خطای "Module not found"
```bash
npm run install:clean
```

### خطای "Port already in use"
```bash
# پورت 3000 را تغییر دهید
PORT=3001 npm start
```

### خطای "Permission denied"
```bash
# در Windows
npm run start:dev

# در Linux/Mac
sudo npm run start:dev
```

## 📊 بررسی عملکرد

```bash
# تحلیل bundle size
npm run build:analyze

# تست coverage
npm run test:coverage

# بررسی linting
npm run lint
```

## 🎨 سفارشی‌سازی

### تغییر رنگ‌ها
فایل: `src/styles/theme.js`

### اضافه کردن نقش جدید
فایل: `src/config/roles.js`

### تغییر layout
فایل: `src/components/layout/`

## 🚀 آماده برای تولید

```bash
# Build نهایی
npm run build:optimized

# تست سرور تولید
npm run serve

# بررسی در مرورگر
http://localhost:3000
```

## 📞 کمک

- 📖 [مستندات کامل](README.md)
- 🐛 [گزارش باگ](issues)
- 💬 [سوالات](discussions)
