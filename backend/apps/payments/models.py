"""
مدل‌های سیستم پرداخت و مدیریت مالی
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from decimal import Decimal

User = get_user_model()


class PaymentMethod(models.TextChoices):
    ONLINE = "online", _("آنلاین")
    CASH = "cash", _("نقدی")
    BANK_TRANSFER = "bank_transfer", _("حواله بانکی")
    CHECK = "check", _("چک")


class PaymentStatus(models.TextChoices):
    PENDING = "pending", _("در انتظار")
    SUCCESS = "success", _("موفق")
    FAILED = "failed", _("ناموفق")
    CANCELLED = "cancelled", _("لغو شده")
    REFUNDED = "refunded", _("برگشت شده")


class PaymentGateway(models.TextChoices):
    ZARINPAL = "zarinpal", _("زرین‌پال")
    NEXTPAY = "nextpay", _("نکست‌پی")
    IDPAY = "idpay", _("آیدی‌پی")
    MELLAT = "mellat", _("ملت")


class Payment(models.Model):
    """مدل پرداخت"""
    order = models.ForeignKey(
        "orders.Order", 
        on_delete=models.CASCADE, 
        related_name="payments",
        verbose_name=_("سفارش")
    )
    payer = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name="payments_made",
        verbose_name=_("پرداخت‌کننده")
    )
    amount = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        verbose_name=_("مبلغ")
    )
    method = models.CharField(
        max_length=20,
        choices=PaymentMethod.choices,
        default=PaymentMethod.ONLINE,
        verbose_name=_("روش پرداخت")
    )
    status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
        verbose_name=_("وضعیت")
    )
    gateway = models.CharField(
        max_length=20,
        choices=PaymentGateway.choices,
        null=True,
        blank=True,
        verbose_name=_("درگاه پرداخت")
    )
    authority = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        verbose_name=_("کد مرجع درگاه")
    )
    ref_id = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        verbose_name=_("شناسه پیگیری")
    )
    transaction_id = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        verbose_name=_("شناسه تراکنش")
    )
    paid_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ پرداخت")
    )
    description = models.TextField(
        blank=True,
        verbose_name=_("توضیحات")
    )
    gateway_response = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("پاسخ درگاه")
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
        verbose_name = _("پرداخت")
        verbose_name_plural = _("پرداخت‌ها")
        ordering = ['-created_at']

    def __str__(self):
        return f"پرداخت #{self.id} - {self.amount} تومان"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # بروزرسانی وضعیت پرداخت سفارش
        self.order.update_payment_status()


class PaymentRefund(models.Model):
    """مدل برگشت پرداخت"""
    payment = models.ForeignKey(
        Payment,
        on_delete=models.CASCADE,
        related_name="refunds",
        verbose_name=_("پرداخت")
    )
    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name=_("مبلغ برگشت")
    )
    reason = models.TextField(
        verbose_name=_("دلیل برگشت")
    )
    status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
        verbose_name=_("وضعیت")
    )
    processed_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="refunds_processed",
        verbose_name=_("پردازش‌کننده")
    )
    processed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ پردازش")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("برگشت پرداخت")
        verbose_name_plural = _("برگشت‌های پرداخت")
        ordering = ['-created_at']

    def __str__(self):
        return f"برگشت #{self.id} - {self.amount} تومان"


class FinancialReport(models.Model):
    """مدل گزارش مالی"""
    REPORT_TYPES = [
        ('daily', _('روزانه')),
        ('weekly', _('هفتگی')),
        ('monthly', _('ماهانه')),
        ('yearly', _('سالانه')),
    ]

    report_type = models.CharField(
        max_length=20,
        choices=REPORT_TYPES,
        verbose_name=_("نوع گزارش")
    )
    period_start = models.DateField(
        verbose_name=_("شروع دوره")
    )
    period_end = models.DateField(
        verbose_name=_("پایان دوره")
    )
    total_revenue = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal('0'),
        verbose_name=_("کل درآمد")
    )
    total_payments = models.IntegerField(
        default=0,
        verbose_name=_("تعداد پرداخت‌ها")
    )
    successful_payments = models.IntegerField(
        default=0,
        verbose_name=_("پرداخت‌های موفق")
    )
    failed_payments = models.IntegerField(
        default=0,
        verbose_name=_("پرداخت‌های ناموفق")
    )
    data = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("داده‌های گزارش")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("گزارش مالی")
        verbose_name_plural = _("گزارش‌های مالی")
        ordering = ['-created_at']

    def __str__(self):
        return f"گزارش {self.get_report_type_display()} - {self.period_start} تا {self.period_end}"
