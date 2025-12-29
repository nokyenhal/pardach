# Pardach - سیستم مدیریت سفارشات چاپ و ست‌بندی

## 📋 معرفی پروژه

Pardach یک سیستم جامع مدیریت سفارشات چاپ و ست‌بندی است که امکان مدیریت کامل فرآیند سفارش‌گیری از ابتدا تا تحویل نهایی را فراهم می‌کند.

## 🎯 ویژگی‌های کلیدی

- **مدیریت سفارشات**: ثبت، پیگیری و مدیریت سفارشات چاپ
- **سیستم ست‌بندی**: آپلود و مدیریت فایل‌های ست‌بندی
- **مدیریت کارگاه**: تخصیص و پیگیری کارهای کارگاه
- **سیستم پرداخت**: مدیریت تراکنش‌های پرداخت
- **سیستم تحویل**: رهگیری و مدیریت تحویل سفارشات
- **احراز هویت**: سیستم احراز هویت و مدیریت نقش‌ها
- **API کامل**: RESTful API با مستندات Swagger

## 🏗️ معماری پروژه

### Backend (Django REST Framework)
```
backend/
├── apps/
│   ├── authentication/     # احراز هویت و مدیریت کاربران
│   ├── designs/           # مدیریت طرح‌ها
│   ├── template_app/      # مدیریت قالب‌ها
│   ├── orders/            # مدیریت سفارشات
│   ├── workshop/          # مدیریت کارگاه‌ها
│   ├── notifications/     # سیستم اعلان‌ها
│   └── communication/     # سیستم ارتباطات
├── pardach/               # تنظیمات اصلی پروژه
├── requirements.txt       # وابستگی‌های Python
└── manage.py             # اسکریپت مدیریت Django
```

### Frontend (React)
```
frontend/
├── src/
│   ├── components/        # کامپوننت‌های React
│   ├── pages/            # صفحات اصلی
│   ├── hooks/            # Custom hooks
│   ├── services/         # سرویس‌های API
│   ├── contexts/         # Context providers
│   └── utils/            # ابزارهای کمکی
├── public/               # فایل‌های استاتیک
└── package.json          # وابستگی‌های Node.js
```

## 🚀 نصب و راه‌اندازی

### پیش‌نیازها
- Python 3.11+
- Node.js 18+
- PostgreSQL 13+ (اختیاری)
- Redis (اختیاری)

### نصب Backend

1. **کلون کردن پروژه**
```bash
git clone <repository-url>
cd pardach/backend
```

2. **ایجاد محیط مجازی**
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# یا
venv\Scripts\activate     # Windows
```

3. **نصب وابستگی‌ها**
```bash
pip install -r requirements.txt
```

4. **تنظیم متغیرهای محیطی**
```bash
cp .env.example .env
# ویرایش فایل .env با تنظیمات مناسب
```

5. **اعمال migration ها**
```bash
python manage.py migrate
```

6. **ایجاد کاربر ادمین**
```bash
python manage.py createsuperuser
```

7. **اجرای سرور**
```bash
python manage.py runserver
```

### نصب Frontend

1. **نصب وابستگی‌ها**
```bash
cd frontend
npm install
```

2. **تنظیم متغیرهای محیطی**
```bash
cp .env.example .env
# ویرایش فایل .env با URL های API
```

3. **اجرای سرور توسعه**
```bash
npm start
```

## 📚 مستندات API

### دسترسی به مستندات
- **Swagger UI**: http://localhost:8000/api/docs/
- **ReDoc**: http://localhost:8000/api/redoc/
- **Schema JSON**: http://localhost:8000/api/schema/

### Endpoints اصلی

#### احراز هویت
- `POST /api/auth/login/` - ورود کاربر
- `POST /api/auth/logout/` - خروج کاربر
- `POST /api/auth/register/` - ثبت‌نام کاربر
- `POST /api/auth/token/refresh/` - تازه‌سازی توکن

#### سفارشات
- `GET /api/orders/` - لیست سفارش‌ها
- `POST /api/orders/` - ایجاد سفارش جدید
- `GET /api/orders/{id}/` - جزئیات سفارش
- `PUT /api/orders/{id}/` - ویرایش سفارش
- `POST /api/orders/{id}/assign_to_set_designer/` - اختصاص به ست‌بند
- `POST /api/orders/{id}/update_status/` - تغییر وضعیت

#### طرح‌ها
- `GET /api/designs/` - لیست طرح‌ها
- `POST /api/designs/` - ایجاد طرح جدید
- `GET /api/designs/{id}/` - جزئیات طرح

#### قالب‌ها
- `GET /api/templates/` - لیست قالب‌ها
- `GET /api/templates/{id}/sections/` - بخش‌های قالب

#### ست‌بندی
- `GET /api/orders/set-designs/` - لیست فایل‌های ست‌بندی
- `POST /api/orders/set-designs/` - آپلود فایل ست‌بندی
- `POST /api/orders/set-designs/{id}/approve/` - تأیید فایل

## 🧪 تست‌ها

### اجرای تست‌های Backend
```bash
cd backend
python manage.py test
```

### اجرای تست‌های Frontend
```bash
cd frontend
npm test
```

### تست‌های موجود
- **تست‌های API**: تست کامل endpoints
- **تست‌های مدل**: تست ذخیره و واکشی داده‌ها
- **تست‌های مجوز**: تست دسترسی‌های کاربران
- **تست گردش کار**: تست فرآیند کامل سفارش

## 🔧 تنظیمات

### متغیرهای محیطی Backend
```env
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
REDIS_URL=redis://localhost:6379/0
```

### متغیرهای محیطی Frontend
```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_WS_URL=ws://localhost:8000/ws
```

## 📊 مدل‌های داده

### مدل‌های اصلی
- **Order**: سفارش‌ها
- **OrderSection**: بخش‌های سفارش
- **SetDesign**: فایل‌های ست‌بندی
- **Template**: قالب‌ها
- **Design**: طرح‌ها
- **User**: کاربران
- **Workshop**: کارگاه‌ها

### روابط کلیدی
- هر سفارش متعلق به یک مشتری است
- هر سفارش می‌تواند چندین بخش داشته باشد
- هر بخش می‌تواند یک طرح داشته باشد
- هر سفارش می‌تواند چندین فایل ست‌بندی داشته باشد

## 🔐 امنیت

### احراز هویت
- JWT Token برای API
- Session-based برای Admin Panel
- Password hashing با PBKDF2

### مجوزها
- Role-based access control
- Permission-based restrictions
- API rate limiting

## 🚀 دیپلوی

### Docker
```bash
docker-compose up -d
```

### Manual Deploy
1. تنظیم متغیرهای محیطی production
2. اجرای `collectstatic`
3. تنظیم nginx
4. اجرای با Gunicorn

## 🤝 مشارکت

### راهنمای مشارکت
1. Fork کردن پروژه
2. ایجاد branch جدید
3. Commit تغییرات
4. Push به branch
5. ایجاد Pull Request

### استانداردهای کد
- Python: PEP 8
- JavaScript: ESLint
- Git: Conventional Commits

## 📞 پشتیبانی

- **ایمیل**: support@pardach.com
- **مستندات**: https://docs.pardach.com
- **Issues**: GitHub Issues

## 📄 لایسنس

این پروژه تحت لایسنس MIT منتشر شده است.

## 👥 تیم توسعه

- **Backend Developer**: تیم Django
- **Frontend Developer**: تیم React
- **DevOps**: تیم Infrastructure
- **QA**: تیم تست

---

**نسخه**: 1.0.0  
**آخرین بروزرسانی**: 2024  
**وضعیت**: در حال توسعه
