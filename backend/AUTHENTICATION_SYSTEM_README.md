# سیستم احراز هویت و کنترل دسترسی - مستندات کامل

## 1. نمای کلی سیستم

سیستم احراز هویت و کنترل دسترسی این پروژه شامل موارد زیر است:

- **احراز هویت JWT**: ورود/خروج با JWT tokens
- **مدیریت نقش‌ها**: 5 نقش اصلی (Admin, BusinessOwner, SetDesigner, Customer, Operator)
- **مجوزهای سطح آبجکت**: کنترل دسترسی بر اساس نقش و کسب‌وکار
- **فیلتر دیتاست**: محدود کردن داده‌ها بر اساس نقش کاربر
- **حفاظت مدیا**: دسترسی امن به فایل‌ها
- **لاگ دسترسی**: ثبت تمام فعالیت‌های کاربران

## 2. مدل‌های داده

### 2.1 CustomUser
```python
class CustomUser(AbstractUser):
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    current_role = models.ForeignKey(Role, ...)
    business = models.ForeignKey('workshop.Workshop', ...)
    is_verified = models.BooleanField(default=False)
    email_verified = models.BooleanField(default=False)
    phone_verified = models.BooleanField(default=False)
```

### 2.2 Role
```python
class Role(models.Model):
    name = models.CharField(max_length=50, choices=ROLE_CHOICES)
    display_name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    can_create_orders = models.BooleanField(default=False)
    can_assign_set_designers = models.BooleanField(default=False)
    can_approve_set_designs = models.BooleanField(default=False)
    can_manage_templates = models.BooleanField(default=False)
    can_view_all_orders = models.BooleanField(default=False)
    can_manage_users = models.BooleanField(default=False)
```

### 2.3 BusinessPermission
```python
class BusinessPermission(models.Model):
    user = models.ForeignKey(CustomUser, ...)
    business = models.ForeignKey('workshop.Workshop', ...)
    permission = models.CharField(max_length=100)
    granted_by = models.ForeignKey(CustomUser, ...)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
```

## 3. نقش‌ها و مجوزها

### 3.1 نقش‌های سیستم

| نقش | نام فارسی | دسترسی‌ها |
|-----|-----------|-----------|
| `admin` | مدیر سیستم | همه چیز |
| `business_owner` | مدیر کارگاه چاپ | مدیریت کارگاه و سفارشات |
| `set_designer` | ست‌بند | ست‌بندی فایل‌ها |
| `customer` | مشتری | ایجاد و مدیریت سفارشات شخصی |
| `operator` | اپراتور | اجرای عملیات روزانه |

### 3.2 ماتریس مجوزها

| مجوز | Customer | BusinessOwner | SetDesigner | Admin |
|------|----------|---------------|-------------|-------|
| ایجاد سفارش | ✅ | ✅ | ❌ | ✅ |
| تخصیص ست‌بند | ❌ | ✅ | ❌ | ✅ |
| تأیید ست‌بندی | ❌ | ✅ | ❌ | ✅ |
| مدیریت قالب‌ها | ❌ | ✅ | ❌ | ✅ |
| مشاهده همه سفارش‌ها | ❌ | ❌ | ❌ | ✅ |
| مدیریت کاربران | ❌ | ❌ | ❌ | ✅ |

## 4. API Endpoints

### 4.1 احراز هویت
```http
POST /api/authentication/login/          # ورود
POST /api/authentication/logout/         # خروج
POST /api/authentication/register/       # ثبت‌نام
POST /api/authentication/token/refresh/  # تازه‌سازی token
```

### 4.2 مدیریت کاربران
```http
GET    /api/authentication/users/           # لیست کاربران
POST   /api/authentication/users/           # ایجاد کاربر
GET    /api/authentication/users/{id}/      # جزئیات کاربر
PUT    /api/authentication/users/{id}/      # بروزرسانی کاربر
DELETE /api/authentication/users/{id}/      # حذف کاربر
POST   /api/authentication/users/{id}/assign_role/  # تخصیص نقش
POST   /api/authentication/users/{id}/change_password/  # تغییر رمز عبور
```

