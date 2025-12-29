# apps/template_app/sizes/models.py
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.conf import settings


class SizeTemplate(models.Model):
    """قالب اندازه‌گیری برای انواع لباس"""
    name = models.CharField(max_length=200, verbose_name=_("نام قالب"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    category = models.CharField(max_length=100, default='general', verbose_name=_("دسته‌بندی"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("ایجاد شده توسط"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = _("قالب اندازه")
        verbose_name_plural = _("قالب‌های اندازه")
        ordering = ['name']


class SizeMeasurement(models.Model):
    """اندازه‌گیری‌های مختلف برای یک قالب"""
    template = models.ForeignKey(SizeTemplate, on_delete=models.CASCADE, related_name="measurements", verbose_name=_("قالب اندازه"))
    
    # اندازه‌های اصلی لباس
    dress_length = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("طول لباس (سانتی‌متر)"))
    dress_width = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("عرض لباس (سانتی‌متر)"))
    
    # اندازه‌های پندول
    pendulum_length = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("طول پندول (سانتی‌متر)"))
    pendulum_width = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("عرض پندول (سانتی‌متر)"))
    
    # اندازه‌های آستین و پانچک
    sleeve_size = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("اندازه آستین (سانتی‌متر)"))
    panel_size = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("اندازه پانچک (سانتی‌متر)"))
    
    # اندازه‌های یقه
    collar_width = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("عرض یقه (سانتی‌متر)"))
    collar_length = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("طول یقه (سانتی‌متر)"))
    
    # فاصله‌ها و موقعیت‌ها
    skirt_distance = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("فاصله دامن (سانتی‌متر)"))
    pendulum_cuff_distance = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("فاصله پندول تا کاف (سانتی‌متر)"))
    fabric_side_distance = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("فاصله پارچه از کنار (سانتی‌متر)"))
    fabric_top_distance = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("فاصله پارچه از بالا (سانتی‌متر)"))
    
    # اطلاعات اضافی
    size_name = models.CharField(max_length=100, verbose_name=_("نام اندازه"))
    size_notes = models.TextField(blank=True, verbose_name=_("یادداشت‌های اندازه"))
    
    # متادیتا
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("ایجاد شده توسط"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return f"{self.template.name} - {self.size_name}"

    class Meta:
        verbose_name = _("اندازه‌گیری")
        verbose_name_plural = _("اندازه‌گیری‌ها")
        ordering = ['template', 'size_name']
        unique_together = [("template", "size_name")]

    def get_all_measurements(self):
        """دریافت تمام اندازه‌گیری‌ها به صورت dictionary"""
        return {
            'dress_length': self.dress_length,
            'dress_width': self.dress_width,
            'pendulum_length': self.pendulum_length,
            'pendulum_width': self.pendulum_width,
            'sleeve_size': self.sleeve_size,
            'panel_size': self.panel_size,
            'collar_width': self.collar_width,
            'collar_length': self.collar_length,
            'skirt_distance': self.skirt_distance,
            'pendulum_cuff_distance': self.pendulum_cuff_distance,
            'fabric_side_distance': self.fabric_side_distance,
            'fabric_top_distance': self.fabric_top_distance,
        }

    def get_filled_measurements(self):
        """دریافت فقط اندازه‌گیری‌های پر شده"""
        measurements = self.get_all_measurements()
        return {k: v for k, v in measurements.items() if v is not None}


class SizeCategory(models.Model):
    """دسته‌بندی اندازه‌ها"""
    name = models.CharField(max_length=100, unique=True, verbose_name=_("نام دسته‌بندی"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    color = models.CharField(max_length=7, default='#1976d2', verbose_name=_("رنگ"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = _("دسته‌بندی اندازه")
        verbose_name_plural = _("دسته‌بندی‌های اندازه")
        ordering = ['name']


class SizePreset(models.Model):
    """پیش‌تنظیمات اندازه برای انواع مختلف لباس"""
    name = models.CharField(max_length=200, verbose_name=_("نام پیش‌تنظیم"))
    category = models.ForeignKey(SizeCategory, on_delete=models.CASCADE, related_name="presets", verbose_name=_("دسته‌بندی"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    
    # اندازه‌های پیش‌فرض
    default_measurements = models.JSONField(default=dict, verbose_name=_("اندازه‌های پیش‌فرض"))
    
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("ایجاد شده توسط"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return f"{self.category.name} - {self.name}"

    class Meta:
        verbose_name = _("پیش‌تنظیم اندازه")
        verbose_name_plural = _("پیش‌تنظیمات اندازه")
        ordering = ['category', 'name']
        unique_together = [("category", "name")]


class SizeValidationRule(models.Model):
    """قوانین اعتبارسنجی اندازه‌ها"""
    name = models.CharField(max_length=200, verbose_name=_("نام قانون"))
    field_name = models.CharField(max_length=100, verbose_name=_("نام فیلد"))
    min_value = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("حداقل مقدار"))
    max_value = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, verbose_name=_("حداکثر مقدار"))
    required = models.BooleanField(default=False, verbose_name=_("اجباری"))
    error_message = models.CharField(max_length=500, verbose_name=_("پیام خطا"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))

    def __str__(self):
        return f"{self.name} ({self.field_name})"

    class Meta:
        verbose_name = _("قانون اعتبارسنجی اندازه")
        verbose_name_plural = _("قوانین اعتبارسنجی اندازه")
        ordering = ['field_name', 'name']

    def validate_value(self, value):
        """اعتبارسنجی مقدار"""
        if self.required and value is None:
            return False, self.error_message
        
        if value is not None:
            if self.min_value is not None and value < self.min_value:
                return False, f"{self.error_message} (حداقل: {self.min_value})"
            
            if self.max_value is not None and value > self.max_value:
                return False, f"{self.error_message} (حداکثر: {self.max_value})"
        
        return True, None
