#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 شروع سرور توسعه React...\n');

// بررسی وجود node_modules
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.error('❌ پوشه node_modules یافت نشد!');
  console.log('💡 ابتدا دستور npm install را اجرا کنید');
  process.exit(1);
}

// بررسی وجود package.json
const packageJsonPath = path.join(__dirname, '..', 'package.json');
if (!fs.existsSync(packageJsonPath)) {
  console.error('❌ فایل package.json یافت نشد!');
  process.exit(1);
}

// تنظیم متغیرهای محیطی برای توسعه
process.env.NODE_ENV = 'development';
process.env.REACT_APP_ENV = 'local';
process.env.REACT_APP_API_URL = 'http://localhost:8000/api';
process.env.REACT_APP_VERSION = require(packageJsonPath).version;
process.env.HOST = '0.0.0.0';
process.env.PORT = '3000';

console.log('📋 تنظیمات محیط توسعه:');
console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`   REACT_APP_ENV: ${process.env.REACT_APP_ENV}`);
console.log(`   REACT_APP_API_URL: ${process.env.REACT_APP_API_URL}`);
console.log(`   REACT_APP_VERSION: ${process.env.REACT_APP_VERSION}\n`);

// اجرای react-scripts start
const startProcess = spawn('npm', ['start'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  shell: true
});

startProcess.on('error', (error) => {
  console.error('❌ خطا در اجرای سرور:', error.message);
  process.exit(1);
});

startProcess.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ سرور با کد خطا ${code} بسته شد`);
    process.exit(code);
  }
  console.log('✅ سرور با موفقیت بسته شد');
});

// مدیریت خروج تمیز
process.on('SIGINT', () => {
  console.log('\n🛑 در حال بستن سرور...');
  startProcess.kill('SIGINT');
});

process.on('SIGTERM', () => {
  console.log('\n🛑 در حال بستن سرور...');
  startProcess.kill('SIGTERM');
});
