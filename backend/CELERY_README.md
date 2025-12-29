# راهنمای Celery

## نصب و راه‌اندازی

### 1. نصب پکیج‌ها
```bash
pip install -r requirements.txt
```

### 2. اجرای Migration ها
```bash
python manage.py migrate
```

### 3. ایجاد جداول Celery
```bash
python manage.py migrate django_celery_beat
python manage.py migrate django_celery_results
```

## اجرای سرویس‌ها

### روش 1: استفاده از فایل‌های Batch (Windows)
```bash
# اجرای تمام سرویس‌ها
start_all_services.bat

# یا اجرای جداگانه
start_redis.bat
start_celery_worker.bat
start_celery_beat.bat
```

### روش 2: اجرای دستی

#### 1. شروع Redis
```bash
redis-server
```

#### 2. شروع Celery Worker
```bash
python start_celery.py worker --loglevel=info --concurrency=4
```

#### 3. شروع Celery Beat
```bash
python start_celery_beat.py
```

#### 4. شروع Django Server
```bash
python manage.py runserver
```

## تسک‌های موجود

### گزارش‌گیری
- `generate_daily_reports`: تولید گزارش‌های روزانه
- `cleanup_old_reports`: پاک‌سازی گزارش‌های قدیمی
- `send_report_notifications`: ارسال اعلان‌های گزارش

### اعلان‌ها
- `cleanup_old_notifications`: پاک‌سازی اعلان‌های قدیمی
- `send_scheduled_notifications`: ارسال اعلان‌های زمان‌بندی شده
- `send_bulk_notifications`: ارسال اعلان‌های گروهی

### سفارشات
- `process_pending_orders`: پردازش سفارشات در انتظار
- `check_overdue_orders`: بررسی سفارشات منقضی شده
- `generate_order_reports`: تولید گزارش‌های سفارشات
- `cleanup_completed_orders`: پاک‌سازی سفارشات تکمیل شده

## تنظیمات

### متغیرهای محیطی
```bash
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0
REDIS_URL=redis://localhost:6379/0
```

### تنظیمات Celery در settings.py
- `CELERY_BROKER_URL`: آدرس Redis برای صف وظایف
- `CELERY_RESULT_BACKEND`: آدرس Redis برای نتایج
- `CELERY_TIMEZONE`: منطقه زمانی (Asia/Tehran)
- `CELERY_BEAT_SCHEDULER`: زمان‌بند وظایف

## نظارت

### مشاهده تسک‌ها
```bash
# در Django shell
python manage.py shell
>>> from apps.reporting.tasks import generate_daily_reports
>>> result = generate_daily_reports.delay()
>>> result.get()
```

### مشاهده وضعیت Worker
```bash
celery -A pardach inspect active
celery -A pardach inspect stats
```

## عیب‌یابی

### مشکلات رایج
1. **Redis در دسترس نیست**: مطمئن شوید Redis اجرا شده است
2. **Worker شروع نمی‌شود**: بررسی کنید Django settings درست است
3. **تسک‌ها اجرا نمی‌شوند**: بررسی کنید Worker اجرا شده است

### لاگ‌ها
```bash
# لاگ Worker
celery -A pardach worker --loglevel=debug

# لاگ Beat
celery -A pardach beat --loglevel=debug
```
