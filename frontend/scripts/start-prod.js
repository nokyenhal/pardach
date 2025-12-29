#!/usr/bin/env node

const express = require('express');
const path = require('path');
const fs = require('fs');
const compression = require('compression');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

console.log('🚀 شروع سرور تولید React...\n');

// بررسی وجود پوشه build
const buildPath = path.join(__dirname, '..', 'build');
if (!fs.existsSync(buildPath)) {
  console.error('❌ پوشه build یافت نشد!');
  console.log('💡 ابتدا دستور npm run build را اجرا کنید');
  process.exit(1);
}

// تنظیمات امنیتی
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"]
    }
  }
}));

// فشرده‌سازی
app.use(compression());

// سرو کردن فایل‌های استاتیک
app.use(express.static(buildPath, {
  maxAge: '1y',
  etag: true,
  lastModified: true
}));

// API Routes (برای آینده)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: process.env.REACT_APP_VERSION || '1.0.0',
    environment: 'production'
  });
});

// Catch-all handler: send back React's index.html file
app.get('*', (req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

// شروع سرور
app.listen(PORT, () => {
  console.log('✅ سرور تولید با موفقیت شروع شد');
  console.log(`🌐 آدرس: http://localhost:${PORT}`);
  console.log(`📁 پوشه build: ${buildPath}`);
  console.log(`🔒 امنیت: فعال`);
  console.log(`🗜️ فشرده‌سازی: فعال`);
  console.log(`⏰ Cache: 1 سال\n`);
});

// مدیریت خطاها
process.on('uncaughtException', (error) => {
  console.error('❌ خطای غیرمنتظره:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise رد شده:', reason);
  process.exit(1);
});

// مدیریت خروج تمیز
process.on('SIGINT', () => {
  console.log('\n🛑 در حال بستن سرور...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 در حال بستن سرور...');
  process.exit(0);
});
