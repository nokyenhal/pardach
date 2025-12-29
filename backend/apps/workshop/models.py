 # apps/workshop/models.py
from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError

# اگر مسیر ماژول setdesign متفاوت است، این ایمپورت را با مسیر خودتان عوض کنید.
from apps.template_app.setdesign.models import SetDesign
from apps.authentication.models import CustomUser
# Business model is defined in this file below
from .validators import (
    validate_process_sequence, validate_stage_assignment, 
    validate_work_order_notes, validate_process_meta, validate_task_meta
)

# Constants for choices
ORDER_TYPE_CHOICES = [
    ('print', _('چاپ')),
    ('sublimation', _('سابلیمیشن')),
    ('embroidery', _('گلدوزی')),
    ('laser_engrave', _('حکاکی لیزری')),
    ('custom', _('سفارشی')),
]

PRINT_STAGE_CHOICES = [
    ('setdesign', _('ست‌بندی')),
    ('paper_print', _('چاپ روی کاغذ')),
    ('heat_press', _('پرس حرارتی')),
    ('manual_print', _('چاپ دستی')),
    ('laser_engrave', _('حکاکی لیزری')),
    ('qc', _('کنترل کیفیت')),
    ('pack', _('بسته‌بندی')),
]

PROCESS_STATUS_CHOICES = [
    ('pending', _('در انتظار')),
    ('in_progress', _('در حال انجام')),
    ('completed', _('تکمیل شده')),
    ('failed', _('ناموفق')),
    ('cancelled', _('لغو شده')),
]

EMPLOYEE_ROLE_CHOICES = [
    ('set_designer', _('ست‌بندی‌کار')),
    ('printer', _('چاپ‌کار')),
    ('heat_press_operator', _('اپراتور پرس حرارتی')),
    ('laser_operator', _('اپراتور لیزر')),
    ('qc_inspector', _('کنترل کیفیت')),
    ('packer', _('بسته‌بندی‌کار')),
    ('courier', _('پیک')),
    ('manager', _('مدیر')),
]

class Business(models.Model):
    """
    مدل کسب‌وکار/سازمان که می‌تواند چندین کاربر داشته باشد
    """
    name = models.CharField(max_length=200, verbose_name=_("نام کسب‌وکار"))
    code = models.SlugField(max_length=60, unique=True, verbose_name=_("کد کسب‌وکار"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    address = models.TextField(blank=True, verbose_name=_("آدرس"))
    phone = models.CharField(max_length=20, blank=True, verbose_name=_("تلفن"))
    email = models.EmailField(blank=True, verbose_name=_("ایمیل"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        verbose_name = _("کسب‌وکار")
        verbose_name_plural = _("کسب‌وکارها")
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.code})"

class BusinessUser(models.Model):
    """
    رابطه کاربران با کسب‌وکارها و نقش‌هایشان
    """
    PAYMENT_TYPE_CHOICES = [
        ('percent', _('درصدی')),
        ('monthly', _('ماهیانه')),
        ('per_task', _('به ازای هر تسک')),
    ]
    
    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="employees", verbose_name=_("کسب‌وکار"))
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="business_roles", verbose_name=_("کاربر"))
    role = models.CharField(max_length=32, choices=EMPLOYEE_ROLE_CHOICES, verbose_name=_("نقش"))
    payment_type = models.CharField(max_length=16, choices=PAYMENT_TYPE_CHOICES, default='percent', verbose_name=_("نوع پرداخت"))
    payment_rate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, verbose_name=_("نرخ پرداخت"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    joined_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ عضویت"))

    class Meta:
        unique_together = [("business", "user", "role")]
        verbose_name = _("عضو کسب‌وکار")
        verbose_name_plural = _("اعضای کسب‌وکار")

    def __str__(self):
        return f"{self.user} @ {self.business} [{self.get_role_display()}]"

class Workshop(models.Model):
    name = models.CharField(max_length=120, unique=True, verbose_name="نام کارگاه")
    code = models.SlugField(max_length=60, unique=True, verbose_name="کد کارگاه")
    description = models.TextField(blank=True, verbose_name="توضیحات")
    is_active = models.BooleanField(default=True, verbose_name="فعال")

    class Meta:
        verbose_name = "کارگاه"
        verbose_name_plural = "کارگاه‌ها"

    def __str__(self):
        return f"{self.name} ({self.code})"

class WorkshopStaff(models.Model):
    ROLE = [
        ("manager", "مدیر کارگاه"),
        ("operator", "اپراتور چاپ"),
        ("cutter", "برش‌کار"),
        ("qc", "کنترل کیفیت"),
        ("packer", "بسته‌بندی"),
    ]
    workshop = models.ForeignKey(Workshop, on_delete=models.CASCADE, related_name="staff", verbose_name="کارگاه")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="workshop_roles", verbose_name="کاربر")
    role = models.CharField(max_length=24, choices=ROLE, verbose_name="نقش")
    is_active = models.BooleanField(default=True, verbose_name="فعال")

    class Meta:
        unique_together = [("workshop", "user", "role")]
        verbose_name = "عضو کارگاه"
        verbose_name_plural = "اعضای کارگاه"

    def __str__(self):
        return f"{self.user} @ {self.workshop} [{self.role}]"

