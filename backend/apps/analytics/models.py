"""
مدل‌های سیستم تحلیل‌ها
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()


class MetricType(models.TextChoices):
    """نوع متریک"""
    COUNTER = "counter", _("شمارنده")
    GAUGE = "gauge", _("سنج")
    HISTOGRAM = "histogram", _("هیستوگرام")
    SUMMARY = "summary", _("خلاصه")


class Metric(models.Model):
    """مدل متریک"""
    name = models.CharField(
        max_length=100,
        unique=True,
        verbose_name=_("نام")
    )
    description = models.TextField(
        blank=True,
        verbose_name=_("توضیحات")
    )
    type = models.CharField(
        max_length=20,
        choices=MetricType.choices,
        verbose_name=_("نوع")
    )
    unit = models.CharField(
        max_length=20,
        blank=True,
        verbose_name=_("واحد")
    )
    category = models.CharField(
        max_length=50,
        verbose_name=_("دسته‌بندی")
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("فعال")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_("تاریخ بروزرسانی")
    )

    class Meta:
        verbose_name = _("متریک")
        verbose_name_plural = _("متریک‌ها")
        ordering = ["category", "name"]

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"


class MetricValue(models.Model):
    """مدل مقدار متریک"""
    metric = models.ForeignKey(
        Metric,
        on_delete=models.CASCADE,
        related_name="values",
        verbose_name=_("متریک")
    )
    value = models.FloatField(
        verbose_name=_("مقدار")
    )
    labels = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("برچسب‌ها")
    )
    timestamp = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("زمان")
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="metric_values",
        verbose_name=_("کاربر")
    )

    class Meta:
        verbose_name = _("مقدار متریک")
        verbose_name_plural = _("مقادیر متریک")
        ordering = ["-timestamp"]
        indexes = [
            models.Index(fields=['metric', 'timestamp']),
            models.Index(fields=['timestamp']),
        ]

    def __str__(self):
        return f"{self.metric.name}: {self.value}"


class Dashboard(models.Model):
    """مدل داشبورد"""
    name = models.CharField(
        max_length=200,
        verbose_name=_("نام")
    )
    description = models.TextField(
        blank=True,
        verbose_name=_("توضیحات")
    )
    layout = models.JSONField(
        default=dict,
        verbose_name=_("چیدمان")
    )
    is_public = models.BooleanField(
        default=False,
        verbose_name=_("عمومی")
    )
    is_default = models.BooleanField(
        default=False,
        verbose_name=_("پیش‌فرض")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="created_dashboards",
        verbose_name=_("ایجادکننده")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_("تاریخ بروزرسانی")
    )

    class Meta:
        verbose_name = _("داشبورد")
        verbose_name_plural = _("داشبوردها")
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class Widget(models.Model):
    """مدل ویجت"""
    WIDGET_TYPES = [
        ('chart', _('نمودار')),
        ('table', _('جدول')),
        ('metric', _('متریک')),
        ('text', _('متن')),
        ('image', _('تصویر')),
    ]

    CHART_TYPES = [
        ('line', _('خطی')),
        ('bar', _('ستونی')),
        ('pie', _('دایره‌ای')),
        ('area', _('ناحیه‌ای')),
        ('scatter', _('پراکندگی')),
        ('gauge', _('سنج')),
    ]

    dashboard = models.ForeignKey(
        Dashboard,
        on_delete=models.CASCADE,
        related_name="widgets",
        verbose_name=_("داشبورد")
    )
    name = models.CharField(
        max_length=200,
        verbose_name=_("نام")
    )
    type = models.CharField(
        max_length=20,
        choices=WIDGET_TYPES,
        verbose_name=_("نوع")
    )
    chart_type = models.CharField(
        max_length=20,
        choices=CHART_TYPES,
        blank=True,
        verbose_name=_("نوع نمودار")
    )
    metrics = models.ManyToManyField(
        Metric,
        blank=True,
        related_name="widgets",
        verbose_name=_("متریک‌ها")
    )
    config = models.JSONField(
        default=dict,
        verbose_name=_("پیکربندی")
    )
    position = models.JSONField(
        default=dict,
        verbose_name=_("موقعیت")
    )
    size = models.JSONField(
        default=dict,
        verbose_name=_("اندازه")
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("فعال")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_("تاریخ بروزرسانی")
    )

    class Meta:
        verbose_name = _("ویجت")
        verbose_name_plural = _("ویجت‌ها")
        ordering = ["dashboard", "position"]

    def __str__(self):
        return f"{self.dashboard.name} - {self.name}"


class Alert(models.Model):
    """مدل هشدار"""
    SEVERITY_CHOICES = [
        ('low', _('کم')),
        ('medium', _('متوسط')),
        ('high', _('بالا')),
        ('critical', _('بحرانی')),
    ]

    STATUS_CHOICES = [
        ('active', _('فعال')),
        ('inactive', _('غیرفعال')),
        ('triggered', _('فعال شده')),
        ('resolved', _('حل شده')),
    ]

    name = models.CharField(
        max_length=200,
        verbose_name=_("نام")
    )
    description = models.TextField(
        blank=True,
        verbose_name=_("توضیحات")
    )
    metric = models.ForeignKey(
        Metric,
        on_delete=models.CASCADE,
        related_name="alerts",
        verbose_name=_("متریک")
    )
    condition = models.CharField(
        max_length=20,
        choices=[
            ('gt', _('بزرگتر از')),
            ('gte', _('بزرگتر یا مساوی')),
            ('lt', _('کوچکتر از')),
            ('lte', _('کوچکتر یا مساوی')),
            ('eq', _('مساوی')),
            ('ne', _('نامساوی')),
        ],
        verbose_name=_("شرط")
    )
    threshold = models.FloatField(
        verbose_name=_("آستانه")
    )
    severity = models.CharField(
        max_length=20,
        choices=SEVERITY_CHOICES,
        default='medium',
        verbose_name=_("شدت")
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='active',
        verbose_name=_("وضعیت")
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("فعال")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="created_alerts",
        verbose_name=_("ایجادکننده")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_("تاریخ بروزرسانی")
    )

    class Meta:
        verbose_name = _("هشدار")
        verbose_name_plural = _("هشدارها")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.get_severity_display()}"


class AlertTrigger(models.Model):
    """مدل فعال‌سازی هشدار"""
    alert = models.ForeignKey(
        Alert,
        on_delete=models.CASCADE,
        related_name="triggers",
        verbose_name=_("هشدار")
    )
    value = models.FloatField(
        verbose_name=_("مقدار")
    )
    threshold = models.FloatField(
        verbose_name=_("آستانه")
    )
    triggered_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("زمان فعال‌سازی")
    )
    resolved_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("زمان حل")
    )
    is_resolved = models.BooleanField(
        default=False,
        verbose_name=_("حل شده")
    )

    class Meta:
        verbose_name = _("فعال‌سازی هشدار")
        verbose_name_plural = _("فعال‌سازی‌های هشدار")
        ordering = ["-triggered_at"]

    def __str__(self):
        return f"{self.alert.name} - {self.triggered_at}"


class AnalyticsEvent(models.Model):
    """مدل رویداد تحلیل"""
    EVENT_TYPES = [
        ('page_view', _('مشاهده صفحه')),
        ('button_click', _('کلیک دکمه')),
        ('form_submit', _('ارسال فرم')),
        ('file_download', _('دانلود فایل')),
        ('api_call', _('فراخوانی API')),
        ('error', _('خطا')),
        ('custom', _('سفارشی')),
    ]

    event_type = models.CharField(
        max_length=50,
        choices=EVENT_TYPES,
        verbose_name=_("نوع رویداد")
    )
    event_name = models.CharField(
        max_length=200,
        verbose_name=_("نام رویداد")
    )
    properties = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("ویژگی‌ها")
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="analytics_events",
        verbose_name=_("کاربر")
    )
    session_id = models.CharField(
        max_length=100,
        blank=True,
        verbose_name=_("شناسه جلسه")
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        verbose_name=_("آدرس IP")
    )
    user_agent = models.TextField(
        blank=True,
        verbose_name=_("User Agent")
    )
    timestamp = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("زمان")
    )

    class Meta:
        verbose_name = _("رویداد تحلیل")
        verbose_name_plural = _("رویدادهای تحلیل")
        ordering = ["-timestamp"]
        indexes = [
            models.Index(fields=['event_type', 'timestamp']),
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['timestamp']),
        ]

    def __str__(self):
        return f"{self.event_name} - {self.timestamp}"


class AnalyticsSession(models.Model):
    """مدل جلسه تحلیل"""
    session_id = models.CharField(
        max_length=100,
        unique=True,
        verbose_name=_("شناسه جلسه")
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="analytics_sessions",
        verbose_name=_("کاربر")
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        verbose_name=_("آدرس IP")
    )
    user_agent = models.TextField(
        blank=True,
        verbose_name=_("User Agent")
    )
    referrer = models.URLField(
        blank=True,
        verbose_name=_("مرجع")
    )
    started_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("زمان شروع")
    )
    ended_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("زمان پایان")
    )
    duration = models.DurationField(
        null=True,
        blank=True,
        verbose_name=_("مدت زمان")
    )
    page_views = models.PositiveIntegerField(
        default=0,
        verbose_name=_("تعداد مشاهده صفحات")
    )
    events_count = models.PositiveIntegerField(
        default=0,
        verbose_name=_("تعداد رویدادها")
    )

    class Meta:
        verbose_name = _("جلسه تحلیل")
        verbose_name_plural = _("جلسات تحلیل")
        ordering = ["-started_at"]

    def __str__(self):
        return f"Session {self.session_id} - {self.started_at}"

    def save(self, *args, **kwargs):
        if self.ended_at and self.started_at:
            self.duration = self.ended_at - self.started_at
        super().save(*args, **kwargs)
