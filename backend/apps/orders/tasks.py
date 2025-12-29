"""
تسک‌های سیستم سفارشات
"""
from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from .models import Order, OrderSection
from apps.notifications.notification_service import NotificationService


@shared_task
def process_pending_orders():
    """
    تسک پردازش سفارشات در انتظار
    """
    # سفارشات در انتظار پردازش
    pending_orders = Order.objects.filter(
        status='submitted',
        created_at__lte=timezone.now() - timedelta(minutes=5)  # 5 دقیقه تاخیر
    )
    
    processed_count = 0
    for order in pending_orders:
        try:
            # بررسی و تایید سفارش
            order.status = 'assigned'
            order.save()
            
            # ارسال اعلان
            NotificationService.create_notification(
                user=order.customer,
                event='order.assigned',
                title='سفارش تایید شد',
                message=f'سفارش شماره {order.order_number} تایید و به کارگاه ارسال شد.',
                data={
                    'order_id': order.id,
                    'order_number': order.order_number,
                    'status': order.status
                }
            )
            
            processed_count += 1
            
        except Exception as e:
            print(f"خطا در پردازش سفارش {order.id}: {str(e)}")
    
    return {
        'status': 'success',
        'processed_count': processed_count
    }


@shared_task
def check_overdue_orders():
    """
    تسک بررسی سفارشات منقضی شده
    """
    # سفارشات منقضی شده
    overdue_orders = Order.objects.filter(
        due_date__lt=timezone.now(),
        status__in=['assigned', 'ready_to_print', 'printed']
    )
    
    updated_count = 0
    for order in overdue_orders:
        try:
            # بروزرسانی وضعیت
            order.status = 'overdue'
            order.save()
            
            # ارسال اعلان
            NotificationService.create_notification(
                user=order.customer,
                event='order.overdue',
                title='سفارش منقضی شد',
                message=f'سفارش شماره {order.order_number} منقضی شده است.',
                data={
                    'order_id': order.id,
                    'order_number': order.order_number,
                    'due_date': order.due_date.isoformat()
                }
            )
            
            updated_count += 1
            
        except Exception as e:
            print(f"خطا در بروزرسانی سفارش منقضی {order.id}: {str(e)}")
    
    return {
        'status': 'success',
        'updated_count': updated_count
    }


@shared_task
def generate_order_reports():
    """
    تسک تولید گزارش‌های سفارشات
    """
    from apps.reporting.tasks import generate_report_task
    from apps.reporting.models import Report, ReportType
    
    try:
        # ایجاد گزارش سفارشات روزانه
        daily_orders_report = Report.objects.create(
            name=f"گزارش سفارشات روزانه - {timezone.now().strftime('%Y-%m-%d')}",
            description="گزارش سفارشات روزانه خودکار",
            type=ReportType.objects.get_or_create(name='orders_daily')[0],
            format='pdf',
            parameters={'date': timezone.now().date().isoformat()},
            status='pending'
        )
        
        # شروع تولید گزارش
        generate_report_task.delay(daily_orders_report.id)
        
        return {
            'status': 'success',
            'message': 'گزارش سفارشات روزانه ایجاد شد',
            'report_id': daily_orders_report.id
        }
        
    except Exception as e:
        return {
            'status': 'error',
            'message': str(e)
        }


@shared_task
def cleanup_completed_orders():
    """
    تسک پاک‌سازی سفارشات تکمیل شده قدیمی
    """
    # سفارشات تکمیل شده قدیمی‌تر از 90 روز
    cutoff_date = timezone.now() - timedelta(days=90)
    old_orders = Order.objects.filter(
        status='delivered',
        updated_at__lt=cutoff_date
    )
    
    archived_count = 0
    for order in old_orders:
        try:
            # آرشیو کردن سفارش
            order.is_archived = True
            order.save()
            archived_count += 1
            
        except Exception as e:
            print(f"خطا در آرشیو سفارش {order.id}: {str(e)}")
    
    return {
        'status': 'success',
        'archived_count': archived_count
    }
