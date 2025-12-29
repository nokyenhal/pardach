"""
Signals برای ارسال خودکار نوتیفیکیشن‌ها
"""
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from apps.orders.models import Order
from apps.workshop.models import WorkOrder, Task
from .notification_service import send_order_notification, send_workorder_notification, send_task_notification

User = get_user_model()


@receiver(post_save, sender=Order)
def order_notification_handler(sender, instance, created, **kwargs):
    """ارسال نوتیفیکیشن هنگام تغییر سفارش"""
    if created:
        # سفارش جدید ایجاد شد
        send_order_notification(instance, "created")
    else:
        # سفارش بروزرسانی شد
        if hasattr(instance, '_previous_status'):
            old_status = instance._previous_status
            new_status = instance.status
            
            # بررسی تغییرات مهم
            if old_status != new_status:
                if new_status == "assigned":
                    send_order_notification(instance, "assigned")
                elif new_status == "ready_to_print":
                    send_order_notification(instance, "ready_to_print")
                elif new_status == "printed":
                    send_order_notification(instance, "printed")
                elif new_status == "delivered":
                    send_order_notification(instance, "delivered")
        
        # بررسی تغییرات خاص
        if hasattr(instance, '_previous_assigned_designer'):
            old_designer = instance._previous_assigned_designer
            new_designer = instance.assigned_designer
            
            if old_designer != new_designer and new_designer:
                send_order_notification(instance, "assigned")
        
        if hasattr(instance, '_previous_customer_approval_status'):
            old_approval = instance._previous_customer_approval_status
            new_approval = instance.customer_approval_status
            
            if old_approval != new_approval:
                send_order_notification(instance, "customer_approval", 
                                      approval_status=new_approval,
                                      feedback=getattr(instance, '_approval_feedback', ''))


@receiver(post_save, sender=WorkOrder)
def workorder_notification_handler(sender, instance, created, **kwargs):
    """ارسال نوتیفیکیشن هنگام تغییر کارگاه"""
    if created:
        send_workorder_notification(instance, "created")


@receiver(post_save, sender=Task)
def task_notification_handler(sender, instance, created, **kwargs):
    """ارسال نوتیفیکیشن هنگام تغییر وظیفه"""
    if not created and hasattr(instance, '_previous_status'):
        old_status = instance._previous_status
        new_status = instance.status
        
        if old_status != new_status:
            send_task_notification(instance, "status_changed", 
                                 old_status=old_status, new_status=new_status)


# تابع کمکی برای ذخیره وضعیت قبلی
def save_previous_state(sender, instance, **kwargs):
    """ذخیره وضعیت قبلی برای مقایسه"""
    if instance.pk:
        try:
            old_instance = sender.objects.get(pk=instance.pk)
            instance._previous_status = old_instance.status
            instance._previous_assigned_designer = old_instance.assigned_designer
            instance._previous_customer_approval_status = old_instance.customer_approval_status
        except sender.DoesNotExist:
            pass


# اتصال signal برای ذخیره وضعیت قبلی
post_save.connect(save_previous_state, sender=Order, dispatch_uid="save_order_previous_state")
post_save.connect(save_previous_state, sender=Task, dispatch_uid="save_task_previous_state")