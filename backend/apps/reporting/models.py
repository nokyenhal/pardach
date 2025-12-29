"""
مدل‌های سیستم گزارش‌گیری
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()


class ReportType(models.TextChoices):
    """نوع گزارش"""
    SALES = "sales", _("فروش")
    ORDERS = "orders", _("سفارشات")
    CUSTOMERS = "customers", _("مشتریان")
    PAYMENTS = "payments", _("پرداخت‌ها")
    INVENTORY = "inventory", _("موجودی")
    PERFORMANCE = "performance", _("عملکرد")
    FINANCIAL = "financial", _("مالی")
    COMMUNICATION = "communication", _("ارتباطات")
    WORKSHOP = "workshop", _("کارگاه")
    CUSTOM = "custom", _("سفارشی")


class ReportFormat(models.TextChoices):
    """فرمت گزارش"""
    PDF = "pdf", _("PDF")
    EXCEL = "excel", _("Excel")
    CSV = "csv", _("CSV")
    JSON = "json", _("JSON")
    HTML = "html", _("HTML")


class ReportStatus(models.TextChoices):
    """وضعیت گزارش"""
    PENDING = "pending", _("در انتظار")
    PROCESSING = "processing", _("در حال پردازش")
    COMPLETED = "completed", _("تکمیل شده")
    FAILED = "failed", _("ناموفق")
    CANCELLED = "cancelled", _("لغو شده")


class Report(models.Model):
    """مدل گزارش"""
    id = models.CharField(max_length=20, primary_key=True, editable=False)
    name = models.CharField(
        max_length=200,
        verbose_name=_("نام گزارش")
    )
    description = models.TextField(
        blank=True,
        verbose_name=_("توضیحات")
    )
    type = models.CharField(
        max_length=20,
        choices=ReportType.choices,
        verbose_name=_("نوع گزارش")
    )
    format = models.CharField(
        max_length=10,
        choices=ReportFormat.choices,
        default=ReportFormat.PDF,
        verbose_name=_("فرمت")
    )
    status = models.CharField(
        max_length=20,
        choices=ReportStatus.choices,
        default=ReportStatus.PENDING,
        verbose_name=_("وضعیت")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="created_reports",
        verbose_name=_("ایجادکننده")
    )
    parameters = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("پارامترها")
    )
    filters = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("فیلترها")
    )
    data = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("داده‌ها")
    )
    file_path = models.CharField(
        max_length=500,
        blank=True,
        verbose_name=_("مسیر فایل")
    )
    file_size = models.BigIntegerField(
        null=True,
        blank=True,
        verbose_name=_("حجم فایل")
    )
    error_message = models.TextField(
        blank=True,
        verbose_name=_("پیام خطا")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_("تاریخ بروزرسانی")
    )
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ تکمیل")
    )

    class Meta:
        verbose_name = _("گزارش")
        verbose_name_plural = _("گزارش‌ها")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.get_type_display()}"

    def save(self, *args, **kwargs):
        if not self.id:
            self.id = self.generate_id()
        super().save(*args, **kwargs)

    def generate_id(self):
        """تولید شناسه یکتا"""
        import uuid
        return f"RPT-{uuid.uuid4().hex[:8].upper()}"


class ReportTemplate(models.Model):
    """الگوی گزارش"""
    name = models.CharField(
        max_length=200,
        verbose_name=_("نام الگو")
    )
    description = models.TextField(
        blank=True,
        verbose_name=_("توضیحات")
    )
    type = models.CharField(
        max_length=20,
        choices=ReportType.choices,
        verbose_name=_("نوع گزارش")
    )
    format = models.CharField(
        max_length=10,
        choices=ReportFormat.choices,
        default=ReportFormat.PDF,
        verbose_name=_("فرمت")
    )
    template_config = models.JSONField(
        default=dict,
        verbose_name=_("پیکربندی الگو")
    )
    default_parameters = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("پارامترهای پیش‌فرض")
    )
    default_filters = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("فیلترهای پیش‌فرض")
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("فعال")
    )
    is_public = models.BooleanField(
        default=False,
        verbose_name=_("عمومی")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="created_report_templates",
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
        verbose_name = _("الگوی گزارش")
        verbose_name_plural = _("الگوهای گزارش")
        ordering = ["name"]

    def __str__(self):
        return self.name


class ReportSchedule(models.Model):
    """زمان‌بندی گزارش"""
    FREQUENCY_CHOICES = [
        ('daily', _('روزانه')),
        ('weekly', _('هفتگی')),
        ('monthly', _('ماهانه')),
        ('quarterly', _('فصلی')),
        ('yearly', _('سالانه')),
        ('custom', _('سفارشی')),
    ]

    name = models.CharField(
        max_length=200,
        verbose_name=_("نام زمان‌بندی")
    )
    template = models.ForeignKey(
        ReportTemplate,
        on_delete=models.CASCADE,
        related_name="schedules",
        verbose_name=_("الگو")
    )
    frequency = models.CharField(
        max_length=20,
        choices=FREQUENCY_CHOICES,
        verbose_name=_("فرکانس")
    )
    cron_expression = models.CharField(
        max_length=100,
        blank=True,
        verbose_name=_("عبارت Cron")
    )
    parameters = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("پارامترها")
    )
    filters = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("فیلترها")
    )
    recipients = models.JSONField(
        default=list,
        blank=True,
        verbose_name=_("گیرندگان")
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("فعال")
    )
    last_run = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("آخرین اجرا")
    )
    next_run = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("اجرای بعدی")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="created_report_schedules",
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
        verbose_name = _("زمان‌بندی گزارش")
        verbose_name_plural = _("زمان‌بندی‌های گزارش")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.get_frequency_display()}"


class ReportAccess(models.Model):
    """دسترسی به گزارش"""
    report = models.ForeignKey(
        Report,
        on_delete=models.CASCADE,
        related_name="accesses",
        verbose_name=_("گزارش")
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="report_accesses",
        verbose_name=_("کاربر")
    )
    can_view = models.BooleanField(
        default=True,
        verbose_name=_("می‌تواند مشاهده کند")
    )
    can_download = models.BooleanField(
        default=True,
        verbose_name=_("می‌تواند دانلود کند")
    )
    can_share = models.BooleanField(
        default=False,
        verbose_name=_("می‌تواند اشتراک‌گذاری کند")
    )
    granted_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="granted_report_accesses",
        verbose_name=_("اعطاکننده")
    )
    granted_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ اعطا")
    )
    expires_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ انقضا")
    )

    class Meta:
        verbose_name = _("دسترسی گزارش")
        verbose_name_plural = _("دسترسی‌های گزارش")
        unique_together = ["report", "user"]

    def __str__(self):
        return f"{self.user.username} - {self.report.name}"


class ReportShare(models.Model):
    """اشتراک‌گذاری گزارش"""
    report = models.ForeignKey(
        Report,
        on_delete=models.CASCADE,
        related_name="shares",
        verbose_name=_("گزارش")
    )
    shared_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="shared_reports",
        verbose_name=_("اشتراک‌گذار")
    )
    shared_with = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="received_reports",
        verbose_name=_("اشتراک‌گیرنده")
    )
    message = models.TextField(
        blank=True,
        verbose_name=_("پیام")
    )
    can_download = models.BooleanField(
        default=True,
        verbose_name=_("می‌تواند دانلود کند")
    )
    expires_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ انقضا")
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("فعال")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("اشتراک گزارش")
        verbose_name_plural = _("اشتراک‌های گزارش")
        unique_together = ["report", "shared_with"]

    def __str__(self):
        return f"{self.report.name} - {self.shared_with.username}"


class ReportLog(models.Model):
    """لاگ گزارش‌ها"""
    report = models.ForeignKey(
        Report,
        on_delete=models.CASCADE,
        related_name="logs",
        verbose_name=_("گزارش")
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="report_logs",
        verbose_name=_("کاربر")
    )
    action = models.CharField(
        max_length=50,
        verbose_name=_("عمل")
    )
    details = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("جزئیات")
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
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("لاگ گزارش")
        verbose_name_plural = _("لاگ‌های گزارش")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.report.name} - {self.action} - {self.user.username}"