class WorkOrder(models.Model):
    """
    سفارش کارِ تولیدی که به کارگاه ارجاع می‌شود.
    می‌تواند از روی SetDesign (پس از approve/done) و/یا Order (پس از پرداخت) ساخته شود.
    """
    STATUS = [
        ("pending", "در انتظار"),
        ("in_progress", "در حال تولید"),
        ("printed", "چاپ شده"),
        ("delivered", "تحویل داده شده"),
        ("cancelled", "لغو شده"),
    ]
    workshop = models.ForeignKey(Workshop, on_delete=models.PROTECT, related_name="work_orders", verbose_name="کارگاه")
    set_design = models.ForeignKey(SetDesign, on_delete=models.PROTECT, related_name="work_orders", null=True, blank=True, verbose_name="ست دیزاین")
    order = models.OneToOneField("orders.Order", on_delete=models.CASCADE, related_name="work_order", null=True, blank=True, verbose_name="سفارش")

    # New fields for enhanced functionality
    order_type = models.CharField(max_length=32, choices=ORDER_TYPE_CHOICES, default='print', verbose_name=_("نوع سفارش"))
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="customer_orders", verbose_name=_("مشتری"))
    business_customer = models.ForeignKey(Business, on_delete=models.SET_NULL, null=True, blank=True, related_name="business_orders", verbose_name=_("مشتری کسب‌وکار"))

    title = models.CharField(max_length=200, blank=True, verbose_name="عنوان")
    status = models.CharField(max_length=20, choices=STATUS, default="pending", verbose_name="وضعیت")
    priority = models.PositiveIntegerField(default=100, verbose_name="اولویت")  # عدد کمتر = اولویت بالاتر
    due_date = models.DateField(null=True, blank=True, verbose_name="تاریخ سررسید")
    notes = models.JSONField(default=dict, blank=True, verbose_name=_("یادداشت‌ها و داده‌های ویزارد"))
    assigned_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ اختصاص")
    printed_at = models.DateTimeField(null=True, blank=True, verbose_name="تاریخ چاپ")
    delivered_at = models.DateTimeField(null=True, blank=True, verbose_name="تاریخ تحویل")

    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="+", verbose_name="ایجاد شده توسط")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="تاریخ بروزرسانی")

    class Meta:
        ordering = ["status", "priority", "-id"]
        verbose_name = "سفارش کار"
        verbose_name_plural = "سفارشات کار"
        indexes = [
            models.Index(fields=['status', 'priority', 'due_date'], name='wo_status_priority_due_idx'),
            models.Index(fields=['order_type', 'status'], name='wo_order_type_status_idx'),
            models.Index(fields=['customer', 'status'], name='wo_customer_status_idx'),
            models.Index(fields=['business_customer', 'status'], name='wo_business_cust_status_idx'),
        ]

    def clean(self):
        super().clean()
        if self.notes:
            validate_work_order_notes(self.notes)

    def __str__(self):
        return f"WO#{self.id} [{self.status}]"

