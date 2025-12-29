"""
مدل‌های سیستم تسویه و تخصیص پرداخت
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from decimal import Decimal

User = get_user_model()


class PaymentAllocation(models.Model):
    """مدل تخصیص پرداخت بین کارگاه، ست‌بند و مالک"""
    
    ALLOCATION_TYPES = [
        ('workshop', _('کارگاه')),
        ('designer', _('ست‌بند')),
        ('platform', _('پلتفرم')),
        ('tax', _('مالیات')),
        ('commission', _('کمیسیون')),
    ]
    
    payment = models.ForeignKey(
        'payments.Payment',
        on_delete=models.CASCADE,
        related_name='allocations',
        verbose_name=_("پرداخت")
    )
    allocation_type = models.CharField(
        max_length=20,
        choices=ALLOCATION_TYPES,
        verbose_name=_("نوع تخصیص")
    )
    recipient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='payment_allocations',
        verbose_name=_("دریافت‌کننده")
    )
    business = models.ForeignKey(
        'workshop.Business',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='payment_allocations',
        verbose_name=_("کسب‌وکار")
    )
    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name=_("مبلغ")
    )
    percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name=_("درصد")
    )
    status = models.CharField(
        max_length=20,
        choices=[
            ('pending', _('در انتظار')),
            ('paid', _('پرداخت شده')),
            ('cancelled', _('لغو شده')),
        ],
        default='pending',
        verbose_name=_("وضعیت")
    )
    paid_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ پرداخت")
    )
    notes = models.TextField(
        blank=True,
        verbose_name=_("یادداشت‌ها")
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
        verbose_name = _("تخصیص پرداخت")
        verbose_name_plural = _("تخصیص‌های پرداخت")
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_allocation_type_display()} - {self.amount} تومان"


class Settlement(models.Model):
    """مدل تسویه‌نامه"""
    
    SETTLEMENT_TYPES = [
        ('daily', _('روزانه')),
        ('weekly', _('هفتگی')),
        ('monthly', _('ماهانه')),
        ('manual', _('دستی')),
    ]
    
    SETTLEMENT_STATUS = [
        ('pending', _('در انتظار')),
        ('processing', _('در حال پردازش')),
        ('completed', _('تکمیل شده')),
        ('cancelled', _('لغو شده')),
    ]
    
    settlement_type = models.CharField(
        max_length=20,
        choices=SETTLEMENT_TYPES,
        verbose_name=_("نوع تسویه")
    )
    business = models.ForeignKey(
        'workshop.Business',
        on_delete=models.CASCADE,
        related_name='settlements',
        verbose_name=_("کسب‌وکار")
    )
    period_start = models.DateField(
        verbose_name=_("شروع دوره")
    )
    period_end = models.DateField(
        verbose_name=_("پایان دوره")
    )
    total_amount = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal('0'),
        verbose_name=_("مبلغ کل")
    )
    workshop_amount = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal('0'),
        verbose_name=_("سهم کارگاه")
    )
    designer_amount = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal('0'),
        verbose_name=_("سهم ست‌بند")
    )
    platform_amount = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal('0'),
        verbose_name=_("سهم پلتفرم")
    )
    status = models.CharField(
        max_length=20,
        choices=SETTLEMENT_STATUS,
        default='pending',
        verbose_name=_("وضعیت")
    )
    processed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='processed_settlements',
        verbose_name=_("پردازش‌کننده")
    )
    processed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ پردازش")
    )
    notes = models.TextField(
        blank=True,
        verbose_name=_("یادداشت‌ها")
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
        verbose_name = _("تسویه‌نامه")
        verbose_name_plural = _("تسویه‌نامه‌ها")
        ordering = ['-created_at']
        unique_together = ['business', 'period_start', 'period_end']

    def __str__(self):
        return f"تسویه {self.business.name} - {self.period_start} تا {self.period_end}"

    def calculate_amounts(self):
        """محاسبه مبالغ تسویه"""
        from apps.payments.models import Payment
        from apps.workshop.models import BusinessUser
        
        # دریافت پرداخت‌های موفق در دوره
        payments = Payment.objects.filter(
            order__business=self.business,
            status='success',
            paid_at__date__range=[self.period_start, self.period_end]
        )
        
        total_amount = sum(payment.amount for payment in payments)
        self.total_amount = total_amount
        
        # محاسبه سهم‌ها بر اساس نرخ‌های تعریف شده
        try:
            business_members = BusinessUser.objects.filter(business=self.business)
            
            workshop_rate = 0
            designer_rate = 0
            
            for member in business_members:
                if member.role == 'manager' and member.payment_type == 'percent':
                    workshop_rate = member.payment_rate or 70  # پیش‌فرض 70%
                elif member.role == 'set_designer' and member.payment_type == 'percent':
                    designer_rate = member.payment_rate or 20  # پیش‌فرض 20%
            
            # محاسبه مبالغ
            self.workshop_amount = total_amount * (workshop_rate / 100)
            self.designer_amount = total_amount * (designer_rate / 100)
            self.platform_amount = total_amount - self.workshop_amount - self.designer_amount
            
        except Exception as e:
            # در صورت خطا، از نرخ‌های پیش‌فرض استفاده کن
            self.workshop_amount = total_amount * Decimal('0.70')
            self.designer_amount = total_amount * Decimal('0.20')
            self.platform_amount = total_amount * Decimal('0.10')
        
        self.save()


class SettlementItem(models.Model):
    """مدل آیتم‌های تسویه‌نامه"""
    
    settlement = models.ForeignKey(
        Settlement,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name=_("تسویه‌نامه")
    )
    payment_allocation = models.ForeignKey(
        PaymentAllocation,
        on_delete=models.CASCADE,
        related_name='settlement_items',
        verbose_name=_("تخصیص پرداخت")
    )
    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name=_("مبلغ")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("آیتم تسویه")
        verbose_name_plural = _("آیتم‌های تسویه")
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.settlement} - {self.amount} تومان"
