#!/usr/bin/env node

const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🔄 راه‌اندازی مجدد سرور توسعه...\n');

const PORT = 3000;
const BROWSER_URL = `http://localhost:${PORT}`;

// بستن فرآیندهای قبلی
function killPreviousProcesses() {
  return new Promise((resolve) => {
    console.log('🛑 بستن سرورهای قبلی...');
    
    // بستن فرآیندهای Node.js روی پورت 3000
    exec(`netstat -aon | findstr :${PORT}`, (error, stdout) => {
      if (stdout) {
        const lines = stdout.split('\n');
        lines.forEach(line => {
          const parts = line.trim().split(/\s+/);
          if (parts.length > 4) {
            const pid = parts[4];
            if (pid && pid !== '0') {
              console.log(`   بستن فرآیند ${pid}...`);
              exec(`taskkill /F /PID ${pid}`, () => {});
            }
          }
        });
      }
      
      // بستن فرآیندهای React
      exec('taskkill /F /IM node.exe', () => {
        console.log('✅ سرورهای قبلی بسته شدند\n');
        resolve();
      });
    });
  });
}

// راه‌اندازی سرور جدید
function startNewServer() {
  return new Promise((resolve, reject) => {
    console.log('🚀 شروع سرور جدید...');
    
    // تنظیم متغیرهای محیطی
    process.env.NODE_ENV = 'development';
    process.env.REACT_APP_ENV = 'development';
    process.env.REACT_APP_API_URL = 'http://localhost:3001';
    process.env.REACT_APP_VERSION = '1.0.0';
    process.env.BROWSER = 'none';
    
    console.log('📋 تنظیمات محیط:');
    console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
    console.log(`   REACT_APP_ENV: ${process.env.REACT_APP_ENV}`);
    console.log(`   PORT: ${PORT}\n`);
    
    // اجرای سرور
    const serverProcess = spawn('npm', ['start'], {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit',
      shell: true
    });
    
    // انتظار برای راه‌اندازی سرور
    setTimeout(() => {
      console.log('✅ سرور با موفقیت راه‌اندازی شد!');
      resolve(serverProcess);
    }, 5000);
    
    serverProcess.on('error', (error) => {
      console.error('❌ خطا در اجرای سرور:', error.message);
      reject(error);
    });
  });
}

// باز کردن مرورگر
function openBrowser() {
  console.log('🌐 باز کردن مرورگر...');
  exec(`start ${BROWSER_URL}`, () => {
    console.log('\n🎉 آماده برای توسعه!');
    console.log('📝 تغییرات شما به صورت Real-time نمایش داده می‌شوند');
    console.log('💡 برای توقف سرور، Ctrl+C را فشار دهید\n');
  });
}

// اجرای اصلی
async function main() {
  try {
    await killPreviousProcesses();
    await new Promise(resolve => setTimeout(resolve, 2000));
    await startNewServer();
    await new Promise(resolve => setTimeout(resolve, 3000));
    openBrowser();
  } catch (error) {
    console.error('❌ خطا:', error.message);
    process.exit(1);
  }
}

// مدیریت خروج تمیز
process.on('SIGINT', () => {
  console.log('\n🛑 در حال بستن سرور...');
  process.exit(0);
});

main();
