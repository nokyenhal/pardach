@echo off
echo 🚀 راه‌اندازی سریع سرور توسعه...
echo.

REM تنظیم متغیرها
set PORT=3000
set BROWSER_URL=http://localhost:%PORT%

REM بررسی وجود Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js نصب نشده است!
    pause
    exit /b 1
)

echo 🛑 بستن سرورهای قبلی...

REM بستن فرآیندهای Node.js روی پورت 3000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%PORT%') do (
    taskkill /F /PID %%a >nul 2>&1
)

REM بستن فرآیندهای React
taskkill /F /IM node.exe >nul 2>&1

echo ✅ سرورهای قبلی بسته شدند
echo.

REM تنظیم متغیرهای محیطی
set NODE_ENV=development
set REACT_APP_ENV=development
set REACT_APP_API_URL=http://localhost:3001
set REACT_APP_VERSION=1.0.0
set BROWSER=none

echo 📋 تنظیمات محیط:
echo    NODE_ENV: %NODE_ENV%
echo    REACT_APP_ENV: %REACT_APP_ENV%
echo    PORT: %PORT%
echo.

REM انتظار کوتاه
timeout /t 1 /nobreak >nul

echo 🚀 شروع سرور جدید...
echo 💡 برای توقف سرور، Ctrl+C را فشار دهید
echo.

REM اجرای سرور
npm start

REM باز کردن مرورگر بعد از شروع سرور
echo 🌐 باز کردن مرورگر...
start %BROWSER_URL%

echo.
echo 🎉 آماده برای توسعه!
echo 📝 تغییرات شما به صورت Real-time نمایش داده می‌شوند
echo.

pause
