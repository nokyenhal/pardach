# apps/authentication/advanced_models.py
from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError
from .models import CustomUser, Role


class PermissionTemplate(models.Model):
    """قالب مجوزها برای نقش‌های مختلف"""
    name = models.CharField(max_length=100, verbose_name=_("نام قالب"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    permissions = models.JSONField(default=list, verbose_name=_("مجوزها"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    
    class Meta:
        verbose_name = _("قالب مجوز")
        verbose_name_plural = _("قالب‌های مجوز")
    
    def __str__(self):
        return self.name


class BusinessRole(models.Model):
    """نقش‌های خاص کسب‌وکار"""
    business = models.ForeignKey('workshop.Business', on_delete=models.CASCADE, related_name="business_roles", verbose_name=_("کسب‌وکار"))
    name = models.CharField(max_length=100, verbose_name=_("نام نقش"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    permission_template = models.ForeignKey(PermissionTemplate, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("قالب مجوز"))
    custom_permissions = models.JSONField(default=list, verbose_name=_("مجوزهای سفارشی"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    
    class Meta:
        unique_together = [("business", "name")]
        verbose_name = _("نقش کسب‌وکار")
        verbose_name_plural = _("نقش‌های کسب‌وکار")
    
    def __str__(self):
        return f"{self.business.name} - {self.name}"
    
    def get_all_permissions(self):
        """دریافت تمام مجوزهای نقش"""
        permissions = []
        if self.permission_template:
            permissions.extend(self.permission_template.permissions)
        permissions.extend(self.custom_permissions)
        return list(set(permissions))  # حذف تکراری‌ها


class UserBusinessRole(models.Model):
    """نقش کاربر در کسب‌وکار خاص"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="user_business_roles", verbose_name=_("کاربر"))
    business = models.ForeignKey('workshop.Business', on_delete=models.CASCADE, related_name="user_business_roles", verbose_name=_("کسب‌وکار"))
    business_role = models.ForeignKey(BusinessRole, on_delete=models.CASCADE, verbose_name=_("نقش کسب‌وکار"))
    is_primary = models.BooleanField(default=False, verbose_name=_("نقش اصلی"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    assigned_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="assigned_business_roles", verbose_name=_("اختصاص داده شده توسط"))
    assigned_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ اختصاص"))
    
    class Meta:
        unique_together = [("user", "business", "business_role")]
        verbose_name = _("نقش کاربر در کسب‌وکار")
        verbose_name_plural = _("نقش‌های کاربر در کسب‌وکار")
    
    def __str__(self):
        return f"{self.user.username} - {self.business.name} - {self.business_role.name}"
    
    def clean(self):
        super().clean()
        # بررسی اینکه کسب‌وکار نقش با کسب‌وکار کاربر مطابقت دارد
        if self.business_role.business != self.business:
            raise ValidationError("نقش کسب‌وکار باید متعلق به همان کسب‌وکار باشد.")


class WorkshopRole(models.Model):
    """نقش‌های خاص کارگاه"""
    workshop = models.ForeignKey('workshop.Workshop', on_delete=models.CASCADE, related_name="workshop_roles", verbose_name=_("کارگاه"))
    name = models.CharField(max_length=100, verbose_name=_("نام نقش"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    permission_template = models.ForeignKey(PermissionTemplate, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("قالب مجوز"))
    custom_permissions = models.JSONField(default=list, verbose_name=_("مجوزهای سفارشی"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    
    class Meta:
        unique_together = [("workshop", "name")]
        verbose_name = _("نقش کارگاه")
        verbose_name_plural = _("نقش‌های کارگاه")
    
    def __str__(self):
        return f"{self.workshop.name} - {self.name}"
    
    def get_all_permissions(self):
        """دریافت تمام مجوزهای نقش"""
        permissions = []
        if self.permission_template:
            permissions.extend(self.permission_template.permissions)
        permissions.extend(self.custom_permissions)
        return list(set(permissions))


class UserWorkshopRole(models.Model):
    """نقش کاربر در کارگاه خاص"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="user_workshop_roles", verbose_name=_("کاربر"))
    workshop = models.ForeignKey('workshop.Workshop', on_delete=models.CASCADE, related_name="user_workshop_roles", verbose_name=_("کارگاه"))
    workshop_role = models.ForeignKey(WorkshopRole, on_delete=models.CASCADE, verbose_name=_("نقش کارگاه"))
    is_primary = models.BooleanField(default=False, verbose_name=_("نقش اصلی"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    assigned_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="assigned_workshop_roles", verbose_name=_("اختصاص داده شده توسط"))
    assigned_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ اختصاص"))
    
    class Meta:
        unique_together = [("user", "workshop", "workshop_role")]
        verbose_name = _("نقش کاربر در کارگاه")
        verbose_name_plural = _("نقش‌های کاربر در کارگاه")
    
    def __str__(self):
        return f"{self.user.username} - {self.workshop.name} - {self.workshop_role.name}"


class UserContext(models.Model):
    """زمینه کاری فعلی کاربر"""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="user_context", verbose_name=_("کاربر"))
    current_business = models.ForeignKey('workshop.Business', on_delete=models.SET_NULL, null=True, blank=True, related_name="current_users", verbose_name=_("کسب‌وکار فعلی"))
    current_workshop = models.ForeignKey('workshop.Workshop', on_delete=models.SET_NULL, null=True, blank=True, related_name="current_users", verbose_name=_("کارگاه فعلی"))
    current_business_role = models.ForeignKey(UserBusinessRole, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("نقش کسب‌وکار فعلی"))
    current_workshop_role = models.ForeignKey(UserWorkshopRole, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("نقش کارگاه فعلی"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))
    
    class Meta:
        verbose_name = _("زمینه کاری کاربر")
        verbose_name_plural = _("زمینه‌های کاری کاربران")
    
    def __str__(self):
        return f"Context for {self.user.username}"
    
    def get_effective_permissions(self):
        """دریافت مجوزهای مؤثر کاربر"""
        permissions = set()
        
        # مجوزهای نقش اصلی کاربر
        if self.user.current_role:
            # اینجا باید مجوزهای نقش اصلی را اضافه کنیم
            pass
        
        # مجوزهای نقش کسب‌وکار فعلی
        if self.current_business_role:
            permissions.update(self.current_business_role.business_role.get_all_permissions())
        
        # مجوزهای نقش کارگاه فعلی
        if self.current_workshop_role:
            permissions.update(self.current_workshop_role.workshop_role.get_all_permissions())
        
        return list(permissions)
    
    def get_accessible_businesses(self):
        """دریافت کسب‌وکارهای قابل دسترس کاربر"""
        return self.user.user_business_roles.filter(is_active=True).values_list('business', flat=True)
    
    def get_accessible_workshops(self):
        """دریافت کارگاه‌های قابل دسترس کاربر"""
        return self.user.user_workshop_roles.filter(is_active=True).values_list('workshop', flat=True)


class PermissionRule(models.Model):
    """قوانین مجوز برای سناریوهای پیچیده"""
    name = models.CharField(max_length=100, verbose_name=_("نام قانون"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    condition = models.JSONField(verbose_name=_("شرط"))  # شرط اعمال قانون
    permissions = models.JSONField(default=list, verbose_name=_("مجوزها"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    priority = models.PositiveIntegerField(default=100, verbose_name=_("اولویت"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    
    class Meta:
        ordering = ['priority', 'name']
        verbose_name = _("قانون مجوز")
        verbose_name_plural = _("قوانین مجوز")
    
    def __str__(self):
        return self.name
    
    def applies_to_user(self, user, context=None):
        """بررسی اینکه آیا قانون برای کاربر اعمال می‌شود"""
        # اینجا منطق پیچیده‌ای برای بررسی شرط‌ها پیاده‌سازی می‌شود
        # فعلاً ساده نگه می‌داریم
        return True
