from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
import os
from django.core.files.storage import default_storage
from apps.shared.constants import OrderStatuses, SetDesignStatuses


def customer_upload_path(instance, filename):
    """مسیر آپلود فایل مشتری"""
    return f"customer_uploads/order_{instance.order.id}/{filename}"


def designer_output_path(instance, filename):
    """مسیر خروجی طراح"""
    return f"designer_outputs/order_{instance.order.id}/{filename}"


def design_preview_path(instance, filename):
    """مسیر پیش‌نمایش طرح"""
    return f"previews/design_{instance.id}/{filename}"


class Order(models.Model):
    """مدل سفارش"""
    ORDER_STATUS_CHOICES = OrderStatuses.CHOICES
    
    ORDER_TYPE_CHOICES = [
        ('online', _('آنلاین')),
        ('onsite', _('حضوری')),
        ('phone', _('تلفنی')),
    ]
    
    CUSTOMER_APPROVAL_STATUS_CHOICES = [
        ('pending', _('در انتظار')),
        ('approved', _('تأیید شده')),
        ('rejected', _('رد شده')),
        ('needs_revision', _('نیاز به اصلاح')),
    ]
    
    PAYMENT_STATUS_CHOICES = [
        ('unpaid', _('پرداخت نشده')),
        ('partial', _('پرداخت جزئی')),
        ('paid', _('پرداخت شده')),
    ]

    customer = models.ForeignKey('authentication.CustomUser', on_delete=models.PROTECT, related_name='orders', verbose_name=_("مشتری"))
    template = models.ForeignKey('designs.Design', on_delete=models.PROTECT, null=True, blank=True, related_name='orders', verbose_name=_("قالب"))
    status = models.CharField(max_length=30, choices=ORDER_STATUS_CHOICES, default=OrderStatuses.DRAFT, verbose_name=_("وضعیت"))
    order_type = models.CharField(max_length=10, choices=ORDER_TYPE_CHOICES, default='online', verbose_name=_("نوع سفارش"))
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name=_("مبلغ کل"))
    notes = models.TextField(blank=True, verbose_name=_("یادداشت‌ها"))
    assigned_designer = models.ForeignKey('authentication.CustomUser', on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_orders', verbose_name=_("طراح اختصاص‌یافته"))
    business = models.ForeignKey('workshop.Business', on_delete=models.SET_NULL, null=True, blank=True, related_name='orders', verbose_name=_("کسب‌وکار"))
    due_date = models.DateTimeField(null=True, blank=True, verbose_name=_("تاریخ تحویل"))
    customer_approval_status = models.CharField(max_length=20, choices=CUSTOMER_APPROVAL_STATUS_CHOICES, default='pending', verbose_name=_("وضعیت تأیید مشتری"))
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='unpaid', verbose_name=_("وضعیت پرداخت"))
    final_file = models.FileField(upload_to='orders/final_files/', null=True, blank=True, verbose_name=_("فایل نهایی"))
    set_design = models.OneToOneField('setdesign.SetDesign', on_delete=models.SET_NULL, null=True, blank=True, related_name='order', verbose_name=_("ست‌بندی"))
    user_template = models.ForeignKey('placement.UserTemplate', on_delete=models.SET_NULL, null=True, blank=True, related_name='orders', verbose_name=_("قالب کاربر"))
    original_order = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='reorders', verbose_name=_("سفارش اصلی"))
    is_reorder = models.BooleanField(default=False, verbose_name=_("بازسفارش"))
    reorder_reason = models.TextField(blank=True, verbose_name=_("دلیل بازسفارش"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))
    
    class Meta:
        verbose_name = _("سفارش")
        verbose_name_plural = _("سفارشات")
        ordering = ['-created_at']
    
    def __str__(self):
        return f"سفارش #{self.id} - {self.customer.username}"
    
    def calculate_total_amount(self):
        """محاسبه مبلغ کل سفارش"""
        total = 0
        for section in self.sections.all():
            for size in section.sizes.all():
                total += size.price * size.quantity
        self.total_amount = total
        return total
    
    def update_payment_status(self):
        """بروزرسانی وضعیت پرداخت بر اساس پرداخت‌های انجام شده"""
        from apps.payments.models import Payment
        
        total_paid = Payment.objects.filter(
            order=self, 
            status='success'
        ).aggregate(
            total=models.Sum('amount')
        )['total'] or 0
        
        if total_paid == 0:
            self.payment_status = 'unpaid'
        elif total_paid < self.total_amount:
            self.payment_status = 'partial'
        else:
            self.payment_status = 'paid'
        
        self.save(update_fields=['payment_status'])
    
    def create_reorder(self, customer=None, reason='', new_measurements=None):
        """ایجاد بازسفارش از این سفارش"""
        if not self.set_design or self.set_design.status != SetDesignStatuses.APPROVED:
            raise ValueError("فقط سفارشات تأیید شده قابل بازسفارش هستند")
        
        # ایجاد سفارش جدید
        reorder = Order.objects.create(
            customer=customer or self.customer,
            template=self.template,
            status=OrderStatuses.SUBMITTED,
            order_type=self.order_type,
            total_amount=self.total_amount,
            notes=f"بازسفارش سفارش #{self.id}",
            business=self.business,
            original_order=self,
            is_reorder=True,
            reorder_reason=reason,
            # استفاده از همان ست‌بندی تأیید شده
            set_design=self.set_design,
            user_template=self.user_template
        )
        
        # کپی کردن بخش‌ها و اندازه‌ها
        for section in self.sections.all():
            new_section = OrderSection.objects.create(
                order=reorder,
                design=section.design,
                location=section.location,
                color=section.color,
                notes=section.notes,
                customer_reference_image=section.customer_reference_image,
                final_design_file=section.final_design_file
            )
            
            for size in section.sizes.all():
                OrderSectionSize.objects.create(
                    section=new_section,
                    size=size.size,
                    quantity=size.quantity,
                    price=size.price
                )
        
        # اگر اندازه‌های جدید ارائه شده، بروزرسانی کن
        if new_measurements and self.user_template:
            from apps.template_app.placement.models import UserTemplate
            new_user_template = UserTemplate.objects.create(
                template=self.user_template.template,
                user=reorder.customer,
                measurements=new_measurements,
                status='editing'
            )
            reorder.user_template = new_user_template
            reorder.save()
        
        return reorder


