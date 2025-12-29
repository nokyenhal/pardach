# apps/notifications/services.py
import json, requests, time
from django.conf import settings
from django.core.mail import EmailMessage

from .models import Channel, NotificationTemplate, DeliveryAttempt, Device, MessengerEndpoint, MessengerPlatform

def render_template(event: str, ctx: dict):
    tpl = NotificationTemplate.objects.filter(event=event, is_active=True).first()
    if not tpl:
        # پیش‌فرض ساده
        subject = f"[{event}]"
        body = json.dumps(ctx, ensure_ascii=False)
    else:
        subject = (tpl.subject or f"[{event}]").format(**ctx)
        body = tpl.body.format(**ctx)
    return subject, body

def send_inapp(notification):
    # In-app ثبت خودش انجام شده؛ اینجا چیزی لازم نیست جز لاگ
    DeliveryAttempt.objects.create(notification=notification, channel=Channel.INAPP, status="ok")

# ---------- SMS ----------
def _send_sms_kavenegar(to_phone: str, text: str):
    api = getattr(settings, "SMS_KAVE_API_KEY", "")
    sender = getattr(settings, "SMS_SENDER_NUMBER", None)  # خط خدماتی
    url = "https://api.kavenegar.com/v1/{}/sms/send.json".format(api)
    data = {"receptor": to_phone, "message": text}
    if sender: data["sender"] = sender
    r = requests.post(url, data=data, timeout=6)
    return r

def _send_sms_ghasedak(to_phone: str, text: str):
    api = getattr(settings, "SMS_GHASEDAK_API_KEY", "")
    sender = getattr(settings, "SMS_SENDER_NUMBER", None)
    url = "https://api.ghasedak.me/v2/sms/send/simple"
    headers = {"apikey": api}
    data = {"message": text, "receptor": to_phone}
    if sender: data["linenumber"] = sender
    r = requests.post(url, data=data, headers=headers, timeout=6)
    return r

def _send_sms_smsir(to_phone: str, text: str):
    api = getattr(settings, "SMS_SMSIR_API_KEY", "")
    line = getattr(settings, "SMS_SENDER_NUMBER", None)
    url = "https://api.sms.ir/v1/send/verify"  # برای پیام متن آزاد/یا مسیر متن ساده؛ بسته به پلن
    headers = {"x-api-key": api}
    data = {"mobile": to_phone, "templateId": getattr(settings, "SMSIR_TEMPLATE_ID", None), "parameters": [{"name": "code", "value": text}]}
    # اگر متن آزاد می‌خواهید، از endpoint متن ساده استفاده کنید
    r = requests.post(url, json=data, headers=headers, timeout=6)
    return r

def send_sms(notification, to_phone: str):
    if not to_phone:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.SMS, status="fail", response_body="no phone")
        return

    message = notification.message  # فارسی/یونیکد
    providers = getattr(settings, "SMS_PROVIDERS_ORDER", ["kavenegar","ghasedak","smsir"])

    for prov in providers:
        try:
            if prov == "kavenegar":
                r = _send_sms_kavenegar(to_phone, message)
            elif prov == "ghasedak":
                r = _send_sms_ghasedak(to_phone, message)
            elif prov == "smsir":
                r = _send_sms_smsir(to_phone, message)
            else:
                continue

            DeliveryAttempt.objects.create(
                notification=notification, channel=Channel.SMS, provider=prov,
                status="ok" if r.ok else "fail",
                response_code=str(r.status_code), response_body=r.text[:500]
            )
            if r.ok:
                return  # موفق شد؛ قطع
        except Exception as e:
            DeliveryAttempt.objects.create(
                notification=notification, channel=Channel.SMS, provider=prov,
                status="fail", response_body=str(e)
            )
        time.sleep(0.5)  # وقفه کوتاه بین تلاش‌ها

# ---------- PUSH (FCM) ----------
def send_push(notification, user):
    """
    ارسال به تمام دستگاه‌های اندروید فعال کاربر
    """
    fcm_key = getattr(settings, "FCM_SERVER_KEY", None)  # Legacy HTTP API Key
    if not fcm_key:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.PUSH, status="fail", response_body="no FCM key")
        return

    tokens = list(Device.objects.filter(user=user, is_active=True, platform="android").values_list("token", flat=True))
    if not tokens:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.PUSH, status="fail", response_body="no device token")
        return

    url = "https://fcm.googleapis.com/fcm/send"
    headers = {"Authorization": f"key={fcm_key}", "Content-Type": "application/json"}
    payload = {
        "registration_ids": tokens[:1000],  # حداکثر ۱۰۰۰ توکن در هر درخواست
        "notification": {
            "title": notification.title or "اعلان",
            "body": notification.message[:180],
        },
        "data": notification.data,  # برای ناوبری داخل اپ
        "android": {"priority": "high"},
    }
    try:
        r = requests.post(url, headers=headers, json=payload, timeout=8)
        DeliveryAttempt.objects.create(
            notification=notification, channel=Channel.PUSH, provider="fcm",
            status="ok" if r.ok else "fail", response_code=str(r.status_code), response_body=r.text[:500]
        )
    except Exception as e:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.PUSH, provider="fcm", status="fail", response_body=str(e))

