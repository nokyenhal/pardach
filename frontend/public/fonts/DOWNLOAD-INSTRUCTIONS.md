# دستورالعمل دانلود فونت‌های Vazir

برای بارگذاری فونت‌های Vazir از داخل پروژه، یکی از روش‌های زیر را انتخاب کنید:

## روش 1: استفاده از اسکریپت (توصیه می‌شود)

### Windows (PowerShell):
```powershell
cd frontend\public\fonts
powershell -ExecutionPolicy Bypass -File download-fonts.ps1
```

### Windows (Batch):
```cmd
cd frontend\public\fonts
download-fonts.bat
```

### Node.js:
```bash
cd frontend
npm run download-fonts
```

### Linux/Mac:
```bash
cd frontend/public/fonts
chmod +x download-fonts.sh
./download-fonts.sh
```

## روش 2: دانلود دستی

فایل‌های زیر را از یکی از منابع زیر دانلود کرده و در پوشه `frontend/public/fonts` قرار دهید:

### فایل‌های مورد نیاز:
- `Vazir-Thin.woff2` (font-weight: 300)
- `Vazir-Light.woff2` (font-weight: 300)
- `Vazir-Regular.woff2` (font-weight: 400)
- `Vazir-Medium.woff2` (font-weight: 500)
- `Vazir-Bold.woff2` (font-weight: 600)
- `Vazir-Black.woff2` (font-weight: 700)

### منابع دانلود:

**1. GitHub رسمی:**
- https://github.com/rastikerdar/vazir-font/releases
- فایل‌های `.woff2` را از بخش Releases دانلود کنید

**2. CDN مستقیم (برای دانلود دستی):**
- Thin: https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/Vazir-Thin.woff2
- Light: https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/Vazir-Light.woff2
- Regular: https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/Vazir-Regular.woff2
- Medium: https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/Vazir-Medium.woff2
- Bold: https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/Vazir-Bold.woff2
- Black: https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/Vazir-Black.woff2

**3. سایت رسمی:**
- https://rastikerdar.github.io/vazir-font/

## روش 3: استفاده از npm (اختیاری)

اگر می‌خواهید فونت‌ها را به عنوان پکیج npm نصب کنید:

```bash
npm install vazir-font
```

سپس فایل‌های فونت را از `node_modules/vazir-font/dist/` کپی کنید:

```bash
copy node_modules\vazir-font\dist\Vazir-*.woff2 public\fonts\
```

## پس از دانلود

پس از قرار دادن فایل‌های فونت در پوشه `frontend/public/fonts`:
1. فایل CSS به صورت خودکار فونت‌ها را بارگذاری می‌کند
2. فایل `index.html` به جای Google Fonts از فایل محلی استفاده می‌کند
3. فونت در تمام پروژه به صورت خودکار استفاده می‌شود

## تأیید نصب

برای تأیید اینکه فونت‌ها به درستی نصب شده‌اند:
1. مرورگر را باز کنید
2. Developer Tools را باز کنید (F12)
3. در تب Network، صفحه را Refresh کنید
4. بررسی کنید که فایل‌های `.woff2` با موفقیت بارگذاری شده‌اند



