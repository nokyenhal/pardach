# 🚀 راهنمای توسعه

## ⚡ اجرای سریع

### **روش 1: فایل Batch (توصیه شده)**
```bash
# دابل کلیک روی فایل
quick-restart.bat
```

### **روش 2: Command Line**
```bash
cd frontend
npm run dev:quick
```

### **روش 3: فایل Batch پیشرفته**
```bash
# دابل کلیک روی فایل
restart-dev.bat
```

## 🔄 ویژگی‌های فایل‌های هوشمند

### **quick-restart.bat (ساده‌ترین)**
- ✅ بستن پورت قبلی
- ✅ راه‌اندازی سرور جدید
- ✅ باز کردن مرورگر
- ✅ Real-time changes

### **restart-dev.bat (پیشرفته)**
- ✅ بستن پورت قبلی
- ✅ بررسی راه‌اندازی سرور
- ✅ باز کردن مرورگر
- ✅ Real-time changes
- ✅ مدیریت خطاها

### **scripts/restart-dev.js (JavaScript)**
- ✅ بستن پورت قبلی
- ✅ راه‌اندازی سرور جدید
- ✅ باز کردن مرورگر
- ✅ Real-time changes
- ✅ مدیریت خطاها
- ✅ Cross-platform

## 📋 دستورات موجود

```bash
# توسعه
npm start                    # سرور استاندارد
npm run dev                  # سرور بهینه
npm run dev:quick           # راه‌اندازی سریع
npm run dev:smart           # راه‌اندازی هوشمند

# فایل‌های Batch
quick-restart.bat           # راه‌اندازی سریع
restart-dev.bat             # راه‌اندازی پیشرفته

# تولید
npm run prod                # Build + سرور تولید
npm run serve               # سرور تولید
```

## 🎯 نحوه استفاده

### **مرحله 1: اجرای سرور**
```bash
# روش 1: فایل Batch
quick-restart.bat

# روش 2: Command Line
npm run dev:quick
```

### **مرحله 2: ویرایش کد**
1. فایل‌های `src/` را ویرایش کنید
2. تغییرات را ذخیره کنید (Ctrl+S)
3. مرورگر خودکار refresh می‌شود

### **مرحله 3: تست تغییرات**
- تغییرات به صورت Real-time نمایش داده می‌شوند
- خطاها در مرورگر نمایش داده می‌شوند
- Console logs در Developer Tools نمایش داده می‌شوند

## 🔧 حل مشکلات

### **خطای "Port already in use"**
```bash
# فایل‌های هوشمند خودکار این مشکل را حل می‌کنند
quick-restart.bat
```

### **خطای "Module not found"**
```bash
npm run install:clean
```

### **خطای "Permission denied"**
```bash
# در Windows
quick-restart.bat

# در Command Line
npm run dev:quick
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

### **تغییر پورت**
فایل: `quick-restart.bat`
```batch
set PORT=3001  # تغییر پورت
```

### **تغییر مرورگر**
فایل: `quick-restart.bat`
```batch
set BROWSER_URL=http://localhost:%PORT%
```

## 🚀 آماده برای تولید

```bash
# Build نهایی
npm run build:optimized

# تست سرور تولید
npm run serve

# بررسی در مرورگر
http://localhost:3000
```

## 💡 نکات مهم

1. **فقط یک بار اجرا کنید:** بعد از هر تغییر، مرورگر خودکار refresh می‌شود
2. **Hot Reload فعال است:** تغییرات بدون نیاز به refresh دستی نمایش داده می‌شوند
3. **خطاها نمایش داده می‌شوند:** خطاها در مرورگر و console نمایش داده می‌شوند
4. **State حفظ می‌شود:** در صورت امکان، state حفظ می‌شود

## 📞 پشتیبانی

برای سوالات و پشتیبانی:
- 📧 Email: support@example.com
- 💬 Discord: [Join Server]
- 📱 Telegram: [Join Channel]