### 4.3 مدیریت نقش‌ها
```http
GET    /api/authentication/roles/           # لیست نقش‌ها
POST   /api/authentication/roles/           # ایجاد نقش
GET    /api/authentication/roles/{id}/      # جزئیات نقش
PUT    /api/authentication/roles/{id}/      # بروزرسانی نقش
DELETE /api/authentication/roles/{id}/      # حذف نقش
POST   /api/authentication/roles/{id}/assign_permission/  # تخصیص مجوز
```

### 4.4 پروفایل کاربر
```http
GET /api/authentication/profile/            # اطلاعات پروفایل
PUT /api/authentication/profile/            # بروزرسانی پروفایل
```

## 5. استفاده در فرانت‌اند

### 5.1 AuthProvider
```javascript
import { AuthProvider, useAuth } from './components/auth';

function App() {
  return (
    <AuthProvider>
      <YourApp />
    </AuthProvider>
  );
}

function YourComponent() {
  const { user, login, logout, hasPermission } = useAuth();
  
  // استفاده از اطلاعات کاربر
  if (user) {
    console.log('کاربر وارد شده:', user.username);
  }
  
  // بررسی مجوز
  if (hasPermission('can_create_orders')) {
    // نمایش دکمه ایجاد سفارش
  }
}
```

### 5.2 ProtectedRoute
```javascript
import ProtectedRoute from './components/auth/ProtectedRoute';

// محافظت از route بر اساس نقش
<ProtectedRoute requiredRole="admin">
  <AdminPanel />
</ProtectedRoute>

// محافظت از route بر اساس مجوز
<ProtectedRoute requiredPermission="can_manage_users">
  <UserManagement />
</ProtectedRoute>
```

### 5.3 UserProfile
```javascript
import UserProfile from './components/auth/UserProfile';

// نمایش پروفایل کاربر
<UserProfile />
```

## 6. فیلتر دیتاست

### 6.1 استفاده در ViewSet
```python
from apps.authentication.filters import RoleBasedFilterBackend

class OrderViewSet(viewsets.ModelViewSet):
    filter_backends = [RoleBasedFilterBackend]
    
    def get_queryset(self):
        # QuerySet به صورت خودکار بر اساس نقش فیلتر می‌شود
        return Order.objects.all()
```

### 6.2 فیلترهای سفارشی
```python
from apps.authentication.filters import OrderFilterBackend

class OrderViewSet(viewsets.ModelViewSet):
    filter_backends = [OrderFilterBackend, DateRangeFilter, StatusFilter]
```

## 7. حفاظت مدیا

### 7.1 URL های امن
```python
# در urls.py
from apps.authentication.media_security import secure_media_view

urlpatterns = [
    path('secure-media/<path:file_path>', secure_media_view, name='secure_media'),
]
```

### 7.2 استفاده در فرانت‌اند
```javascript
// دریافت URL امن برای فایل
const secureUrl = await fetch(`/api/set-designs/${id}/get_secure_url/`).then(r => r.json());
// secureUrl.url حاوی URL امن است
```

## 8. مجوزهای سفارشی

### 8.1 ایجاد مجوز جدید
```python
from apps.authentication.permissions import RoleBasedPermission

class MyViewSet(viewsets.ModelViewSet):
    permission_classes = [
        permissions.IsAuthenticated,
        RoleBasedPermission(allowed_roles=['admin', 'business_owner'])
    ]
```

### 8.2 بررسی مجوز در کد
```python
from apps.authentication.utils import check_permission

def my_view(request):
    if not check_permission(request.user, 'can_create_orders'):
        raise PermissionDenied("شما مجوز ایجاد سفارش را ندارید")
```

## 9. لاگ دسترسی

### 9.1 ثبت لاگ
```python
from apps.authentication.utils import AccessLogUtils

# ثبت لاگ دسترسی
AccessLogUtils.log_access(
    user=request.user,
    action='view',
    resource_type='order',
    resource_id=order.id,
    ip_address=request.META.get('REMOTE_ADDR'),
    success=True
)
```

### 9.2 مشاهده لاگ‌ها
```http
GET /api/authentication/access-logs/        # لیست لاگ‌ها
GET /api/authentication/access-logs/{id}/   # جزئیات لاگ
```

## 10. تنظیمات

### 10.1 تنظیمات JWT
```python
# در settings.py
JWT_SECRET_KEY = 'your-secret-key'
JWT_ACCESS_TOKEN_LIFETIME = 3600  # 1 ساعت
JWT_REFRESH_TOKEN_LIFETIME = 7 * 24 * 3600  # 7 روز
```

