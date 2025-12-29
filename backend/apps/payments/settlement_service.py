"""
سرویس‌های تسویه و تخصیص پرداخت
"""
from django.db import transaction
from django.utils import timezone
from decimal import Decimal
from datetime import datetime, timedelta
import logging

from .models import Payment, PaymentAllocation, Settlement, SettlementItem
from apps.workshop.models import BusinessUser
from apps.authentication.models import CustomUser

logger = logging.getLogger(__name__)


class PaymentSettlementService:
    """سرویس تسویه و تخصیص پرداخت"""
    
    @staticmethod
    def allocate_payment(payment):
        """
        تخصیص پرداخت بین کارگاه، ست‌بند و پلتفرم
        
        Args:
            payment: Payment object
        
        Returns:
            bool: موفقیت عملیات
        """
        try:
            with transaction.atomic():
                # دریافت اطلاعات کسب‌وکار و نرخ‌ها
                business = payment.order.business
                if not business:
                    logger.error(f"پرداخت {payment.id} کسب‌وکار ندارد")
                    return False
                
                # دریافت نرخ‌های پرداخت
                rates = PaymentSettlementService._get_payment_rates(business)
                
                # محاسبه مبالغ تخصیص
                allocations = PaymentSettlementService._calculate_allocations(
                    payment, rates
                )
                
                # ایجاد رکوردهای تخصیص
                for allocation_data in allocations:
                    PaymentAllocation.objects.create(
                        payment=payment,
                        **allocation_data
                    )
                
                logger.info(f"پرداخت {payment.id} با موفقیت تخصیص یافت")
                return True
                
        except Exception as e:
            logger.error(f"خطا در تخصیص پرداخت {payment.id}: {str(e)}")
            return False
    
    @staticmethod
    def _get_payment_rates(business):
        """دریافت نرخ‌های پرداخت کسب‌وکار"""
        try:
            business_members = BusinessUser.objects.filter(business=business)
            
            rates = {
                'workshop_rate': 70,  # پیش‌فرض
                'designer_rate': 20,  # پیش‌فرض
                'platform_rate': 10,  # پیش‌فرض
            }
            
            for member in business_members:
                if member.role == 'manager' and member.payment_type == 'percent':
                    rates['workshop_rate'] = member.payment_rate or 70
                elif member.role == 'set_designer' and member.payment_type == 'percent':
                    rates['designer_rate'] = member.payment_rate or 20
            
            return rates
            
        except Exception as e:
            logger.error(f"خطا در دریافت نرخ‌های پرداخت: {str(e)}")
            return {
                'workshop_rate': 70,
                'designer_rate': 20,
                'platform_rate': 10,
            }
    
    @staticmethod
    def _calculate_allocations(payment, rates):
        """محاسبه تخصیص‌های پرداخت"""
        try:
            amount = payment.amount
            business = payment.order.business
            
            allocations = []
            
            # تخصیص سهم کارگاه
            workshop_amount = amount * (rates['workshop_rate'] / 100)
            allocations.append({
                'allocation_type': 'workshop',
                'business': business,
                'amount': workshop_amount,
                'percentage': rates['workshop_rate'],
                'notes': f"سهم کارگاه {business.name}"
            })
            
            # تخصیص سهم ست‌بند (اگر سفارش ست‌بند دارد)
            if payment.order.set_design and payment.order.set_design.assigned_to:
                designer_amount = amount * (rates['designer_rate'] / 100)
                allocations.append({
                    'allocation_type': 'designer',
                    'recipient': payment.order.set_design.assigned_to,
                    'business': business,
                    'amount': designer_amount,
                    'percentage': rates['designer_rate'],
                    'notes': f"سهم ست‌بند {payment.order.set_design.assigned_to.username}"
                })
            
            # تخصیص سهم پلتفرم
            platform_amount = amount * (rates['platform_rate'] / 100)
            allocations.append({
                'allocation_type': 'platform',
                'amount': platform_amount,
                'percentage': rates['platform_rate'],
                'notes': "سهم پلتفرم"
            })
            
            return allocations
            
        except Exception as e:
            logger.error(f"خطا در محاسبه تخصیص‌ها: {str(e)}")
            return []
    
    @staticmethod
    def create_settlement(business, period_start, period_end, settlement_type='manual'):
        """
        ایجاد تسویه‌نامه برای دوره مشخص
        
        Args:
            business: Business object
            period_start: تاریخ شروع دوره
            period_end: تاریخ پایان دوره
            settlement_type: نوع تسویه
        
        Returns:
            Settlement object یا None
        """
        try:
            with transaction.atomic():
                # بررسی وجود تسویه‌نامه برای این دوره
                existing_settlement = Settlement.objects.filter(
                    business=business,
                    period_start=period_start,
                    period_end=period_end
                ).first()
                
                if existing_settlement:
                    logger.warning(f"تسویه‌نامه برای دوره {period_start} تا {period_end} قبلاً وجود دارد")
                    return existing_settlement
                
                # ایجاد تسویه‌نامه جدید
                settlement = Settlement.objects.create(
                    settlement_type=settlement_type,
                    business=business,
                    period_start=period_start,
                    period_end=period_end
                )
                
                # محاسبه مبالغ
                settlement.calculate_amounts()
                
                # ایجاد آیتم‌های تسویه
                PaymentSettlementService._create_settlement_items(settlement)
                
                logger.info(f"تسویه‌نامه {settlement.id} برای کسب‌وکار {business.name} ایجاد شد")
                return settlement
                
        except Exception as e:
            logger.error(f"خطا در ایجاد تسویه‌نامه: {str(e)}")
            return None
    
    @staticmethod
    def _create_settlement_items(settlement):
        """ایجاد آیتم‌های تسویه‌نامه"""
        try:
            # دریافت تخصیص‌های پرداخت در دوره
            allocations = PaymentAllocation.objects.filter(
                payment__order__business=settlement.business,
                payment__paid_at__date__range=[settlement.period_start, settlement.period_end],
                status='pending'
            )
            
            for allocation in allocations:
                SettlementItem.objects.create(
                    settlement=settlement,
                    payment_allocation=allocation,
                    amount=allocation.amount
                )
                
                # بروزرسانی وضعیت تخصیص
                allocation.status = 'paid'
                allocation.paid_at = timezone.now()
                allocation.save()
            
            logger.info(f"{allocations.count()} آیتم تسویه ایجاد شد")
            
        except Exception as e:
            logger.error(f"خطا در ایجاد آیتم‌های تسویه: {str(e)}")
    
    @staticmethod
    def process_settlement(settlement, processed_by):
        """
        پردازش تسویه‌نامه
        
        Args:
            settlement: Settlement object
            processed_by: User object
        
        Returns:
            bool: موفقیت عملیات
        """
        try:
            with transaction.atomic():
                if settlement.status != 'pending':
                    logger.warning(f"تسویه‌نامه {settlement.id} در وضعیت {settlement.status} است")
                    return False
                
                # بروزرسانی وضعیت
                settlement.status = 'processing'
                settlement.processed_by = processed_by
                settlement.processed_at = timezone.now()
                settlement.save()
                
                # پردازش آیتم‌ها
                PaymentSettlementService._process_settlement_items(settlement)
                
                # تکمیل تسویه‌نامه
                settlement.status = 'completed'
                settlement.save()
                
                logger.info(f"تسویه‌نامه {settlement.id} با موفقیت پردازش شد")
                return True
                
        except Exception as e:
            logger.error(f"خطا در پردازش تسویه‌نامه {settlement.id}: {str(e)}")
            settlement.status = 'cancelled'
            settlement.save()
            return False
    
    @staticmethod
    def _process_settlement_items(settlement):
        """پردازش آیتم‌های تسویه‌نامه"""
        try:
            # در اینجا می‌توانید منطق پرداخت واقعی را پیاده‌سازی کنید
            # مثلاً ارسال درخواست پرداخت به بانک یا سیستم پرداخت
            
            for item in settlement.items.all():
                # بروزرسانی وضعیت تخصیص
                item.payment_allocation.status = 'paid'
                item.payment_allocation.paid_at = timezone.now()
                item.payment_allocation.save()
                
                # ارسال اعلان به دریافت‌کننده
                PaymentSettlementService._notify_recipient(item.payment_allocation)
            
            logger.info(f"آیتم‌های تسویه‌نامه {settlement.id} پردازش شدند")
            
        except Exception as e:
            logger.error(f"خطا در پردازش آیتم‌های تسویه: {str(e)}")
    
    @staticmethod
    def _notify_recipient(allocation):
        """ارسال اعلان به دریافت‌کننده"""
        try:
            from apps.notifications.services import NotificationService
            
            if allocation.recipient:
                NotificationService.send_notification(
                    user=allocation.recipient,
                    title="تسویه پرداخت",
                    message=f"مبلغ {allocation.amount} تومان به حساب شما واریز شد",
                    notification_type='settlement'
                )
            
        except Exception as e:
            logger.error(f"خطا در ارسال اعلان: {str(e)}")
    
    @staticmethod
    def get_settlement_report(business, start_date, end_date):
        """
        دریافت گزارش تسویه برای دوره مشخص
        
        Args:
            business: Business object
            start_date: تاریخ شروع
            end_date: تاریخ پایان
        
        Returns:
            dict: گزارش تسویه
        """
        try:
            settlements = Settlement.objects.filter(
                business=business,
                period_start__gte=start_date,
                period_end__lte=end_date
            )
            
            total_settlements = settlements.count()
            total_amount = sum(s.total_amount for s in settlements)
            total_workshop_amount = sum(s.workshop_amount for s in settlements)
            total_designer_amount = sum(s.designer_amount for s in settlements)
            total_platform_amount = sum(s.platform_amount for s in settlements)
            
            return {
                'business_name': business.name,
                'period': f"{start_date} تا {end_date}",
                'total_settlements': total_settlements,
                'total_amount': float(total_amount),
                'workshop_amount': float(total_workshop_amount),
                'designer_amount': float(total_designer_amount),
                'platform_amount': float(total_platform_amount),
                'settlements': [
                    {
                        'id': s.id,
                        'period_start': s.period_start,
                        'period_end': s.period_end,
                        'total_amount': float(s.total_amount),
                        'status': s.status,
                        'created_at': s.created_at
                    }
                    for s in settlements
                ]
            }
            
        except Exception as e:
            logger.error(f"خطا در دریافت گزارش تسویه: {str(e)}")
            return {}
