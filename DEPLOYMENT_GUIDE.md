# راهنمای استقرار پروژه

## پیش‌نیازها

### سیستم‌های مورد نیاز
- Docker و Docker Compose
- Git
- دسترسی به سرور لینوکس

### متغیرهای محیطی
```bash
# Database
DB_NAME=pardach_db
DB_USER=pardach_user
DB_PASSWORD=your-secure-password
DB_HOST=localhost
DB_PORT=5432

# Redis
REDIS_URL=redis://localhost:6379/0

# Security
SECRET_KEY=your-very-secure-secret-key
FILE_SECRET_KEY=your-file-security-key

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@yourdomain.com

# Payment Gateways
ZARINPAL_MERCHANT_ID=your-merchant-id
ZARINPAL_SANDBOX=False

# SMS
SMS_API_KEY=your-sms-api-key
SMS_SENDER=Pardach

# Monitoring
SENTRY_DSN=your-sentry-dsn

# Allowed Hosts
ALLOWED_HOSTS=localhost,127.0.0.1,yourdomain.com
```

## مراحل استقرار

### 1. کلون کردن پروژه
```bash
git clone <repository-url>
cd pardach-project
```

### 2. تنظیم متغیرهای محیطی
```bash
# کپی کردن فایل نمونه
cp backend/.env.example backend/.env

# ویرایش متغیرهای محیطی
nano backend/.env
```

### 3. استقرار با Docker Compose
```bash
# استقرار در محیط تولید
cd backend
docker-compose -f docker-compose.prod.yml up -d

# بررسی وضعیت سرویس‌ها
docker-compose -f docker-compose.prod.yml ps
```

### 4. اجرای مایگریشن‌ها
```bash
# اجرای مایگریشن‌ها
docker-compose -f docker-compose.prod.yml exec backend python manage.py migrate

# ایجاد کاربر ادمین
docker-compose -f docker-compose.prod.yml exec backend python manage.py createsuperuser

# جمع‌آوری فایل‌های استاتیک
docker-compose -f docker-compose.prod.yml exec backend python manage.py collectstatic --noinput
```

### 5. تنظیم نقش‌های پیش‌فرض
```bash
# ایجاد نقش‌های پیش‌فرض
docker-compose -f docker-compose.prod.yml exec backend python manage.py shell -c "
from apps.authentication.models import create_default_roles
create_default_roles()
"
```

## پیکربندی Nginx

### 1. تنظیم SSL Certificate
```bash
# نصب Certbot
sudo apt install certbot python3-certbot-nginx

# دریافت گواهی SSL
sudo certbot --nginx -d yourdomain.com
```

### 2. تنظیم فایل Nginx
```bash
# کپی کردن فایل پیکربندی
sudo cp nginx.conf /etc/nginx/sites-available/pardach
sudo ln -s /etc/nginx/sites-available/pardach /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## مانیتورینگ و نگهداری

### 1. بررسی سلامت سیستم
```bash
# بررسی سلامت API
curl http://localhost/api/health/

# بررسی لاگ‌ها
docker-compose -f docker-compose.prod.yml logs -f backend
```

### 2. پشتیبان‌گیری
```bash
# پشتیبان‌گیری از پایگاه داده
docker-compose -f docker-compose.prod.yml exec db pg_dump -U pardach_user pardach_db > backup_$(date +%Y%m%d_%H%M%S).sql

# پشتیبان‌گیری از فایل‌های رسانه
tar -czf media_backup_$(date +%Y%m%d_%H%M%S).tar.gz media/
```

### 3. به‌روزرسانی
```bash
# دریافت تغییرات جدید
git pull origin main

# بازسازی کانتینرها
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# اجرای مایگریشن‌های جدید
docker-compose -f docker-compose.prod.yml exec backend python manage.py migrate
```

## عیب‌یابی

### مشکلات رایج

#### 1. خطای اتصال به پایگاه داده
```bash
# بررسی وضعیت پایگاه داده
docker-compose -f docker-compose.prod.yml exec db psql -U pardach_user -d pardach_db -c "SELECT 1;"
```

#### 2. خطای Redis
```bash
# بررسی وضعیت Redis
docker-compose -f docker-compose.prod.yml exec redis redis-cli ping
```

#### 3. خطای فایل‌های استاتیک
```bash
# جمع‌آوری مجدد فایل‌های استاتیک
docker-compose -f docker-compose.prod.yml exec backend python manage.py collectstatic --noinput --clear
```

### لاگ‌ها
```bash
# لاگ‌های Django
docker-compose -f docker-compose.prod.yml logs backend

# لاگ‌های Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# لاگ‌های سیستم
sudo journalctl -u nginx -f
```

## امنیت

### 1. تنظیمات امنیتی
- استفاده از HTTPS
- تنظیم Firewall
- محدودیت دسترسی SSH
- به‌روزرسانی منظم سیستم

### 2. پشتیبان‌گیری امن
- رمزگذاری فایل‌های پشتیبان
- ذخیره‌سازی در مکان‌های مختلف
- تست بازیابی منظم

### 3. مانیتورینگ امنیتی
- نظارت بر لاگ‌های دسترسی
- هشدارهای امنیتی
- بررسی منظم آسیب‌پذیری‌ها

## عملکرد

### 1. بهینه‌سازی پایگاه داده
```sql
-- ایجاد ایندکس‌های مورد نیاز
CREATE INDEX CONCURRENTLY idx_orders_status ON orders_order(status);
CREATE INDEX CONCURRENTLY idx_orders_customer ON orders_order(customer_id);
CREATE INDEX CONCURRENTLY idx_orders_created ON orders_order(created_at);
```

### 2. بهینه‌سازی کش
```python
# تنظیمات کش در settings.py
CACHES = {
    'default': {
        'BACKEND': 'django_redis.cache.RedisCache',
        'LOCATION': 'redis://127.0.0.1:6379/1',
        'OPTIONS': {
            'CLIENT_CLASS': 'django_redis.client.DefaultClient',
            'CONNECTION_POOL_KWARGS': {
                'max_connections': 50,
                'retry_on_timeout': True,
            }
        }
    }
}
```

### 3. بهینه‌سازی فایل‌ها
- استفاده از CDN برای فایل‌های استاتیک
- فشرده‌سازی تصاویر
- کش کردن فایل‌های رسانه

## پشتیبانی

### تماس با تیم پشتیبانی
- ایمیل: support@pardach.com
- تلفن: +98-21-1234-5678
- تلگرام: @pardach_support

### مستندات
- API Documentation: `/api/docs/`
- User Manual: `/docs/user-manual/`
- Admin Guide: `/docs/admin-guide/`