### 10.2 تنظیمات امنیت
```python
# در settings.py
MEDIA_SECRET_KEY = 'your-media-secret-key'
BRUTE_FORCE_MAX_ATTEMPTS = 5
BRUTE_FORCE_TIME_WINDOW = 300  # 5 دقیقه
```

## 11. نصب و راه‌اندازی

### 11.1 نصب وابستگی‌ها
```bash
pip install djangorestframework
pip install djangorestframework-simplejwt
pip install django-filter
pip install Pillow
```

### 11.2 تنظیمات Django
```python
# در settings.py
INSTALLED_APPS = [
    'apps.authentication',
    'rest_framework',
    'django_filters',
]

AUTH_USER_MODEL = 'authentication.CustomUser'

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'apps.authentication.jwt_auth.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'apps.authentication.filters.RoleBasedFilterBackend',
    ],
}
```

### 11.3 Migration ها
```bash
python manage.py makemigrations authentication
python manage.py migrate
python manage.py create_default_roles
```

## 12. تست و اعتبارسنجی

### 12.1 تست احراز هویت
```python
from django.test import TestCase
from apps.authentication.models import CustomUser, Role

class AuthenticationTestCase(TestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            username='testuser',
            password='testpass123'
        )
        self.role = Role.objects.get(name='customer')
        self.user.current_role = self.role
        self.user.save()
    
    def test_user_login(self):
        response = self.client.post('/api/authentication/login/', {
            'username': 'testuser',
            'password': 'testpass123'
        })
        self.assertEqual(response.status_code, 200)
        self.assertIn('tokens', response.json())
```

### 12.2 تست مجوزها
```python
def test_permission_check(self):
    from apps.authentication.utils import check_permission
    
    # کاربر با نقش customer نمی‌تواند کاربران را مدیریت کند
    self.assertFalse(check_permission(self.user, 'can_manage_users'))
    
    # کاربر با نقش customer می‌تواند سفارش ایجاد کند
    self.assertTrue(check_permission(self.user, 'can_create_orders'))
```

## 13. امنیت

### 13.1 بهترین روش‌ها
- استفاده از HTTPS در production
- تغییر کلیدهای JWT و Media در production
- محدود کردن تلاش‌های ورود (Brute Force Protection)
- ثبت تمام فعالیت‌های حساس
- اعتبارسنجی ورودی‌ها
- استفاده از CORS مناسب

### 13.2 مانیتورینگ
- نظارت بر لاگ‌های دسترسی
- هشدار برای فعالیت‌های مشکوک
- بررسی منظم مجوزها
- آپدیت منظم سیستم

## 14. عیب‌یابی

### 14.1 مشکلات رایج
1. **Token منقضی شده**: بررسی تنظیمات JWT_LIFETIME
2. **دسترسی غیرمجاز**: بررسی نقش و مجوزهای کاربر
3. **فایل قابل دسترسی نیست**: بررسی تنظیمات MEDIA_SECRET_KEY
4. **فیلتر کار نمی‌کند**: بررسی filter_backends در ViewSet

### 14.2 لاگ‌ها
```python
# فعال‌سازی لاگ‌های debug
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'file': {
            'level': 'DEBUG',
            'class': 'logging.FileHandler',
            'filename': 'debug.log',
        },
    },
    'loggers': {
        'apps.authentication': {
            'handlers': ['file'],
            'level': 'DEBUG',
            'propagate': True,
        },
    },
}
```

## 15. توسعه آینده

### 15.1 ویژگی‌های پیشنهادی
- احراز هویت دو مرحله‌ای (2FA)
- SSO (Single Sign-On)
- RBAC پیشرفته (Role-Based Access Control)
- Audit Trail کامل
- API Rate Limiting
- Session Management

### 15.2 یکپارچگی
- LDAP/Active Directory
- OAuth 2.0 / OpenID Connect
- SAML
- Social Login (Google, Facebook, etc.)

---

این سیستم احراز هویت و کنترل دسترسی کاملاً قابل تنظیم و توسعه‌پذیر است و می‌تواند با نیازهای مختلف پروژه‌ها سازگار شود.