class PrintProcess(models.Model):
    """
    مدل مرحله‌های چاپ و برونسپاری برای WorkOrder
    """
    work_order = models.ForeignKey(WorkOrder, on_delete=models.CASCADE, related_name='processes', verbose_name=_("سفارش کار"))
    stage = models.CharField(max_length=32, choices=PRINT_STAGE_CHOICES, verbose_name=_("مرحله"))
    business_responsible = models.ForeignKey(Business, on_delete=models.SET_NULL, null=True, blank=True, related_name="responsible_processes", verbose_name=_("کسب‌وکار مسئول"))
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="assigned_processes", verbose_name=_("واگذار شده به"))
    status = models.CharField(max_length=20, choices=PROCESS_STATUS_CHOICES, default='pending', verbose_name=_("وضعیت"))
    input_file = models.FileField(upload_to="workshop/processes/input/", null=True, blank=True, verbose_name=_("فایل ورودی"))
    output_file = models.FileField(upload_to="workshop/processes/output/", null=True, blank=True, verbose_name=_("فایل خروجی"))
    meta = models.JSONField(default=dict, blank=True, verbose_name=_("پارامترهای مرحله"))  # رکب/تکرار/گپ و ...
    order_index = models.PositiveIntegerField(default=0, verbose_name=_("ترتیب"))
    started_at = models.DateTimeField(null=True, blank=True, verbose_name=_("شروع شده در"))
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name=_("تکمیل شده در"))
    notes = models.TextField(blank=True, verbose_name=_("یادداشت‌ها"))

    class Meta:
        unique_together = [("work_order", "stage", "order_index")]
        verbose_name = _("فرایند چاپ")
        verbose_name_plural = _("فرایندهای چاپ")
        ordering = ['order_index', 'id']
        indexes = [
            models.Index(fields=['work_order', 'stage', 'status'], name='pp_workorder_stage_status_idx'),
            models.Index(fields=['business_responsible', 'status'], name='pp_business_resp_status_idx'),
            models.Index(fields=['assigned_to', 'status'], name='pp_assigned_to_status_idx'),
        ]

    def clean(self):
        super().clean()
        if self.work_order and self.stage and self.order_index is not None:
            validate_process_sequence(self.work_order, self.stage, self.order_index)
        
        if self.stage and (self.assigned_to or self.business_responsible):
            validate_stage_assignment(self.stage, self.assigned_to, self.business_responsible)
        
        if self.meta and self.stage:
            validate_process_meta(self.meta, self.stage)

    def __str__(self):
        return f"{self.work_order} - {self.get_stage_display()} [{self.get_status_display()}]"

