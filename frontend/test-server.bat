@echo off
echo 🧪 تست سرور React...
echo.

REM بررسی وجود Node.js
node --version
if %errorlevel% neq 0 (
    echo ❌ Node.js نصب نشده است!
    pause
    exit /b 1
)

REM بررسی وجود npm
npm --version
if %errorlevel% neq 0 (
    echo ❌ npm یافت نشد!
    pause
    exit /b 1
)

echo 📦 بررسی وابستگی‌ها...
if not exist "node_modules" (
    echo ❌ node_modules یافت نشد!
    echo 💡 ابتدا npm install را اجرا کنید
    pause
    exit /b 1
)

echo ✅ node_modules موجود است

echo 📋 بررسی فایل‌های مهم...
if not exist "package.json" (
    echo ❌ package.json یافت نشد!
    pause
    exit /b 1
)

if not exist "src\App.js" (
    echo ❌ src\App.js یافت نشد!
    pause
    exit /b 1
)

if not exist "public\index.html" (
    echo ❌ public\index.html یافت نشد!
    pause
    exit /b 1
)

echo ✅ فایل‌های مهم موجود است

echo 📦 بررسی react-scripts...
npm list react-scripts
if %errorlevel% neq 0 (
    echo ❌ react-scripts نصب نشده است!
    echo 💡 ابتدا npm install را اجرا کنید
    pause
    exit /b 1
)

echo ✅ react-scripts موجود است

echo.
echo 🎉 همه چیز آماده است!
echo 💡 حالا می‌توانید start-simple.bat را اجرا کنید
echo.

pause
