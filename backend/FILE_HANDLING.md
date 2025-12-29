# مدیریت فایل‌ها و مستندسازی

## 📁 ساختار نگهداری فایل‌ها

### مسیرهای اصلی
```
/media/
├── customer_uploads/          # آپلودهای مشتری
│   └── order_{order_id}/      # فایل‌های هر سفارش
│       └── filename.jpg
├── designer_outputs/          # خروجی‌های طراح
│   └── order_{order_id}/      # فایل‌های هر سفارش
│       └── final_design.pdf
└── previews/                  # پیش‌نمایش‌ها
    └── design_{design_id}/    # پیش‌نمایش هر طرح
        └── thumbnail.png
```

### قوانین نام‌گذاری
- **فایل‌های مشتری**: `customer_uploads/order_{order_id}/{original_filename}`
- **فایل‌های طراح**: `designer_outputs/order_{order_id}/{original_filename}`
- **پیش‌نمایش‌ها**: `previews/design_{design_id}/{original_filename}`

## 🔐 کنترل دسترسی

### سطوح دسترسی
1. **مالک سفارش**: دسترسی کامل به فایل‌های سفارش خود
2. **طراح اختصاص‌یافته**: دسترسی به فایل‌های سفارش‌های اختصاص‌یافته
3. **اپراتور کارگاه**: دسترسی به فایل‌های سفارش‌های کارگاه
4. **مدیر سیستم**: دسترسی کامل به همه فایل‌ها

### بررسی دسترسی
```python
# در file_permissions.py
def user_has_access_to_file(user, file_path, access_type='view'):
    # بررسی دسترسی بر اساس مسیر فایل و نقش کاربر
    pass
```

## 📋 فرمت‌های فایل قابل قبول

### تصاویر
- **JPG/JPEG**: کیفیت بالا، مناسب برای چاپ
- **PNG**: شفافیت، مناسب برای لوگوها
- **حداکثر حجم**: 10 مگابایت

### اسناد
- **PDF**: فایل‌های نهایی طراح
- **حداکثر حجم**: 50 مگابایت

### محدودیت‌ها
- **تعداد فایل**: حداکثر 5 فایل در هر بخش سفارش
- **حجم کل**: حداکثر 100 مگابایت در هر سفارش

## 🛡️ امنیت فایل‌ها

### محافظت از فایل‌ها
1. **دسترسی از طریق API**: همه فایل‌ها از طریق API قابل دسترسی هستند
2. **احراز هویت**: بررسی دسترسی در هر درخواست
3. **لاگ دسترسی**: ثبت تمام دسترسی‌ها به فایل‌ها

### URL های امن
```
# دانلود فایل
GET /api/orders/files/download/{file_path}/

# پیش‌نمایش فایل
GET /api/orders/files/preview/{file_path}/

# آپلود فایل
POST /api/orders/files/upload/{order_id}/{file_type}/
```

## 📊 لاگ دسترسی

### اطلاعات ثبت شده
- **کاربر**: چه کسی به فایل دسترسی داشته
- **نوع دسترسی**: مشاهده، دانلود، آپلود، حذف
- **زمان**: تاریخ و ساعت دسترسی
- **IP**: آدرس IP کاربر
- **User Agent**: اطلاعات مرورگر

### نمونه لاگ
```json
{
  "file_path": "customer_uploads/order_123/image.jpg",
  "user": "customer_username",
  "access_type": "download",
  "ip_address": "192.168.1.100",
  "created_at": "2024-01-15T10:30:00Z"
}
```

## 🔧 دستورات مدیریت

### پاکسازی فایل‌های قدیمی
```bash
# حذف فایل‌های سفارش‌های حذف شده
find /media/customer_uploads/ -type f -mtime +365 -delete
find /media/designer_outputs/ -type f -mtime +365 -delete

# حذف فایل‌های پیش‌نمایش طرح‌های حذف شده
find /media/previews/ -type f -mtime +180 -delete
```

### پشتیبان‌گیری
```bash
# پشتیبان‌گیری از فایل‌ها
tar -czf media_backup_$(date +%Y%m%d).tar.gz /media/

# پشتیبان‌گیری از لاگ‌ها
pg_dump -t orders_fileaccesslog > file_access_logs.sql
```

### بررسی فضای دیسک
```bash
# بررسی حجم فایل‌ها
du -sh /media/customer_uploads/
du -sh /media/designer_outputs/
du -sh /media/previews/

# بررسی فایل‌های بزرگ
find /media/ -type f -size +10M -exec ls -lh {} \;
```

## 🚀 بهینه‌سازی

### فشرده‌سازی تصاویر
```python
# در views.py
from PIL import Image

def compress_image(image_path, quality=85):
    with Image.open(image_path) as img:
        img.save(image_path, 'JPEG', quality=quality, optimize=True)
```

### CDN (آینده)
- استفاده از CDN برای فایل‌های استاتیک
- کش کردن فایل‌های پرکاربرد
- توزیع جغرافیایی فایل‌ها

## 📈 مانیتورینگ

### متریک‌های مهم
- **حجم فایل‌ها**: رصد رشد حجم فایل‌ها
- **تعداد دانلود**: محبوب‌ترین فایل‌ها
- **خطاهای دسترسی**: تلاش‌های دسترسی غیرمجاز
- **زمان پاسخ**: سرعت بارگذاری فایل‌ها

### هشدارها
- **فضای دیسک**: هشدار در صورت پر شدن 80% فضای دیسک
- **دسترسی غیرمجاز**: هشدار در صورت تلاش‌های مکرر دسترسی غیرمجاز
- **فایل‌های بزرگ**: هشدار در صورت آپلود فایل‌های بیش از حد بزرگ

## 🔄 نگهداری

### کارهای روزانه
- بررسی لاگ‌های دسترسی
- پاکسازی فایل‌های موقت
- بررسی فضای دیسک

### کارهای هفتگی
- پشتیبان‌گیری از فایل‌ها
- تحلیل متریک‌های استفاده
- بهینه‌سازی فایل‌های بزرگ

### کارهای ماهانه
- پاکسازی فایل‌های قدیمی
- بررسی امنیت دسترسی‌ها
- به‌روزرسانی مستندات

## 🐛 عیب‌یابی

### مشکلات رایج
1. **خطای 403**: بررسی دسترسی کاربر
2. **خطای 404**: بررسی وجود فایل
3. **خطای 413**: بررسی حجم فایل
4. **خطای 500**: بررسی مجوزهای فایل

### دستورات عیب‌یابی
```bash
# بررسی مجوزهای فایل
ls -la /media/customer_uploads/order_123/

# بررسی لاگ‌های دسترسی
tail -f /var/log/django/file_access.log

# بررسی فضای دیسک
df -h /media/
```

## 📚 منابع

- [Django File Handling](https://docs.djangoproject.com/en/stable/topics/files/)
- [Django Security](https://docs.djangoproject.com/en/stable/topics/security/)
- [File Upload Best Practices](https://owasp.org/www-community/vulnerabilities/Unrestricted_File_Upload)