class Task(models.Model):
    """
    تسک‌های اجرایی درون WorkOrder (مثلاً چاپ، برش، QC، بسته‌بندی).
    """
    STATUS = [
        ("todo", "در انتظار"),
        ("doing", "در حال انجام"),
        ("hold", "متوقف"),
        ("done", "انجام‌شده"),
        ("fail", "ناموفق"),
    ]
    work_order = models.ForeignKey(WorkOrder, on_delete=models.CASCADE, related_name="tasks", verbose_name="سفارش کار")
    section = models.ForeignKey("orders.OrderSection", on_delete=models.CASCADE, null=True, blank=True, verbose_name="بخش سفارش")
    name = models.CharField(max_length=120, verbose_name="نام تسک")
    description = models.TextField(blank=True, verbose_name="توضیحات")
    stage = models.CharField(max_length=32, choices=PRINT_STAGE_CHOICES, blank=True, verbose_name=_("مرحله"))  # Aligned with PRINT_STAGE_CHOICES
    status = models.CharField(max_length=16, choices=STATUS, default="todo", verbose_name="وضعیت")
    completed = models.BooleanField(default=False, verbose_name="تکمیل شده")
    assigned_to = models.ForeignKey(WorkshopStaff, on_delete=models.SET_NULL, null=True, blank=True, related_name="tasks", verbose_name="واگذار شده به")
    order_index = models.PositiveIntegerField(default=0, verbose_name="ترتیب")
    started_at = models.DateTimeField(null=True, blank=True, verbose_name="شروع شده در")
    finished_at = models.DateTimeField(null=True, blank=True, verbose_name="تمام شده در")
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name="تکمیل شده در")
    notes = models.TextField(blank=True, verbose_name="یادداشت‌ها")
    meta = models.JSONField(default=dict, blank=True, verbose_name=_("داده‌های اضافی تسک"))

    class Meta:
        ordering = ["order_index", "id"]
        verbose_name = "تسک"
        verbose_name_plural = "تسک‌ها"
        indexes = [
            models.Index(fields=['work_order', 'stage', 'status'], name='task_wo_stage_status_idx'),
            models.Index(fields=['assigned_to', 'status'], name='task_assigned_to_status_idx'),
            models.Index(fields=['status', 'order_index'], name='task_status_order_idx'),
        ]

    def clean(self):
        super().clean()
        if self.meta and self.stage:
            validate_task_meta(self.meta, self.stage)

    def __str__(self):
        return f"Task#{self.id}: {self.name} [{self.status}]"

def workshop_upload_path(instance, filename):
    return f"workshop/files/wo_{instance.work_order_id}/{filename}"

class TaskFile(models.Model):
    """
    فایل‌های مرتبط با تسک (خروجی چاپ، عکس QC، فرم امضا و ...).
    """
    KIND_CHOICES = [
        ('input', _('ورودی')),
        ('output', _('خروجی')),
        ('preview', _('پیش‌نمایش')),
        ('qc_photo', _('عکس کنترل کیفیت')),
        ('document', _('سند')),
        ('template', _('قالب')),
    ]
    
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name="files", verbose_name="تسک")
    kind = models.CharField(max_length=32, choices=KIND_CHOICES, default='output', verbose_name=_("نوع فایل"))
    file = models.FileField(upload_to=workshop_upload_path, verbose_name="فایل")
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, verbose_name="آپلود شده توسط")
    uploaded_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ آپلود")
    note = models.CharField(max_length=200, blank=True, verbose_name="یادداشت")

    class Meta:
        verbose_name = "فایل تسک"
        verbose_name_plural = "فایل‌های تسک"

    def __str__(self):
        return f"{self.task} - {self.kind}"

class TaskReport(models.Model):
    """
    گزارش متنی/کمی برای هر تسک (مصرف مواد، زمان صرف‌شده، خطاها).
    """
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name="reports", verbose_name="تسک")
    content = models.TextField(verbose_name="محتوای گزارش")
    metrics = models.JSONField(default=dict, blank=True, verbose_name="متریک‌ها")  # {"ink_ml":10, "waste":2, ...}
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, verbose_name="ایجاد شده توسط")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")

    class Meta:
        verbose_name = "گزارش تسک"
        verbose_name_plural = "گزارش‌های تسک"

    def __str__(self):
        return f"{self.task} - گزارش"


class Customer(models.Model):
    """
    مدل مشتریان کارگاه
    """
    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="customers", verbose_name="کارگاه")
    name = models.CharField(max_length=255, verbose_name="نام")
    phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="تلفن")
    email = models.EmailField(blank=True, null=True, verbose_name="ایمیل")
    notes = models.TextField(blank=True, null=True, verbose_name="یادداشت")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="تاریخ به‌روزرسانی")

    class Meta:
        verbose_name = "مشتری"
        verbose_name_plural = "مشتریان"
        unique_together = [['business', 'phone'], ['business', 'email']]
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.business.name})"