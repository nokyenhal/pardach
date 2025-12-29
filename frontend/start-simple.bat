@echo off
echo 🚀 شروع ساده سرور React...
echo.

REM بررسی وجود Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js نصب نشده است!
    pause
    exit /b 1
)

REM بررسی وجود npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm یافت نشد!
    pause
    exit /b 1
)

echo 📦 بررسی وابستگی‌ها...
if not exist "node_modules" (
    echo    نصب وابستگی‌ها...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ خطا در نصب وابستگی‌ها!
        pause
        exit /b 1
    )
)

echo ✅ وابستگی‌ها آماده است
echo.

REM تنظیم متغیرهای محیطی
set NODE_ENV=development
set REACT_APP_ENV=development
set REACT_APP_API_URL=http://localhost:8000/api
set REACT_APP_VERSION=1.0.0

echo 📋 تنظیمات محیط:
echo    NODE_ENV: %NODE_ENV%
echo    REACT_APP_ENV: %REACT_APP_ENV%
echo    REACT_APP_API_URL: %REACT_APP_API_URL%
echo.

echo 🚀 شروع سرور React...
echo 💡 برای توقف سرور، Ctrl+C را فشار دهید
echo 🌐 بعد از راه‌اندازی، به http://localhost:3000 بروید
echo.

REM اجرای سرور
npm start

pause