# ---------- MESSENGER ----------
def _send_telegram(chat_id, title, body):
    token = getattr(settings, "TELEGRAM_BOT_TOKEN", "")
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    text = f"{title}\n\n{body}"
    r = requests.post(url, json={"chat_id": chat_id, "text": text}, timeout=6)
    return r

def _send_whatsapp(chat_id, body):
    url = f"https://graph.facebook.com/v20.0/{getattr(settings, 'WHATSAPP_PHONE_ID', '')}/messages"
    headers = {"Authorization": f"Bearer {getattr(settings, 'WHATSAPP_TOKEN', '')}"}
    data = {"messaging_product":"whatsapp", "to": chat_id, "type":"text", "text":{"body": body[:4096]}}
    r = requests.post(url, json=data, headers=headers, timeout=8)
    return r

def _send_rubika_official_or_raise(peer_id, body):
    """
    اگر سند/کلید رسمی Rubika دارید، اینجا قرار دهید.
    هشدار: استفاده از اندپوینت‌های غیررسمی ریسک مسدودسازی/ناپایداری دارد.
    """
    raise RuntimeError("Rubika official API not configured")

def send_messenger(notification, user):
    endpoints = MessengerEndpoint.objects.filter(user=user, is_active=True)
    if not endpoints.exists():
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.MESSENGER, status="fail", response_body="no endpoints")
        return

    for ep in endpoints:
        try:
            if ep.platform == MessengerPlatform.TELEGRAM:
                r = _send_telegram(ep.chat_id, notification.title or "اعلان", notification.message)
                DeliveryAttempt.objects.create(notification=notification, channel=Channel.MESSENGER, status="ok" if r.ok else "fail", provider="telegram", response_code=str(r.status_code) if r else "0")
            elif ep.platform == MessengerPlatform.WHATSAPP:
                r = _send_whatsapp(ep.chat_id, notification.message)
                DeliveryAttempt.objects.create(notification=notification, channel=Channel.MESSENGER, status="ok" if r.ok else "fail", provider="whatsapp", response_code=str(r.status_code) if r else "0")
            elif ep.platform == MessengerPlatform.RUBIKA:
                _send_rubika_official_or_raise(ep.chat_id, notification.message)
                DeliveryAttempt.objects.create(notification=notification, channel=Channel.MESSENGER, status="ok", provider="rubika")
            # ... سایر پیام‌رسان‌های داخلی
            else:
                DeliveryAttempt.objects.create(notification=notification, channel=Channel.MESSENGER, status="fail", provider=ep.platform, response_body="unsupported")
        except Exception as e:
            DeliveryAttempt.objects.create(notification=notification, channel=Channel.MESSENGER, status="fail", provider=ep.platform, response_body=str(e))

# ---------- WEBHOOK ----------
def send_webhook(notification, url):
    if not url:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.WEBHOOK, status="fail", response_body="no url")
        return
    try:
        r = requests.post(url, json={
            "event": notification.event,
            "title": notification.title,
            "message": notification.message,
            "data": notification.data,
            "created_at": notification.created_at.isoformat(),
        }, timeout=5)
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.WEBHOOK, status="ok" if r.ok else "fail",
                                       response_code=str(r.status_code), response_body=r.text[:500])
    except Exception as e:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.WEBHOOK, status="fail", response_body=str(e))

# ---------- EMAIL (اختیاری) ----------
def send_email(notification, to_email):
    if not to_email:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.EMAIL, status="fail", response_body="no email")
        return
    try:
        mail = EmailMessage(
            subject=notification.title or "[Notification]",
            body=notification.message,
            to=[to_email],
        )
        mail.send(fail_silently=False)
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.EMAIL, status="ok", response_code="200")
    except Exception as e:
        DeliveryAttempt.objects.create(notification=notification, channel=Channel.EMAIL, status="fail", response_body=str(e))
