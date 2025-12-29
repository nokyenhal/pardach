@echo off
echo 🚀 شروع سرور توسعه React...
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
set REACT_APP_API_URL=http://localhost:8000/api
set REACT_APP_VERSION=1.0.0
set HOST=0.0.0.0
set PORT=3000

echo 📋 تنظیمات محیط:
echo    NODE_ENV: %NODE_ENV%
echo    REACT_APP_ENV: %REACT_APP_ENV%
echo    REACT_APP_API_URL: %REACT_APP_API_URL%
echo.

REM اجرای سرور
echo 🌐 شروع سرور...
echo 💡 برای توقف سرور، Ctrl+C را فشار دهید
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 🌍 دسترسی به برنامه:
echo    📍 Local:  http://localhost:%PORT%
echo    📍 Local:  http://127.0.0.1:%PORT%
echo.
echo 🔍 دریافت IP شبکه:
setlocal enabledelayedexpansion
set "SERVER_PORT=%PORT%"
set IP_FOUND=0
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        set /a IP_FOUND+=1
        echo    🌐 Network: http://%%b:!SERVER_PORT!
    )
)
if !IP_FOUND!==0 (
    echo    ⚠️  Network IP یافت نشد
)
endlocal
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

npm start

pause