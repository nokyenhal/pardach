#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🔨 شروع build بهینه React...\n');

// تنظیم متغیرهای محیطی برای تولید
process.env.NODE_ENV = 'production';
process.env.REACT_APP_ENV = 'production';
process.env.GENERATE_SOURCEMAP = 'false';
process.env.INLINE_RUNTIME_CHUNK = 'false';

console.log('📋 تنظیمات build:');
console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`   REACT_APP_ENV: ${process.env.REACT_APP_ENV}`);
console.log(`   GENERATE_SOURCEMAP: ${process.env.GENERATE_SOURCEMAP}`);
console.log(`   INLINE_RUNTIME_CHUNK: ${process.env.INLINE_RUNTIME_CHUNK}\n`);

// حذف پوشه build قبلی
const buildPath = path.join(__dirname, '..', 'build');
if (fs.existsSync(buildPath)) {
  console.log('🗑️ حذف پوشه build قبلی...');
  fs.rmSync(buildPath, { recursive: true, force: true });
}

// اجرای build
const buildProcess = spawn('npm', ['run', 'build'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  shell: true
});

buildProcess.on('error', (error) => {
  console.error('❌ خطا در build:', error.message);
  process.exit(1);
});

buildProcess.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ Build با کد خطا ${code} تمام شد`);
    process.exit(code);
  }
  
  console.log('\n✅ Build با موفقیت تمام شد!');
  
  // بررسی فایل‌های تولید شده
  if (fs.existsSync(buildPath)) {
    const files = fs.readdirSync(buildPath);
    console.log(`📁 فایل‌های تولید شده: ${files.length}`);
    
    // محاسبه حجم پوشه
    const getFolderSize = (dirPath) => {
      let totalSize = 0;
      const files = fs.readdirSync(dirPath);
      
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stats = fs.statSync(filePath);
        
        if (stats.isDirectory()) {
          totalSize += getFolderSize(filePath);
        } else {
          totalSize += stats.size;
        }
      }
      
      return totalSize;
    };
    
    const folderSize = getFolderSize(buildPath);
    const sizeInMB = (folderSize / (1024 * 1024)).toFixed(2);
    
    console.log(`📊 حجم پوشه build: ${sizeInMB} MB`);
    console.log(`🌐 آماده برای deployment!`);
  }
});

// مدیریت خروج تمیز
process.on('SIGINT', () => {
  console.log('\n🛑 در حال لغو build...');
  buildProcess.kill('SIGINT');
});
