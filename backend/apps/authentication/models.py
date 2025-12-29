"""
مدل‌های احراز هویت و کنترل دسترسی
"""

from django.contrib.auth.models import AbstractUser, Permission
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.contrib.auth.models import Group
from django.core.exceptions import ValidationError


class Role(models.Model):
    """مدل نقش‌های کاربری"""
    
    ROLE_CHOICES = [
        ('admin', _('مدیر سیستم')),
        ('business_owner', _('مدیر کارگاه چاپ')),
        ('set_designer', _('ست‌بند')),
        ('designer', _('طراح')),
        ('workshop', _('کارگاه')),
        ('operator', _('اپراتور')),
        ('customer', _('مشتری')),
    ]
    
    name = models.CharField(max_length=50, choices=ROLE_CHOICES, unique=True, verbose_name=_("نام نقش"))
    display_name = models.CharField(max_length=100, verbose_name=_("نام نمایشی"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    permissions = models.ManyToManyField(Permission, blank=True, verbose_name=_("مجوزها"))
    
    # تنظیمات دسترسی
    can_create_orders = models.BooleanField(default=False, verbose_name=_("می‌تواند سفارش ایجاد کند"))
    can_assign_set_designers = models.BooleanField(default=False, verbose_name=_("می‌تواند ست‌بند تخصیص دهد"))
    can_approve_set_designs = models.BooleanField(default=False, verbose_name=_("می‌تواند ست‌بندی تأیید کند"))
    can_manage_templates = models.BooleanField(default=False, verbose_name=_("می‌تواند قالب‌ها را مدیریت کند"))
    can_view_all_orders = models.BooleanField(default=False, verbose_name=_("می‌تواند همه سفارش‌ها را ببیند"))
    can_manage_users = models.BooleanField(default=False, verbose_name=_("می‌تواند کاربران را مدیریت کند"))
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))
    
    class Meta:
        verbose_name = _("نقش")
        verbose_name_plural = _("نقش‌ها")
        ordering = ['name']
    
    def __str__(self):
        return self.display_name
    
    def get_permissions_list(self):
        """دریافت لیست مجوزها"""
        return [perm.codename for perm in self.permissions.all()]


class CustomUser(AbstractUser):
    """مدل کاربر سفارشی"""
    
    # اطلاعات اضافی
    phone = models.CharField(max_length=20, blank=True, verbose_name=_("تلفن"))
    address = models.TextField(blank=True, verbose_name=_("آدرس"))
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True, verbose_name=_("تصویر پروفایل"))
    
    # نقش فعلی
    current_role = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True, blank=True, 
                                   related_name='users_with_role', verbose_name=_("نقش فعلی"))
    
    # اطلاعات کسب‌وکار
    business = models.ForeignKey('workshop.Workshop', on_delete=models.SET_NULL, null=True, blank=True,
                               related_name='users', verbose_name=_("کسب‌وکار"))
    
    # تنظیمات
    is_verified = models.BooleanField(default=False, verbose_name=_("تأیید شده"))
    email_verified = models.BooleanField(default=False, verbose_name=_("ایمیل تأیید شده"))
    phone_verified = models.BooleanField(default=False, verbose_name=_("تلفن تأیید شده"))
    
    # زمان‌بندی
    last_login_ip = models.GenericIPAddressField(null=True, blank=True, verbose_name=_("آخرین IP ورود"))
    last_activity = models.DateTimeField(null=True, blank=True, verbose_name=_("آخرین فعالیت"))
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))
    
    class Meta:
        verbose_name = _("کاربر")
        verbose_name_plural = _("کاربران")
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.username} ({self.get_current_role_display()})"
    
    def get_current_role_display(self):
        """دریافت نام نمایشی نقش فعلی"""
        return self.current_role.display_name if self.current_role else "بدون نقش"
    
    def has_role(self, role_name):
        """بررسی داشتن نقش خاص"""
        return self.current_role and self.current_role.name == role_name
    
    def can_access_business(self, business):
        """بررسی دسترسی به کسب‌وکار"""
        if self.is_superuser:
            return True
        return self.business == business
    
    def can_access_order(self, order):
        """بررسی دسترسی به سفارش"""
        if self.is_superuser:
            return True
        
        # مشتری فقط سفارشات خودش
        if self.has_role('customer'):
            return order.customer == self
        
        # ست‌بند فقط سفارشات تخصیص‌یافته
        if self.has_role('set_designer'):
            return order.assigned_to == self
        
        # مدیر کارگاه فقط سفارشات کارگاهش
        if self.has_role('business_owner'):
            return order.business == self.business
        
        return False
    
    def can_manage_set_design(self, set_design):
        """بررسی امکان مدیریت ست‌بندی"""
        if self.is_superuser:
            return True
        
        # ست‌بند فقط ست‌بندی‌های تخصیص‌یافته
        if self.has_role('set_designer'):
            return set_design.assigned_to == self
        
        # مدیر کارگاه فقط ست‌بندی‌های کارگاهش
        if self.has_role('business_owner'):
            return set_design.order.business == self.business
        
        return False


