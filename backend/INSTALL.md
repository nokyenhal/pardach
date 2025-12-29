# راهنمای نصب و راه‌اندازی Pardach

## 📋 پیش‌نیازها

### سیستم‌عامل
- Windows 10/11
- macOS 10.15+
- Ubuntu 20.04+ / CentOS 8+

### نرم‌افزارهای مورد نیاز
- **Python**: 3.11 یا بالاتر
- **Node.js**: 18 یا بالاتر
- **Git**: برای کلون کردن پروژه
- **PostgreSQL**: 13+ (اختیاری، SQLite پیش‌فرض)
- **Redis**: 6+ (اختیاری)

## 🚀 نصب سریع

### 1. کلون کردن پروژه
```bash
git clone https://github.com/your-org/pardach.git
cd pardach
```

### 2. نصب Backend
```bash
cd backend

# ایجاد محیط مجازی
python -m venv venv

# فعال‌سازی محیط مجازی
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# نصب وابستگی‌ها
pip install -r requirements.txt

# تنظیم متغیرهای محیطی
cp .env.example .env
# ویرایش فایل .env

# اعمال migration ها
python manage.py migrate

# ایجاد کاربر ادمین
python manage.py createsuperuser

# اجرای سرور
python manage.py runserver
```

### 3. نصب Frontend
```bash
cd frontend

# نصب وابستگی‌ها
npm install

# تنظیم متغیرهای محیطی
cp .env.example .env
# ویرایش فایل .env

# اجرای سرور توسعه
npm start
```

## ⚙️ تنظیمات تفصیلی

### تنظیمات Backend

#### 1. متغیرهای محیطی (.env)
```env
# تنظیمات Django
DJANGO_SECRET_KEY=your-super-secret-key-here
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

# تنظیمات دیتابیس
DATABASE_URL=sqlite:///db.sqlite3
# یا برای PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost:5432/pardach

# تنظیمات Redis (اختیاری)
REDIS_URL=redis://localhost:6379/0

# تنظیمات ایمیل
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password

# تنظیمات فایل‌ها
MEDIA_ROOT=/path/to/media
STATIC_ROOT=/path/to/static
```

#### 2. تنظیمات دیتابیس

**SQLite (پیش‌فرض)**
```python
# در settings.py
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

**PostgreSQL**
```bash
# نصب PostgreSQL
# Ubuntu/Debian:
sudo apt-get install postgresql postgresql-contrib

# CentOS/RHEL:
sudo yum install postgresql-server postgresql-contrib

# ایجاد دیتابیس
sudo -u postgres psql
CREATE DATABASE pardach;
CREATE USER pardach_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE pardach TO pardach_user;
\q
```

```python
# در settings.py
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'pardach',
        'USER': 'pardach_user',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

#### 3. تنظیمات Redis (اختیاری)
```bash
# نصب Redis
# Ubuntu/Debian:
sudo apt-get install redis-server

# CentOS/RHEL:
sudo yum install redis

# اجرای Redis
sudo systemctl start redis
sudo systemctl enable redis
```

### تنظیمات Frontend

#### 1. متغیرهای محیطی (.env)
```env
# URL های API
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_WS_URL=ws://localhost:8000/ws

# تنظیمات محیط
REACT_APP_ENV=development
REACT_APP_VERSION=1.0.0

# تنظیمات احراز هویت
REACT_APP_JWT_STORAGE_KEY=pardach_token
```

## 🐳 نصب با Docker

### 1. نصب Docker و Docker Compose
```bash
# Ubuntu/Debian:
sudo apt-get update
sudo apt-get install docker.io docker-compose

# CentOS/RHEL:
sudo yum install docker docker-compose

# شروع سرویس Docker
sudo systemctl start docker
sudo systemctl enable docker
```

### 2. اجرای پروژه
```bash
# کلون کردن پروژه
git clone https://github.com/your-org/pardach.git
cd pardach

# اجرای با Docker Compose
docker-compose up -d

# مشاهده لاگ‌ها
docker-compose logs -f
```

### 3. تنظیمات Docker
```yaml
# docker-compose.yml
version: '3.8'

services:
  db:
    image: postgres:13
    environment:
      POSTGRES_DB: pardach
      POSTGRES_USER: pardach_user
      POSTGRES_PASSWORD: your_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    command: python manage.py runserver 0.0.0.0:8000
    volumes:
      - ./backend:/app
    ports:
      - "8000:8000"
    depends_on:
      - db
      - redis
    environment:
      - DATABASE_URL=postgresql://pardach_user:your_password@db:5432/pardach
      - REDIS_URL=redis://redis:6379/0

  frontend:
    build: ./frontend
    command: npm start
    volumes:
      - ./frontend:/app
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  postgres_data:
```

## 🔧 عیب‌یابی

### مشکلات رایج

#### 1. خطای اتصال به دیتابیس
```bash
# بررسی وضعیت PostgreSQL
sudo systemctl status postgresql

# بررسی اتصال
psql -h localhost -U pardach_user -d pardach
```

#### 2. خطای Python packages
```bash
# پاک کردن cache
pip cache purge

# نصب مجدد
pip install -r requirements.txt --force-reinstall
```

#### 3. خطای Node.js packages
```bash
# پاک کردن node_modules
rm -rf node_modules package-lock.json

# نصب مجدد
npm install
```

#### 4. خطای CORS
```python
# در settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

### بررسی وضعیت سرویس‌ها

#### Backend
```bash
# بررسی سرور Django
curl http://localhost:8000/api/

# بررسی API docs
curl http://localhost:8000/api/schema/
```

#### Frontend
```bash
# بررسی سرور React
curl http://localhost:3000/

# بررسی build
npm run build
```

## 📊 مانیتورینگ

### لاگ‌ها
```bash
# لاگ‌های Django
tail -f logs/django.log

# لاگ‌های nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# لاگ‌های Docker
docker-compose logs -f
```

### متریک‌ها
- **CPU Usage**: `htop` یا `top`
- **Memory Usage**: `free -h`
- **Disk Usage**: `df -h`
- **Network**: `netstat -tulpn`

## 🚀 دیپلوی Production

### 1. تنظیمات Production
```env
# .env.production
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DATABASE_URL=postgresql://user:password@db:5432/pardach
REDIS_URL=redis://redis:6379/0
```

### 2. جمع‌آوری فایل‌های استاتیک
```bash
python manage.py collectstatic --noinput
```

### 3. اجرای با Gunicorn
```bash
gunicorn pardach.wsgi:application --bind 0.0.0.0:8000 --workers 4
```

### 4. تنظیم nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /static/ {
        alias /path/to/static/;
    }

    location /media/ {
        alias /path/to/media/;
    }
}
```

## 📞 پشتیبانی

در صورت بروز مشکل:
1. بررسی بخش عیب‌یابی
2. جستجو در Issues موجود
3. ایجاد Issue جدید
4. تماس با تیم پشتیبانی

**ایمیل**: support@pardach.com  
**مستندات**: https://docs.pardach.com
