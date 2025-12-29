"""
Signals برای کارگاه
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

from .models import WorkOrder, Task
from apps.orders.models import Order


@receiver(post_save, sender=Order)
def create_work_order_on_order_confirmation(sender, instance, created, **kwargs):
    """
    ایجاد WorkOrder خودکار هنگام تأیید سفارش
    """
    # فقط برای سفارشات تأیید شده
    if instance.status in ['submitted', 'assigned', 'in_progress']:
        # بررسی وجود WorkOrder
        if not hasattr(instance, 'work_order'):
            # ایجاد WorkOrder جدید
            work_order = WorkOrder.objects.create(
                order=instance,
                workshop=instance.business.workshop if hasattr(instance.business, 'workshop') else None,
                customer=instance.customer,
                business_customer=instance.business,
                title=f"سفارش کار #{instance.id}",
                order_type='print',
                priority=100,
                due_date=instance.due_date,
                notes={'order_id': instance.id, 'created_from': 'order'}
            )
            
            # ایجاد تسک‌ها برای هر بخش سفارش
            for section in instance.sections.all():
                Task.objects.create(
                    work_order=work_order,
                    section=section,
                    name=f"چاپ {section.location.name}",
                    description=f"چاپ طرح {section.design.title if section.design else 'بدون طرح'} روی {section.location.name}",
                    stage='paper_print',
                    order_index=section.id,
                    notes=f"رنگ: {section.color}"
                )


@receiver(post_save, sender=WorkOrder)
def create_default_tasks_on_work_order_creation(sender, instance, created, **kwargs):
    """
    ایجاد تسک‌های پیش‌فرض هنگام ایجاد WorkOrder
    """
    if created and instance.order:
        # ایجاد تسک‌های پیش‌فرض
        default_tasks = [
            {
                'name': 'بررسی فایل‌ها',
                'stage': 'setdesign',
                'order_index': 1,
                'description': 'بررسی فایل‌های طراحی و آماده‌سازی برای چاپ'
            },
            {
                'name': 'چاپ روی کاغذ',
                'stage': 'paper_print',
                'order_index': 2,
                'description': 'چاپ طرح روی کاغذ'
            },
            {
                'name': 'پرس حرارتی',
                'stage': 'heat_press',
                'order_index': 3,
                'description': 'انتقال طرح از کاغذ به پارچه'
            },
            {
                'name': 'کنترل کیفیت',
                'stage': 'qc',
                'order_index': 4,
                'description': 'بررسی کیفیت چاپ و رفع عیوب'
            },
            {
                'name': 'بسته‌بندی',
                'stage': 'pack',
                'order_index': 5,
                'description': 'بسته‌بندی نهایی محصول'
            }
        ]
        
        for task_data in default_tasks:
            Task.objects.create(
                work_order=instance,
                **task_data
            )