"""
ثابت‌ها و enum های مرکزی سیستم
"""
from django.utils.translation import gettext_lazy as _


class SystemRoles:
    """نقش‌های سیستم"""
    
    ADMIN = 'admin'
    BUSINESS_OWNER = 'business_owner'
    SET_DESIGNER = 'set_designer'
    CUSTOMER = 'customer'
    OPERATOR = 'operator'
    WORKSHOP_MANAGER = 'workshop_manager'
    WORKSHOP_OPERATOR = 'workshop_operator'
    PRINTER = 'printer'
    QC_INSPECTOR = 'qc_inspector'
    PACKER = 'packer'
    
    CHOICES = [
        (ADMIN, _('مدیر سیستم')),
        (BUSINESS_OWNER, _('مدیر کارگاه چاپ')),
        (SET_DESIGNER, _('ست‌بند')),
        (CUSTOMER, _('مشتری')),
        (OPERATOR, _('اپراتور')),
        (WORKSHOP_MANAGER, _('مدیر کارگاه')),
        (WORKSHOP_OPERATOR, _('اپراتور کارگاه')),
        (PRINTER, _('چاپ‌کار')),
        (QC_INSPECTOR, _('کنترل کیفیت')),
        (PACKER, _('بسته‌بندی‌کار')),
    ]
    
    # نقش‌های مدیریتی
    MANAGEMENT_ROLES = [ADMIN, BUSINESS_OWNER, WORKSHOP_MANAGER]
    
    # نقش‌های کارگاهی
    WORKSHOP_ROLES = [WORKSHOP_MANAGER, WORKSHOP_OPERATOR, PRINTER, QC_INSPECTOR, PACKER]
    
    # نقش‌های طراحی
    DESIGN_ROLES = [SET_DESIGNER]
    
    # نقش‌های مشتری
    CUSTOMER_ROLES = [CUSTOMER]


class OrderStatuses:
    """وضعیت‌های سفارش"""
    
    DRAFT = 'draft'
    SUBMITTED = 'submitted'
    DESIGNER_ASSIGNED = 'designer_assigned'
    SETDESIGN_IN_PROGRESS = 'setdesign_in_progress'
    READY_FOR_REVIEW = 'ready_for_review'
    CUSTOMER_APPROVED = 'customer_approved'
    REVISION_REQUESTED = 'revision_requested'
    SENT_TO_WORKSHOP = 'sent_to_workshop'
    IN_PRODUCTION = 'in_production'
    PRINTED = 'printed'
    DELIVERED = 'delivered'
    CLOSED = 'closed'
    CANCELLED = 'cancelled'
    REFUNDED = 'refunded'
    ON_HOLD = 'on_hold'
    
    CHOICES = [
        (DRAFT, _('پیش‌نویس')),
        (SUBMITTED, _('ثبت شده')),
        (DESIGNER_ASSIGNED, _('طراح تخصیص یافته')),
        (SETDESIGN_IN_PROGRESS, _('ست‌بندی در حال انجام')),
        (READY_FOR_REVIEW, _('آماده بررسی')),
        (CUSTOMER_APPROVED, _('تأیید مشتری')),
        (REVISION_REQUESTED, _('درخواست اصلاح')),
        (SENT_TO_WORKSHOP, _('ارسال به کارگاه')),
        (IN_PRODUCTION, _('در حال تولید')),
        (PRINTED, _('چاپ شده')),
        (DELIVERED, _('تحویل شده')),
        (CLOSED, _('بسته شده')),
        (CANCELLED, _('لغو شده')),
        (REFUNDED, _('برگشت شده')),
        (ON_HOLD, _('در انتظار')),
    ]
    
    # وضعیت‌های فعال
    ACTIVE_STATUSES = [
        SUBMITTED, DESIGNER_ASSIGNED, SETDESIGN_IN_PROGRESS,
        READY_FOR_REVIEW, CUSTOMER_APPROVED, SENT_TO_WORKSHOP,
        IN_PRODUCTION, PRINTED, ON_HOLD
    ]
    
    # وضعیت‌های تکمیل شده
    COMPLETED_STATUSES = [DELIVERED, CLOSED]
    
    # وضعیت‌های لغو شده
    CANCELLED_STATUSES = [CANCELLED, REFUNDED]