class PrintLocation(models.Model):
    """مدل موقعیت چاپ"""
    name = models.CharField(max_length=100, verbose_name=_("نام موقعیت"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    
    class Meta:
        verbose_name = _("موقعیت چاپ")
        verbose_name_plural = _("موقعیت‌های چاپ")
    
    def __str__(self):
        return self.name


class OrderSection(models.Model):
    """مدل بخش سفارش"""
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='sections', verbose_name=_("سفارش"))
    design = models.ForeignKey('designs.Design', on_delete=models.CASCADE, null=True, blank=True, verbose_name=_("طرح"))
    location = models.ForeignKey(PrintLocation, on_delete=models.CASCADE, verbose_name=_("موقعیت چاپ"))
    color = models.CharField(max_length=50, verbose_name=_("رنگ پارچه"))
    notes = models.TextField(blank=True, verbose_name=_("یادداشت‌ها"))
    customer_reference_image = models.FileField(
        upload_to=customer_upload_path, 
        null=True, 
        blank=True, 
        verbose_name=_("تصویر مرجع مشتری")
    )
    final_design_file = models.FileField(
        upload_to=designer_output_path, 
        null=True, 
        blank=True, 
        verbose_name=_("فایل نهایی طراح")
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))
    
    class Meta:
        verbose_name = _("بخش سفارش")
        verbose_name_plural = _("بخش‌های سفارش")
    
    def __str__(self):
        return f"بخش {self.location.name} - سفارش #{self.order.id}"


class OrderSectionSize(models.Model):
    """مدل اندازه بخش سفارش"""
    section = models.ForeignKey(OrderSection, on_delete=models.CASCADE, related_name='sizes', verbose_name=_("بخش"))
    size = models.CharField(max_length=10, verbose_name=_("اندازه"))  # e.g., M, L, XL
    quantity = models.PositiveIntegerField(verbose_name=_("تعداد"))
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name=_("قیمت"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    
    class Meta:
        verbose_name = _("اندازه بخش")
        verbose_name_plural = _("اندازه‌های بخش")
        unique_together = ['section', 'size']
    
    def __str__(self):
        return f"{self.section.location.name} - {self.size} - {self.quantity} عدد"


class FileAccessLog(models.Model):
    """مدل لاگ دسترسی به فایل‌ها"""
    file_path = models.CharField(max_length=500, verbose_name=_("مسیر فایل"))
    user = models.ForeignKey('authentication.CustomUser', on_delete=models.CASCADE, verbose_name=_("کاربر"))
    access_type = models.CharField(
        max_length=20,
        choices=[
            ('view', _('مشاهده')),
            ('download', _('دانلود')),
            ('upload', _('آپلود')),
            ('delete', _('حذف')),
        ],
        verbose_name=_("نوع دسترسی")
    )
    ip_address = models.GenericIPAddressField(verbose_name=_("آدرس IP"))
    user_agent = models.TextField(blank=True, verbose_name=_("User Agent"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ دسترسی"))
    
    class Meta:
        verbose_name = _("لاگ دسترسی فایل")
        verbose_name_plural = _("لاگ‌های دسترسی فایل")
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.access_type} - {self.file_path}"
