@echo off
echo 🧹 نصب تمیز وابستگی‌ها...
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

echo 🗑️ حذف فایل‌های قدیمی...

REM حذف node_modules
if exist "node_modules" (
    echo    حذف node_modules...
    rmdir /s /q "node_modules"
)

REM حذف package-lock.json
if exist "package-lock.json" (
    echo    حذف package-lock.json...
    del "package-lock.json"
)

REM حذف build
if exist "build" (
    echo    حذف build...
    rmdir /s /q "build"
)

REM حذف cache
if exist "node_modules\.cache" (
    echo    حذف cache...
    rmdir /s /q "node_modules\.cache"
)

echo.
echo 📦 نصب وابستگی‌ها...
npm install

if %errorlevel% neq 0 (
    echo ❌ خطا در نصب وابستگی‌ها!
    pause
    exit /b 1
)

echo.
echo ✅ نصب با موفقیت تمام شد!
echo 💡 حالا می‌توانید با دستور start-dev.bat سرور را اجرا کنید
echo.

pause
