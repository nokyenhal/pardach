"""
مدل‌های سیستم ارتباطات
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinLengthValidator, MaxLengthValidator
import os

User = get_user_model()


def attachment_path(instance, filename):
    """مسیر آپلود فایل ضمیمه"""
    return f"communication/attachments/{instance.id}/{filename}"


class CommunicationChannel(models.TextChoices):
    """کانال‌های ارتباطی"""
    EMAIL = "email", _("ایمیل")
    SMS = "sms", _("پیامک")
    WHATSAPP = "whatsapp", _("واتساپ")
    TELEGRAM = "telegram", _("تلگرام")
    PHONE = "phone", _("تماس تلفنی")
    IN_PERSON = "in_person", _("حضوری")
    VIDEO_CALL = "video_call", _("تماس ویدیویی")


class CommunicationType(models.TextChoices):
    """نوع ارتباط"""
    SUPPORT = "support", _("پشتیبانی")
    SALES = "sales", _("فروش")
    TECHNICAL = "technical", _("فنی")
    BILLING = "billing", _("مالی")
    GENERAL = "general", _("عمومی")
    COMPLAINT = "complaint", _("شکایت")
    SUGGESTION = "suggestion", _("پیشنهاد")


class CommunicationStatus(models.TextChoices):
    """وضعیت ارتباط"""
    OPEN = "open", _("باز")
    IN_PROGRESS = "in_progress", _("در حال انجام")
    WAITING_CUSTOMER = "waiting_customer", _("در انتظار مشتری")
    WAITING_SUPPORT = "waiting_support", _("در انتظار پشتیبانی")
    RESOLVED = "resolved", _("حل شده")
    CLOSED = "closed", _("بسته")
    CANCELLED = "cancelled", _("لغو شده")


class Priority(models.TextChoices):
    """اولویت"""
    LOW = "low", _("کم")
    NORMAL = "normal", _("عادی")
    HIGH = "high", _("بالا")
    URGENT = "urgent", _("فوری")
    CRITICAL = "critical", _("بحرانی")


class Communication(models.Model):
    """مدل ارتباط"""
    id = models.CharField(max_length=20, primary_key=True, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="communications",
        verbose_name=_("کاربر")
    )
    assigned_to = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_communications",
        verbose_name=_("اختصاص یافته به")
    )
    channel = models.CharField(
        max_length=20,
        choices=CommunicationChannel.choices,
        verbose_name=_("کانال")
    )
    type = models.CharField(
        max_length=20,
        choices=CommunicationType.choices,
        verbose_name=_("نوع")
    )
    status = models.CharField(
        max_length=20,
        choices=CommunicationStatus.choices,
        default=CommunicationStatus.OPEN,
        verbose_name=_("وضعیت")
    )
    priority = models.CharField(
        max_length=20,
        choices=Priority.choices,
        default=Priority.NORMAL,
        verbose_name=_("اولویت")
    )
    subject = models.CharField(
        max_length=200,
        validators=[MinLengthValidator(5), MaxLengthValidator(200)],
        verbose_name=_("موضوع")
    )
    description = models.TextField(
        validators=[MinLengthValidator(10)],
        verbose_name=_("توضیحات")
    )
    order = models.ForeignKey(
        "orders.Order",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="communications",
        verbose_name=_("سفارش مرتبط")
    )
    tags = models.JSONField(
        default=list,
        blank=True,
        verbose_name=_("برچسب‌ها")
    )
    metadata = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("اطلاعات اضافی")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_("تاریخ بروزرسانی")
    )
    resolved_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ حل")
    )
    closed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ بسته شدن")
    )

    class Meta:
        verbose_name = _("ارتباط")
        verbose_name_plural = _("ارتباطات")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.subject} - {self.get_status_display()}"

    def save(self, *args, **kwargs):
        if not self.id:
            self.id = self.generate_id()
        super().save(*args, **kwargs)

    def generate_id(self):
        """تولید شناسه یکتا"""
        import uuid
        return f"COM-{uuid.uuid4().hex[:8].upper()}"


class Message(models.Model):
    """مدل پیام در ارتباط"""
    communication = models.ForeignKey(
        Communication,
        on_delete=models.CASCADE,
        related_name="messages",
        verbose_name=_("ارتباط")
    )
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="sent_messages",
        verbose_name=_("فرستنده")
    )
    content = models.TextField(
        validators=[MinLengthValidator(1)],
        verbose_name=_("محتوا")
    )
    message_type = models.CharField(
        max_length=20,
        choices=[
            ("text", _("متن")),
            ("image", _("تصویر")),
            ("file", _("فایل")),
            ("voice", _("صدا")),
            ("video", _("ویدیو")),
        ],
        default="text",
        verbose_name=_("نوع پیام")
    )
    attachments = models.JSONField(
        default=list,
        blank=True,
        verbose_name=_("پیوست‌ها")
    )
    is_internal = models.BooleanField(
        default=False,
        verbose_name=_("داخلی")
    )
    is_read = models.BooleanField(
        default=False,
        verbose_name=_("خوانده شده")
    )
    read_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("تاریخ خواندن")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("پیام")
        verbose_name_plural = _("پیام‌ها")
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.communication.subject} - {self.sender.username}"


class CommunicationTemplate(models.Model):
    """الگوی پاسخ"""
    name = models.CharField(
        max_length=100,
        verbose_name=_("نام")
    )
    type = models.CharField(
        max_length=20,
        choices=CommunicationType.choices,
        verbose_name=_("نوع")
    )
    subject_template = models.CharField(
        max_length=200,
        verbose_name=_("الگوی موضوع")
    )
    content_template = models.TextField(
        verbose_name=_("الگوی محتوا")
    )
    variables = models.JSONField(
        default=list,
        blank=True,
        verbose_name=_("متغیرها")
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("فعال")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="created_templates",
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
        verbose_name = _("الگوی ارتباط")
        verbose_name_plural = _("الگوهای ارتباط")
        ordering = ["name"]

    def __str__(self):
        return self.name


class CommunicationNote(models.Model):
    """یادداشت داخلی"""
    communication = models.ForeignKey(
        Communication,
        on_delete=models.CASCADE,
        related_name="notes",
        verbose_name=_("ارتباط")
    )
    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="communication_notes",
        verbose_name=_("نویسنده")
    )
    content = models.TextField(
        validators=[MinLengthValidator(1)],
        verbose_name=_("محتوا")
    )
    is_private = models.BooleanField(
        default=True,
        verbose_name=_("خصوصی")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("یادداشت ارتباط")
        verbose_name_plural = _("یادداشت‌های ارتباط")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.communication.subject} - {self.author.username}"


class CommunicationRating(models.Model):
    """امتیازدهی ارتباط"""
    communication = models.OneToOneField(
        Communication,
        on_delete=models.CASCADE,
        related_name="rating",
        verbose_name=_("ارتباط")
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="communication_ratings",
        verbose_name=_("کاربر")
    )
    rating = models.PositiveIntegerField(
        choices=[(i, str(i)) for i in range(1, 6)],
        verbose_name=_("امتیاز")
    )
    comment = models.TextField(
        blank=True,
        verbose_name=_("نظر")
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_("تاریخ ایجاد")
    )

    class Meta:
        verbose_name = _("امتیاز ارتباط")
        verbose_name_plural = _("امتیازهای ارتباط")
        unique_together = ["communication", "user"]

    def __str__(self):
        return f"{self.communication.subject} - {self.rating}/5"