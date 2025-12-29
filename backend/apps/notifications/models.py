# apps/notifications/models.py
from django.db import models
from django.conf import settings

class Channel(models.TextChoices):
    INAPP = "inapp", "In-App"
    SMS   = "sms",   "SMS"
    PUSH  = "push",  "Android Push"
    MESSENGER = "messenger", "Messenger"
    WEBHOOK = "webhook", "Webhook"

class MessengerPlatform(models.TextChoices):
    TELEGRAM = "telegram", "Telegram"
    WHATSAPP = "whatsapp", "WhatsApp"
    RUBIKA   = "rubika",   "Rubika"
    BALE     = "bale",     "Bale"
    EITAA    = "eitaa",    "Eitaa"
    GAP      = "gap",      "Gap"
    SOROUSH  = "soroush",  "Soroush+"

class Event(models.TextChoices):
    ORDER_CREATED = "order.created", "Order Created"
    ORDER_PAID = "order.paid", "Order Paid"
    ORDER_STATUS = "order.status", "Order Status Changed"
    ORDER_ASSIGNED = "order.assigned", "Order Assigned to Designer"
    ORDER_DESIGN_UPLOADED = "order.design_uploaded", "Design File Uploaded"
    ORDER_CUSTOMER_APPROVAL = "order.customer_approval", "Customer Approval"
    ORDER_READY_TO_PRINT = "order.ready_to_print", "Order Ready to Print"
    ORDER_PRINTED = "order.printed", "Order Printed"
    ORDER_DELIVERED = "order.delivered", "Order Delivered"
    SETDESIGN_REVIEW = "setdesign.review", "SetDesign Sent to Review"
    SETDESIGN_DONE = "setdesign.done", "SetDesign Approved/Done"
    WORKORDER_CREATED = "workorder.created", "WorkOrder Created"
    TASK_STATUS = "task.status", "Task Status Changed"

class NotificationTemplate(models.Model):
    """
    الگوی پیام برای هر event و channel (قابل ترجمه/ویرایش توسط ادمین)
    """
    event = models.CharField(max_length=64, choices=Event.choices, unique=True, verbose_name="رویداد")
    subject = models.CharField(max_length=200, blank=True, verbose_name="موضوع")       # برای ایمیل
    body = models.TextField(verbose_name="متن پیام")                                    # متن خام (می‌تواند f-string/format باشد)
    is_active = models.BooleanField(default=True, verbose_name="فعال")

    class Meta:
        verbose_name = "الگوی اعلان"
        verbose_name_plural = "الگوهای اعلان"

    def __str__(self):
        return self.event

class UserPreference(models.Model):
    """
    ترجیحات هر کاربر برای دریافت اعلان‌ها
    """
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notification_pref", verbose_name="کاربر")
    channels = models.JSONField(default=list, verbose_name="کانال‌ها")     # eg. ["inapp","sms","push"]
    webhook_url = models.URLField(blank=True, verbose_name="وب‌هوک URL")     # در صورت انتخاب webhook
    muted_events = models.JSONField(default=list, verbose_name="رویدادهای خاموش") # eg. ["task.status"]

    class Meta:
        verbose_name = "ترجیحات اعلان کاربر"
        verbose_name_plural = "ترجیحات اعلان کاربران"

    def __str__(self):
        return f"Pref({self.user_id})"

class Notification(models.Model):
    """
    رکورد اعلان درون‌سیستمی (in-app) + متای مشترک برای پیگیری
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications", verbose_name="کاربر")
    event = models.CharField(max_length=64, choices=Event.choices, verbose_name="رویداد")
    title = models.CharField(max_length=200, blank=True, verbose_name="عنوان")
    message = models.TextField(verbose_name="پیام")
    data = models.JSONField(default=dict, blank=True, verbose_name="داده‌ها")  # payload مثل شناسه سفارش/ست و ...
    is_read = models.BooleanField(default=False, verbose_name="خوانده شده")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")

    class Meta:
        ordering = ["-id"]
        verbose_name = "اعلان"
        verbose_name_plural = "اعلان‌ها"

    def __str__(self):
        return f"{self.user} - {self.event}"

class Device(models.Model):
    """
    ثبت دستگاه اندروید (FCM)
    """
    PLATFORM = [("android", "Android")]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="devices", verbose_name="کاربر")
    platform = models.CharField(max_length=16, choices=PLATFORM, default="android", verbose_name="پلتفرم")
    token = models.CharField(max_length=512, unique=True, verbose_name="توکن")  # FCM token
    brand = models.CharField(max_length=64, blank=True, verbose_name="برند")
    model = models.CharField(max_length=64, blank=True, verbose_name="مدل")
    os_version = models.CharField(max_length=32, blank=True, verbose_name="نسخه سیستم عامل")
    is_active = models.BooleanField(default=True, verbose_name="فعال")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")
    last_seen_at = models.DateTimeField(auto_now=True, verbose_name="آخرین بازدید")

    class Meta:
        verbose_name = "دستگاه"
        verbose_name_plural = "دستگاه‌ها"

    def __str__(self):
        return f"{self.user} - {self.platform}"

class MessengerEndpoint(models.Model):
    """
    مقصد پیام در پیام‌رسان‌ها: chat_id / phone / peer
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="messengers", verbose_name="کاربر")
    platform = models.CharField(max_length=24, choices=MessengerPlatform.choices, verbose_name="پلتفرم")
    chat_id = models.CharField(max_length=128, verbose_name="شناسه چت")     # مثل Telegram chat_id یا Rubika peer id
    meta = models.JSONField(default=dict, blank=True, verbose_name="اطلاعات اضافی")  # هر چیزی مثل نام کانال/گروه/نوع
    is_active = models.BooleanField(default=True, verbose_name="فعال")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")

    class Meta:
        verbose_name = "مقصد پیام‌رسان"
        verbose_name_plural = "مقاصد پیام‌رسان"

    def __str__(self):
        return f"{self.user} - {self.platform}"

class DeliveryAttempt(models.Model):
    """
    هر تلاش برای ارسال به کانال‌های خارج از سیستم (sms/push/messenger/webhook)
    """
    notification = models.ForeignKey(Notification, on_delete=models.CASCADE, related_name="deliveries", verbose_name="اعلان")
    channel = models.CharField(max_length=16, choices=Channel.choices, verbose_name="کانال")
    status = models.CharField(max_length=16, default="pending", verbose_name="وضعیت")  # pending|ok|fail
    provider = models.CharField(max_length=32, blank=True, verbose_name="ارائه‌دهنده")       # kavenegar|ghasedak|smsir|fcm|telegram
    response_code = models.CharField(max_length=64, blank=True, verbose_name="کد پاسخ")
    response_body = models.TextField(blank=True, verbose_name="متن پاسخ")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")

    class Meta:
        verbose_name = "تلاش ارسال"
        verbose_name_plural = "تلاش‌های ارسال"

    def __str__(self):
        return f"{self.notification} - {self.channel} ({self.status})"