class SetDesignStatuses:
    """وضعیت‌های ست‌بندی"""
    
    PENDING = 'pending'
    IN_PROGRESS = 'in_progress'
    REVIEW = 'review'
    APPROVED = 'approved'
    NEEDS_REVISION = 'needs_revision'
    DONE = 'done'
    
    CHOICES = [
        (PENDING, _('در انتظار')),
        (IN_PROGRESS, _('در حال انجام')),
        (REVIEW, _('بررسی')),
        (APPROVED, _('تأیید شده')),
        (NEEDS_REVISION, _('نیاز به اصلاح')),
        (DONE, _('تکمیل شده')),
    ]
    
    # وضعیت‌های فعال
    ACTIVE_STATUSES = [PENDING, IN_PROGRESS, REVIEW, NEEDS_REVISION]
    
    # وضعیت‌های تکمیل شده
    COMPLETED_STATUSES = [APPROVED, DONE]


class WorkOrderStatuses:
    """وضعیت‌های سفارش کار"""
    
    PENDING = 'pending'
    IN_PROGRESS = 'in_progress'
    PRINTED = 'printed'
    DELIVERED = 'delivered'
    CANCELLED = 'cancelled'
    
    CHOICES = [
        (PENDING, _('در انتظار')),
        (IN_PROGRESS, _('در حال تولید')),
        (PRINTED, _('چاپ شده')),
        (DELIVERED, _('تحویل داده شده')),
        (CANCELLED, _('لغو شده')),
    ]


class TaskStatuses:
    """وضعیت‌های تسک"""
    
    TODO = 'todo'
    DOING = 'doing'
    HOLD = 'hold'
    DONE = 'done'
    FAIL = 'fail'
    
    CHOICES = [
        (TODO, _('در انتظار')),
        (DOING, _('در حال انجام')),
        (HOLD, _('متوقف')),
        (DONE, _('انجام‌شده')),
        (FAIL, _('ناموفق')),
    ]


class PaymentStatuses:
    """وضعیت‌های پرداخت"""
    
    PENDING = 'pending'
    SUCCESS = 'success'
    FAILED = 'failed'
    CANCELLED = 'cancelled'
    REFUNDED = 'refunded'
    
    CHOICES = [
        (PENDING, _('در انتظار')),
        (SUCCESS, _('موفق')),
        (FAILED, _('ناموفق')),
        (CANCELLED, _('لغو شده')),
        (REFUNDED, _('برگشت شده')),
    ]


class NotificationTypes:
    """انواع اعلان‌ها"""
    
    ORDER_SUBMITTED = 'order_submitted'
    DESIGNER_ASSIGNED = 'designer_assigned'
    SET_FINAL_UPLOADED = 'set_final_uploaded'
    CUSTOMER_APPROVED = 'customer_approved'
    SENT_TO_WORKSHOP = 'sent_to_workshop'
    PRINTED = 'printed'
    DELIVERED = 'delivered'
    PAYMENT_CONFIRMED = 'payment_confirmed'
    REFUND_ISSUED = 'refund_issued'
    SETTLEMENT_PROCESSED = 'settlement_processed'
    
    CHOICES = [
        (ORDER_SUBMITTED, _('سفارش ثبت شد')),
        (DESIGNER_ASSIGNED, _('طراح تخصیص یافت')),
        (SET_FINAL_UPLOADED, _('فایل نهایی آپلود شد')),
        (CUSTOMER_APPROVED, _('مشتری تأیید کرد')),
        (SENT_TO_WORKSHOP, _('ارسال به کارگاه')),
        (PRINTED, _('چاپ شد')),
        (DELIVERED, _('تحویل شد')),
        (PAYMENT_CONFIRMED, _('پرداخت تأیید شد')),
        (REFUND_ISSUED, _('برگشت وجه انجام شد')),
        (SETTLEMENT_PROCESSED, _('تسویه پردازش شد')),
    ]