class UserRole(models.Model):
    """رابطه کاربران با نقش‌ها (برای پشتیبانی از چندین نقش)"""
    
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='user_roles', verbose_name=_("کاربر"))
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='user_roles', verbose_name=_("نقش"))
    business = models.ForeignKey('workshop.Workshop', on_delete=models.CASCADE, null=True, blank=True,
                               related_name='user_roles', verbose_name=_("کسب‌وکار"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    assigned_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True,
                                  related_name='assigned_roles', verbose_name=_("تخصیص داده شده توسط"))
    assigned_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ تخصیص"))
    
    class Meta:
        unique_together = [('user', 'role', 'business')]
        verbose_name = _("نقش کاربر")
        verbose_name_plural = _("نقش‌های کاربران")
        ordering = ['-assigned_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.role.display_name}"


class PermissionGroup(models.Model):
    """گروه‌های مجوز برای سازماندهی بهتر"""
    
    name = models.CharField(max_length=100, unique=True, verbose_name=_("نام گروه"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    permissions = models.ManyToManyField(Permission, verbose_name=_("مجوزها"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))
    
    class Meta:
        verbose_name = _("گروه مجوز")
        verbose_name_plural = _("گروه‌های مجوز")
        ordering = ['name']
    
    def __str__(self):
        return self.name


class BusinessPermission(models.Model):
    """مجوزهای سطح کسب‌وکار"""
    
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='business_permissions', verbose_name=_("کاربر"))
    business = models.ForeignKey('workshop.Workshop', on_delete=models.CASCADE, related_name='user_permissions', verbose_name=_("کسب‌وکار"))
    permission = models.CharField(max_length=100, verbose_name=_("مجوز"))
    granted_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True,
                                 related_name='granted_permissions', verbose_name=_("اعطا شده توسط"))
    granted_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ اعطا"))
    expires_at = models.DateTimeField(null=True, blank=True, verbose_name=_("تاریخ انقضا"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    
    class Meta:
        unique_together = [('user', 'business', 'permission')]
        verbose_name = _("مجوز کسب‌وکار")
        verbose_name_plural = _("مجوزهای کسب‌وکار")
        ordering = ['-granted_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.business.name} - {self.permission}"
    
    def is_valid(self):
        """بررسی اعتبار مجوز"""
        if not self.is_active:
            return False
        if self.expires_at and self.expires_at < models.timezone.now():
            return False
        return True


class AccessLog(models.Model):
    """لاگ دسترسی برای امنیت"""
    
    ACTION_CHOICES = [
        ('login', _('ورود')),
        ('logout', _('خروج')),
        ('view', _('مشاهده')),
        ('create', _('ایجاد')),
        ('update', _('بروزرسانی')),
        ('delete', _('حذف')),
        ('download', _('دانلود')),
        ('upload', _('آپلود')),
        ('approve', _('تأیید')),
        ('reject', _('رد')),
    ]
    
    user = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='access_logs', verbose_name=_("کاربر"))
    action = models.CharField(max_length=20, choices=ACTION_CHOICES, verbose_name=_("عمل"))
    resource_type = models.CharField(max_length=50, verbose_name=_("نوع منبع"))
    resource_id = models.PositiveIntegerField(null=True, blank=True, verbose_name=_("شناسه منبع"))
    ip_address = models.GenericIPAddressField(verbose_name=_("آدرس IP"))
    user_agent = models.TextField(blank=True, verbose_name=_("User Agent"))
    success = models.BooleanField(default=True, verbose_name=_("موفق"))
    error_message = models.TextField(blank=True, verbose_name=_("پیام خطا"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    
    class Meta:
        verbose_name = _("لاگ دسترسی")
        verbose_name_plural = _("لاگ‌های دسترسی")
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'action']),
            models.Index(fields=['resource_type', 'resource_id']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.username if self.user else 'Unknown'} - {self.get_action_display()} - {self.resource_type}"


def create_default_roles():
    """ایجاد نقش‌های پیش‌فرض"""
    roles_data = [
        {
            'name': 'admin',
            'display_name': 'مدیر سیستم',
            'description': 'دسترسی کامل به تمام بخش‌های سیستم',
            'can_create_orders': True,
            'can_assign_set_designers': True,
            'can_approve_set_designs': True,
            'can_manage_templates': True,
            'can_view_all_orders': True,
            'can_manage_users': True,
        },
        {
            'name': 'business_owner',
            'display_name': 'مدیر کارگاه چاپ',
            'description': 'مدیریت کارگاه و سفارشات مربوطه',
            'can_create_orders': True,
            'can_assign_set_designers': True,
            'can_approve_set_designs': True,
            'can_manage_templates': True,
            'can_view_all_orders': False,
            'can_manage_users': False,
        },
        {
            'name': 'set_designer',
            'display_name': 'ست‌بند',
            'description': 'ست‌بندی و مدیریت فایل‌های آماده چاپ',
            'can_create_orders': False,
            'can_assign_set_designers': False,
            'can_approve_set_designs': False,
            'can_manage_templates': False,
            'can_view_all_orders': False,
            'can_manage_users': False,
        },
        {
            'name': 'designer',
            'display_name': 'طراح',
            'description': 'طراحی و آپلود طرح‌ها',
            'can_create_orders': False,
            'can_assign_set_designers': False,
            'can_approve_set_designs': False,
            'can_manage_templates': False,
            'can_view_all_orders': False,
            'can_manage_users': False,
        },
        {
            'name': 'workshop',
            'display_name': 'کارگاه',
            'description': 'مشاهده و اجرای طرح‌ها',
            'can_create_orders': False,
            'can_assign_set_designers': False,
            'can_approve_set_designs': False,
            'can_manage_templates': False,
            'can_view_all_orders': False,
            'can_manage_users': False,
        },
        {
            'name': 'customer',
            'display_name': 'مشتری',
            'description': 'ایجاد و مدیریت سفارشات شخصی',
            'can_create_orders': True,
            'can_assign_set_designers': False,
            'can_approve_set_designs': False,
            'can_manage_templates': False,
            'can_view_all_orders': False,
            'can_manage_users': False,
        },
        {
            'name': 'operator',
            'display_name': 'اپراتور',
            'description': 'اجرای عملیات روزانه سیستم',
            'can_create_orders': False,
            'can_assign_set_designers': False,
            'can_approve_set_designs': False,
            'can_manage_templates': False,
            'can_view_all_orders': False,
            'can_manage_users': False,
        },
    ]
    
    for role_data in roles_data:
        Role.objects.get_or_create(
            name=role_data['name'],
            defaults=role_data
        )