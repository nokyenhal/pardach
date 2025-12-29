"""
تسک‌های سیستم اعلان‌ها
"""
from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from .models import Notification, NotificationPreference
from .notification_service import NotificationService


@shared_task
def cleanup_old_notifications():
    """
    تسک پاک‌سازی اعلان‌های قدیمی
    """
    # حذف اعلان‌های قدیمی‌تر از 30 روز
    cutoff_date = timezone.now() - timedelta(days=30)
    old_notifications = Notification.objects.filter(
        created_at__lt=cutoff_date,
        is_read=True
    )
    
    deleted_count = old_notifications.count()
    old_notifications.delete()
    
    return {
        'status': 'success',
        'deleted_count': deleted_count
    }


@shared_task
def send_scheduled_notifications():
    """
    تسک ارسال اعلان‌های زمان‌بندی شده
    """
    from .models import NotificationSchedule
    
    now = timezone.now()
    active_schedules = NotificationSchedule.objects.filter(
        is_active=True,
        scheduled_time__lte=now,
        sent=False
    )
    
    sent_count = 0
    for schedule in active_schedules:
        try:
            # ارسال اعلان
            NotificationService.create_notification(
                user=schedule.user,
                event=schedule.event,
                title=schedule.title,
                message=schedule.message,
                data=schedule.data
            )
            
            # بروزرسانی وضعیت
            schedule.sent = True
            schedule.sent_at = now
            schedule.save()
            
            sent_count += 1
            
        except Exception as e:
            print(f"خطا در ارسال اعلان زمان‌بندی شده {schedule.id}: {str(e)}")
    
    return {
        'status': 'success',
        'sent_count': sent_count
    }


@shared_task
def send_bulk_notifications(notification_ids):
    """
    تسک ارسال اعلان‌های گروهی
    """
    notifications = Notification.objects.filter(id__in=notification_ids)
    
    sent_count = 0
    for notification in notifications:
        try:
            # ارسال اعلان
            NotificationService.send_notification(notification)
            sent_count += 1
            
        except Exception as e:
            print(f"خطا در ارسال اعلان {notification.id}: {str(e)}")
    
    return {
        'status': 'success',
        'sent_count': sent_count
    }


@shared_task
def process_notification_preferences():
    """
    تسک پردازش تنظیمات اعلان‌ها
    """
    # بروزرسانی تنظیمات اعلان‌ها بر اساس ترجیحات کاربران
    preferences = NotificationPreference.objects.filter(is_active=True)
    
    updated_count = 0
    for preference in preferences:
        try:
            # اعمال تنظیمات
            preference.apply_settings()
            updated_count += 1
            
        except Exception as e:
            print(f"خطا در اعمال تنظیمات اعلان {preference.id}: {str(e)}")
    
    return {
        'status': 'success',
        'updated_count': updated_count
    }