class FileTypes:
    """انواع فایل‌ها"""
    
    CUSTOMER_UPLOAD = 'customer_upload'
    DESIGNER_OUTPUT = 'designer_output'
    WORKSHOP_INPUT = 'workshop_input'
    WORKSHOP_OUTPUT = 'workshop_output'
    QC_PHOTO = 'qc_photo'
    PREVIEW = 'preview'
    DOCUMENT = 'document'
    
    CHOICES = [
        (CUSTOMER_UPLOAD, _('آپلود مشتری')),
        (DESIGNER_OUTPUT, _('خروجی طراح')),
        (WORKSHOP_INPUT, _('ورودی کارگاه')),
        (WORKSHOP_OUTPUT, _('خروجی کارگاه')),
        (QC_PHOTO, _('عکس کنترل کیفیت')),
        (PREVIEW, _('پیش‌نمایش')),
        (DOCUMENT, _('سند')),
    ]


class OrderTypes:
    """انواع سفارش"""
    
    ONLINE = 'online'
    ONSITE = 'onsite'
    PHONE = 'phone'
    
    CHOICES = [
        (ONLINE, _('آنلاین')),
        (ONSITE, _('حضوری')),
        (PHONE, _('تلفنی')),
    ]


class PaymentMethods:
    """روش‌های پرداخت"""
    
    ONLINE = 'online'
    CASH = 'cash'
    BANK_TRANSFER = 'bank_transfer'
    CHECK = 'check'
    
    CHOICES = [
        (ONLINE, _('آنلاین')),
        (CASH, _('نقدی')),
        (BANK_TRANSFER, _('حواله بانکی')),
        (CHECK, _('چک')),
    ]


class PaymentGateways:
    """درگاه‌های پرداخت"""
    
    ZARINPAL = 'zarinpal'
    NEXTPAY = 'nextpay'
    IDPAY = 'idpay'
    MELLAT = 'mellat'
    
    CHOICES = [
        (ZARINPAL, _('زرین‌پال')),
        (NEXTPAY, _('نکست‌پی')),
        (IDPAY, _('آیدی‌پی')),
        (MELLAT, _('ملت')),
    ]


class PrintStages:
    """مراحل چاپ"""
    
    SETDESIGN = 'setdesign'
    PAPER_PRINT = 'paper_print'
    HEAT_PRESS = 'heat_press'
    MANUAL_PRINT = 'manual_print'
    LASER_ENGRAVE = 'laser_engrave'
    QC = 'qc'
    PACK = 'pack'
    
    CHOICES = [
        (SETDESIGN, _('ست‌بندی')),
        (PAPER_PRINT, _('چاپ روی کاغذ')),
        (HEAT_PRESS, _('پرس حرارتی')),
        (MANUAL_PRINT, _('چاپ دستی')),
        (LASER_ENGRAVE, _('حکاکی لیزری')),
        (QC, _('کنترل کیفیت')),
        (PACK, _('بسته‌بندی')),
    ]


class ProcessStatuses:
    """وضعیت‌های فرآیند"""
    
    PENDING = 'pending'
    IN_PROGRESS = 'in_progress'
    COMPLETED = 'completed'
    FAILED = 'failed'
    CANCELLED = 'cancelled'
    
    CHOICES = [
        (PENDING, _('در انتظار')),
        (IN_PROGRESS, _('در حال انجام')),
        (COMPLETED, _('تکمیل شده')),
        (FAILED, _('ناموفق')),
        (CANCELLED, _('لغو شده')),
    ]
