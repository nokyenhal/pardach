@echo off
echo 🚀 شروع سرور تولید React...
echo.

REM بررسی وجود Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js نصب نشده است!
    echo 💡 لطفاً Node.js را از https://nodejs.org دانلود و نصب کنید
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

REM بررسی وجود پوشه build
if not exist "build" (
    echo 🔨 Build کردن پروژه...
    npm run build:optimized
    if %errorlevel% neq 0 (
        echo ❌ خطا در build کردن پروژه!
        pause
        exit /b 1
    )
)

REM تنظیم متغیرهای محیطی
set NODE_ENV=production
set REACT_APP_ENV=production
set PORT=3000

echo 📋 تنظیمات محیط:
echo    NODE_ENV: %NODE_ENV%
echo    REACT_APP_ENV: %REACT_APP_ENV%
echo    PORT: %PORT%
echo.

REM اجرای سرور تولید
echo 🌐 شروع سرور تولید...
echo 💡 برای توقف سرور، Ctrl+C را فشار دهید
echo.

npm run start:prod

pause
