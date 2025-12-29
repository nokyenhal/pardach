@echo off
echo 🔄 راه‌اندازی مجدد سرور توسعه...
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

REM بررسی وجود npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm یافت نشد!
    pause
    exit /b 1
)

echo 🛑 بستن سرورهای قبلی...

REM بستن فرآیندهای Node.js روی پورت 3000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%PORT%') do (
    echo    بستن فرآیند %%a...
    taskkill /F /PID %%a >nul 2>&1
)

REM بستن فرآیندهای React
taskkill /F /IM node.exe >nul 2>&1

echo ✅ سرورهای قبلی بسته شدند
echo.

REM بررسی وجود node_modules
if not exist "node_modules" (
    echo 📦 نصب وابستگی‌ها...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ خطا در نصب وابستگی‌ها!
        pause
        exit /b 1
    )
)

REM تنظیم متغیرهای محیطی
set NODE_ENV=development
set REACT_APP_ENV=development
set REACT_APP_API_URL=http://localhost:3001
set REACT_APP_VERSION=1.0.0
set BROWSER=none

echo 📋 تنظیمات محیط:
echo    NODE_ENV: %NODE_ENV%
echo    REACT_APP_ENV: %REACT_APP_ENV%
echo    REACT_APP_API_URL: %REACT_APP_API_URL%
echo    PORT: %PORT%
echo.

REM انتظار کوتاه
timeout /t 2 /nobreak >nul

echo 🚀 شروع سرور جدید...
echo 💡 برای توقف سرور، Ctrl+C را فشار دهید
echo.

REM اجرای سرور در background
start /B npm start

REM انتظار برای راه‌اندازی سرور
echo ⏳ منتظر راه‌اندازی سرور...
timeout /t 5 /nobreak >nul

REM بررسی اینکه سرور راه‌اندازی شده
:check_server
curl -s %BROWSER_URL% >nul 2>&1
if %errorlevel% neq 0 (
    echo    بررسی مجدد...
    timeout /t 2 /nobreak >nul
    goto check_server
)

echo ✅ سرور با موفقیت راه‌اندازی شد!
echo.

REM باز کردن مرورگر
echo 🌐 باز کردن مرورگر...
start %BROWSER_URL%

echo.
echo 🎉 آماده برای توسعه!
echo 📝 تغییرات شما به صورت Real-time نمایش داده می‌شوند
echo 💡 برای توقف سرور، Ctrl+C را فشار دهید
echo.

REM نگه داشتن پنجره باز
pause
