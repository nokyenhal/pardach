"""
سرویس ایجاد و ارسال نوتیفیکیشن‌های خودکار
"""
from django.contrib.auth import get_user_model
from django.db import transaction
from .models import Notification, NotificationTemplate, UserPreference, Channel
from .services import send_inapp, send_sms, send_push, send_messenger, send_webhook
import logging

logger = logging.getLogger(__name__)
User = get_user_model()


class NotificationService:
    """سرویس مدیریت نوتیفیکیشن‌ها"""
    
    @staticmethod
    def create_notification(
        user,
        event: str,
        title: str = "",
        message: str = "",
        data: dict = None,
        send_external: bool = True
    ) -> Notification:
        """
        ایجاد نوتیفیکیشن جدید
        
        Args:
            user: کاربر دریافت‌کننده
            event: نوع رویداد
            title: عنوان نوتیفیکیشن
            message: پیام نوتیفیکیشن
            data: داده‌های اضافی
            send_external: آیا به کانال‌های خارجی ارسال شود
        """
        try:
            with transaction.atomic():
                # ایجاد نوتیفیکیشن
                notification = Notification.objects.create(
                    user=user,
                    event=event,
                    title=title,
                    message=message,
                    data=data or {}
                )
                
                # ارسال به کانال‌های مختلف
                if send_external:
                    NotificationService._send_to_channels(notification, user)
                
                logger.info(f"Notification created for user {user.id}: {event}")
                return notification
                
        except Exception as e:
            logger.error(f"Error creating notification: {e}")
            raise
    
    @staticmethod
    def _send_to_channels(notification: Notification, user: User):
        """ارسال نوتیفیکیشن به کانال‌های مختلف"""
        try:
            # دریافت ترجیحات کاربر
            preferences = getattr(user, 'notification_pref', None)
            if not preferences:
                # ایجاد ترجیحات پیش‌فرض
                preferences = UserPreference.objects.create(
                    user=user,
                    channels=[Channel.INAPP, Channel.SMS]
                )
            
            # ارسال به کانال‌های فعال
            for channel in preferences.channels:
                try:
                    if channel == Channel.INAPP:
                        send_inapp(notification)
                    elif channel == Channel.SMS:
                        send_sms(notification, user.phone)
                    elif channel == Channel.PUSH:
                        send_push(notification, user)
                    elif channel == Channel.MESSENGER:
                        send_messenger(notification, user)
                    elif channel == Channel.WEBHOOK:
                        send_webhook(notification, preferences.webhook_url)
                except Exception as e:
                    logger.error(f"Error sending to {channel}: {e}")
                    
        except Exception as e:
            logger.error(f"Error sending to channels: {e}")
    
    @staticmethod
    def create_order_notifications(order, event_type: str, **kwargs):
        """ایجاد نوتیفیکیشن‌های مربوط به سفارش"""
        customer = order.customer
        designer = order.assigned_designer
        
        if event_type == "created":
            # نوتیفیکیشن برای مشتری
            NotificationService.create_notification(
                user=customer,
                event=Event.ORDER_CREATED,
                title="سفارش ثبت شد",
                message=f"سفارش شما با شماره #{order.id} با موفقیت ثبت شد.",
                data={"order_id": order.id, "order_status": order.status}
            )
            
        elif event_type == "assigned":
            # نوتیفیکیشن برای طراح
            if designer:
                NotificationService.create_notification(
                    user=designer,
                    event=Event.ORDER_ASSIGNED,
                    title="سفارش جدید",
                    message=f"سفارش جدید #{order.id} برای طراحی به شما اختصاص یافت.",
                    data={"order_id": order.id, "customer_name": customer.username}
                )
                
        elif event_type == "design_uploaded":
            # نوتیفیکیشن برای مشتری
            NotificationService.create_notification(
                user=customer,
                event=Event.ORDER_DESIGN_UPLOADED,
                title="طرح آماده است",
                message=f"طرح نهایی سفارش #{order.id} آماده بررسی است.",
                data={"order_id": order.id, "designer_name": designer.username if designer else ""}
            )
            
        elif event_type == "customer_approval":
            approval_status = kwargs.get('approval_status', 'pending')
            if approval_status == "approved":
                # نوتیفیکیشن برای طراح
                if designer:
                    NotificationService.create_notification(
                        user=designer,
                        event=Event.ORDER_CUSTOMER_APPROVAL,
                        title="طرح تأیید شد",
                        message=f"طرح سفارش #{order.id} توسط مشتری تأیید شد.",
                        data={"order_id": order.id, "customer_name": customer.username}
                    )
            elif approval_status == "rejected":
                # نوتیفیکیشن برای طراح
                if designer:
                    NotificationService.create_notification(
                        user=designer,
                        event=Event.ORDER_CUSTOMER_APPROVAL,
                        title="طرح نیاز به اصلاح دارد",
                        message=f"طرح سفارش #{order.id} توسط مشتری رد شد و نیاز به اصلاح دارد.",
                        data={"order_id": order.id, "customer_name": customer.username, "feedback": kwargs.get('feedback', '')}
                    )
                    
        elif event_type == "ready_to_print":
            # نوتیفیکیشن برای مشتری
            NotificationService.create_notification(
                user=customer,
                event=Event.ORDER_READY_TO_PRINT,
                title="سفارش آماده چاپ",
                message=f"سفارش #{order.id} آماده چاپ است.",
                data={"order_id": order.id}
            )
            
        elif event_type == "printed":
            # نوتیفیکیشن برای مشتری
            NotificationService.create_notification(
                user=customer,
                event=Event.ORDER_PRINTED,
                title="سفارش چاپ شد",
                message=f"سفارش #{order.id} با موفقیت چاپ شد.",
                data={"order_id": order.id}
            )
            
        elif event_type == "delivered":
            # نوتیفیکیشن برای مشتری
            NotificationService.create_notification(
                user=customer,
                event=Event.ORDER_DELIVERED,
                title="سفارش تحویل شد",
                message=f"سفارش #{order.id} با موفقیت تحویل داده شد.",
                data={"order_id": order.id}
            )
    
    @staticmethod
    def create_workorder_notifications(workorder, event_type: str, **kwargs):
        """ایجاد نوتیفیکیشن‌های مربوط به کارگاه"""
        if event_type == "created":
            # نوتیفیکیشن برای اپراتور کارگاه
            if workorder.business:
                operators = workorder.business.users.all()
                for operator in operators:
                    NotificationService.create_notification(
                        user=operator,
                        event=Event.WORKORDER_CREATED,
                        title="کار جدید",
                        message=f"کار جدید #{workorder.id} برای کارگاه شما ایجاد شد.",
                        data={"workorder_id": workorder.id, "title": workorder.title}
                    )
    
    @staticmethod
    def create_task_notifications(task, event_type: str, **kwargs):
        """ایجاد نوتیفیکیشن‌های مربوط به وظایف"""
        if event_type == "status_changed":
            # نوتیفیکیشن برای مسئول وظیفه
            if task.assigned_to:
                NotificationService.create_notification(
                    user=task.assigned_to,
                    event=Event.TASK_STATUS,
                    title="وضعیت وظیفه تغییر کرد",
                    message=f"وضعیت وظیفه '{task.name}' به '{task.status}' تغییر کرد.",
                    data={"task_id": task.id, "status": task.status}
                )


# تابع کمکی برای استفاده در signals
def send_order_notification(order, event_type: str, **kwargs):
    """تابع کمکی برای ارسال نوتیفیکیشن سفارش"""
    NotificationService.create_order_notifications(order, event_type, **kwargs)


def send_workorder_notification(workorder, event_type: str, **kwargs):
    """تابع کمکی برای ارسال نوتیفیکیشن کارگاه"""
    NotificationService.create_workorder_notifications(workorder, event_type, **kwargs)


def send_task_notification(task, event_type: str, **kwargs):
    """تابع کمکی برای ارسال نوتیفیکیشن وظیفه"""
    NotificationService.create_task_notifications(task, event_type, **kwargs)
