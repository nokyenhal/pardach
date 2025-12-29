"""
تسک‌های سیستم گزارش‌گیری
"""
from celery import shared_task
from django.utils import timezone
from django.conf import settings
import os
import json
from datetime import datetime, timedelta

from .models import Report, ReportType
from .report_generators import ReportGeneratorFactory


@shared_task(bind=True)
def generate_report_task(self, report_id):
    """
    تسک تولید گزارش
    """
    try:
        report = Report.objects.get(id=report_id)
        report.status = 'processing'
        report.save()
        
        # ایجاد generator مناسب
        generator = ReportGeneratorFactory.create_generator(
            report_type=report.type,
            format=report.format
        )
        
        # تولید گزارش
        file_path = generator.generate_report(
            report=report,
            parameters=report.parameters,
            filters=report.filters
        )
        
        # بروزرسانی گزارش
        report.status = 'completed'
        report.file_path = file_path
        report.file_size = os.path.getsize(file_path) if os.path.exists(file_path) else 0
        report.completed_at = timezone.now()
        report.save()
        
        return {
            'status': 'success',
            'report_id': report_id,
            'file_path': file_path
        }
        
    except Report.DoesNotExist:
        return {
            'status': 'error',
            'message': 'گزارش یافت نشد',
            'report_id': report_id
        }
    except Exception as e:
        # بروزرسانی وضعیت خطا
        try:
            report = Report.objects.get(id=report_id)
            report.status = 'failed'
            report.error_message = str(e)
            report.save()
        except:
            pass
        
        return {
            'status': 'error',
            'message': str(e),
            'report_id': report_id
        }


@shared_task
def cleanup_old_reports():
    """
    تسک پاک‌سازی گزارش‌های قدیمی
    """
    from django.conf import settings
    
    # حذف گزارش‌های قدیمی‌تر از 30 روز
    cutoff_date = timezone.now() - timedelta(days=30)
    old_reports = Report.objects.filter(
        created_at__lt=cutoff_date,
        status__in=['completed', 'failed', 'cancelled']
    )
    
    deleted_count = 0
    for report in old_reports:
        # حذف فایل فیزیکی
        if report.file_path and os.path.exists(report.file_path):
            try:
                os.remove(report.file_path)
            except:
                pass
        
        # حذف رکورد از دیتابیس
        report.delete()
        deleted_count += 1
    
    return {
        'status': 'success',
        'deleted_count': deleted_count
    }


@shared_task
def generate_scheduled_reports():
    """
    تسک تولید گزارش‌های زمان‌بندی شده
    """
    from .models import ReportSchedule
    
    now = timezone.now()
    active_schedules = ReportSchedule.objects.filter(
        is_active=True,
        next_run__lte=now
    )
    
    generated_count = 0
    for schedule in active_schedules:
        try:
            # ایجاد گزارش
            report = Report.objects.create(
                name=f"{schedule.template.name} - {now.strftime('%Y-%m-%d %H:%M')}",
                description=f"گزارش زمان‌بندی شده: {schedule.name}",
                type=schedule.template.type,
                format=schedule.template.format,
                parameters=schedule.parameters,
                filters=schedule.filters,
                created_by=schedule.created_by,
                status='pending'
            )
            
            # شروع تولید گزارش
            generate_report_task.delay(report.id)
            
            # بروزرسانی زمان اجرای بعدی
            schedule.last_run = now
            schedule.next_run = calculate_next_run(schedule.frequency, now)
            schedule.save()
            
            generated_count += 1
            
        except Exception as e:
            print(f"خطا در تولید گزارش زمان‌بندی شده {schedule.id}: {str(e)}")
    
    return {
        'status': 'success',
        'generated_count': generated_count
    }


def calculate_next_run(frequency, current_time):
    """
    محاسبه زمان اجرای بعدی
    """
    if frequency == 'daily':
        return current_time + timedelta(days=1)
    elif frequency == 'weekly':
        return current_time + timedelta(weeks=1)
    elif frequency == 'monthly':
        return current_time + timedelta(days=30)
    elif frequency == 'quarterly':
        return current_time + timedelta(days=90)
    elif frequency == 'yearly':
        return current_time + timedelta(days=365)
    else:
        return current_time + timedelta(days=1)


@shared_task
def send_report_notifications():
    """
    تسک ارسال اعلان‌های گزارش
    """
    from .models import Report
    from apps.notifications.notification_service import NotificationService
    
    # گزارش‌های تکمیل شده در 24 ساعت گذشته
    yesterday = timezone.now() - timedelta(days=1)
    completed_reports = Report.objects.filter(
        status='completed',
        completed_at__gte=yesterday
    )
    
    for report in completed_reports:
        try:
            # ارسال اعلان به کاربر
            NotificationService.create_notification(
                user=report.created_by,
                event='report.completed',
                title='گزارش آماده شد',
                message=f'گزارش "{report.name}" با موفقیت تولید شد.',
                data={
                    'report_id': report.id,
                    'report_name': report.name,
                    'report_type': report.type
                }
            )
        except Exception as e:
            print(f"خطا در ارسال اعلان گزارش {report.id}: {str(e)}")
    
    return {
        'status': 'success',
        'notifications_sent': completed_reports.count()
    }


@shared_task
def generate_daily_reports():
    """
    تسک تولید گزارش‌های روزانه
    """
    from .models import Report, ReportType
    
    try:
        # ایجاد گزارش فروش روزانه
        daily_sales_report = Report.objects.create(
            name=f"گزارش فروش روزانه - {timezone.now().strftime('%Y-%m-%d')}",
            description="گزارش فروش روزانه خودکار",
            type=ReportType.objects.get_or_create(name='sales_daily')[0],
            format='pdf',
            parameters={'date': timezone.now().date().isoformat()},
            status='pending'
        )
        
        # شروع تولید گزارش
        generate_report_task.delay(daily_sales_report.id)
        
        return {
            'status': 'success',
            'message': 'گزارش روزانه ایجاد شد',
            'report_id': daily_sales_report.id
        }
        
    except Exception as e:
        return {
            'status': 'error',
            'message': str(e)
        }
