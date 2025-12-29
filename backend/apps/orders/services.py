"""
سرویس‌های مرتبط با سفارشات
"""
from django.db.models import Q, Count, Avg
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import Distance
from django.contrib.gis.db.models.functions import Distance as DistanceFunc
from apps.workshop.models import Workshop, Business
from apps.authentication.models import CustomUser
from apps.orders.models import Order
import logging

logger = logging.getLogger(__name__)


class WorkshopSelectionService:
    """سرویس انتخاب خودکار کارگاه"""
    
    def __init__(self):
        self.max_distance_km = 50  # حداکثر فاصله بر حسب کیلومتر
        self.max_capacity_percentage = 80  # حداکثر ظرفیت استفاده شده
    
    def select_workshop(self, order_data, customer_location=None):
        """
        انتخاب خودکار کارگاه بر اساس معیارهای مختلف
        
        Args:
            order_data: اطلاعات سفارش
            customer_location: موقعیت جغرافیایی مشتری (Point object)
        
        Returns:
            Workshop object یا None
        """
        try:
            # دریافت لیست کارگاه‌های فعال
            workshops = Workshop.objects.filter(is_active=True)
            
            if not workshops.exists():
                logger.warning("هیچ کارگاه فعالی یافت نشد")
                return None
            
            # فیلتر بر اساس فاصله جغرافیایی
            if customer_location:
                workshops = self._filter_by_distance(workshops, customer_location)
            
            # فیلتر بر اساس ظرفیت
            workshops = self._filter_by_capacity(workshops)
            
            # فیلتر بر اساس نوع سفارش
            workshops = self._filter_by_order_type(workshops, order_data.get('order_type', 'online'))
            
            # فیلتر بر اساس اولویت
            workshops = self._filter_by_priority(workshops)
            
            if not workshops.exists():
                logger.warning("هیچ کارگاه مناسبی یافت نشد")
                return None
            
            # انتخاب بهترین کارگاه
            selected_workshop = self._select_best_workshop(workshops, order_data)
            
            logger.info(f"کارگاه {selected_workshop.name} برای سفارش انتخاب شد")
            return selected_workshop
            
        except Exception as e:
            logger.error(f"خطا در انتخاب کارگاه: {str(e)}")
            return None
    
    def _filter_by_distance(self, workshops, customer_location):
        """فیلتر کارگاه‌ها بر اساس فاصله جغرافیایی"""
        try:
            # اگر کارگاه‌ها موقعیت جغرافیایی دارند
            workshops_with_location = workshops.exclude(
                Q(business__address__isnull=True) | Q(business__address='')
            )
            
            if workshops_with_location.exists():
                # محاسبه فاصله و فیلتر
                workshops_with_distance = workshops_with_location.annotate(
                    distance=DistanceFunc(
                        'business__location',
                        customer_location
                    )
                ).filter(
                    distance__lte=Distance(km=self.max_distance_km)
                ).order_by('distance')
                
                return workshops_with_distance
            else:
                # اگر موقعیت جغرافیایی ندارند، همه را برگردان
                return workshops
                
        except Exception as e:
            logger.error(f"خطا در فیلتر فاصله: {str(e)}")
            return workshops
    
    def _filter_by_capacity(self, workshops):
        """فیلتر کارگاه‌ها بر اساس ظرفیت"""
        try:
            # محاسبه تعداد سفارشات فعال هر کارگاه
            workshops_with_capacity = workshops.annotate(
                active_orders_count=Count(
                    'work_orders',
                    filter=Q(work_orders__status__in=['pending', 'in_progress'])
                ),
                total_capacity=Count('staff', filter=Q(staff__is_active=True)) * 10  # فرض: هر کارمند 10 سفارش
            ).annotate(
                capacity_percentage=(
                    models.F('active_orders_count') * 100 / models.F('total_capacity')
                )
            ).filter(
                capacity_percentage__lte=self.max_capacity_percentage
            )
            
            return workshops_with_capacity
            
        except Exception as e:
            logger.error(f"خطا در فیلتر ظرفیت: {str(e)}")
            return workshops
    
    def _filter_by_order_type(self, workshops, order_type):
        """فیلتر کارگاه‌ها بر اساس نوع سفارش"""
        try:
            if order_type == 'onsite':
                # برای سفارشات حضوری، کارگاه‌های نزدیک‌تر را اولویت بده
                return workshops.order_by('business__address')
            else:
                # برای سفارشات آنلاین، همه کارگاه‌ها مناسب هستند
                return workshops
                
        except Exception as e:
            logger.error(f"خطا در فیلتر نوع سفارش: {str(e)}")
            return workshops
    
    def _filter_by_priority(self, workshops):
        """فیلتر کارگاه‌ها بر اساس اولویت"""
        try:
            # کارگاه‌هایی که کمتر استفاده شده‌اند را اولویت بده
            workshops_with_priority = workshops.annotate(
                recent_orders_count=Count(
                    'work_orders',
                    filter=Q(work_orders__created_at__gte=timezone.now() - timedelta(days=7))
                )
            ).order_by('recent_orders_count')
            
            return workshops_with_priority
            
        except Exception as e:
            logger.error(f"خطا در فیلتر اولویت: {str(e)}")
            return workshops
    
    def _select_best_workshop(self, workshops, order_data):
        """انتخاب بهترین کارگاه از لیست فیلتر شده"""
        try:
            # محاسبه امتیاز برای هر کارگاه
            workshop_scores = []
            
            for workshop in workshops:
                score = self._calculate_workshop_score(workshop, order_data)
                workshop_scores.append((workshop, score))
            
            # مرتب‌سازی بر اساس امتیاز (بالاترین امتیاز اول)
            workshop_scores.sort(key=lambda x: x[1], reverse=True)
            
            return workshop_scores[0][0] if workshop_scores else None
            
        except Exception as e:
            logger.error(f"خطا در انتخاب بهترین کارگاه: {str(e)}")
            return workshops.first() if workshops.exists() else None
    
    def _calculate_workshop_score(self, workshop, order_data):
        """محاسبه امتیاز کارگاه"""
        try:
            score = 0
            
            # امتیاز بر اساس کیفیت کارگاه
            if hasattr(workshop, 'rating'):
                score += workshop.rating * 10
            
            # امتیاز بر اساس تعداد کارمندان
            staff_count = workshop.staff.filter(is_active=True).count()
            score += staff_count * 2
            
            # امتیاز بر اساس تجربه (تعداد سفارشات تکمیل شده)
            completed_orders = workshop.work_orders.filter(status='delivered').count()
            score += completed_orders * 0.1
            
            # امتیاز بر اساس سرعت (میانگین زمان تکمیل)
            avg_completion_time = workshop.work_orders.filter(
                status='delivered'
            ).aggregate(
                avg_time=Avg('delivered_at' - 'created_at')
            )['avg_time']
            
            if avg_completion_time:
                # هرچه سریع‌تر، امتیاز بالاتر
                score += max(0, 100 - avg_completion_time.days)
            
            return score
            
        except Exception as e:
            logger.error(f"خطا در محاسبه امتیاز کارگاه {workshop.name}: {str(e)}")
            return 0


class OrderWorkflowService:
    """سرویس مدیریت گردش کار سفارشات"""
    
    @staticmethod
    def transition_order_status(order, new_status, user=None, notes=''):
        """
        تغییر وضعیت سفارش با اعتبارسنجی
        
        Args:
            order: Order object
            new_status: وضعیت جدید
            user: کاربر انجام‌دهنده
            notes: یادداشت
        
        Returns:
            bool: موفقیت عملیات
        """
        try:
            # اعتبارسنجی انتقال وضعیت
            if not OrderWorkflowService._is_valid_transition(order.status, new_status):
                logger.warning(f"انتقال نامعتبر از {order.status} به {new_status}")
                return False
            
            # تغییر وضعیت
            old_status = order.status
            order.status = new_status
            
            # بروزرسانی فیلدهای مرتبط
            if new_status == 'designer_assigned':
                order.assigned_designer = user
            elif new_status == 'customer_approved':
                order.customer_approval_status = 'approved'
            elif new_status == 'revision_requested':
                order.customer_approval_status = 'needs_revision'
            elif new_status == 'sent_to_workshop':
                # ایجاد WorkOrder
                OrderWorkflowService._create_work_order(order)
            
            order.save()
            
            # ثبت لاگ تغییر وضعیت
            OrderWorkflowService._log_status_change(order, old_status, new_status, user, notes)
            
            logger.info(f"وضعیت سفارش {order.id} از {old_status} به {new_status} تغییر یافت")
            return True
            
        except Exception as e:
            logger.error(f"خطا در تغییر وضعیت سفارش {order.id}: {str(e)}")
            return False
    
    @staticmethod
    def _is_valid_transition(current_status, new_status):
        """بررسی اعتبار انتقال وضعیت"""
        valid_transitions = {
            'draft': ['submitted', 'cancelled'],
            'submitted': ['designer_assigned', 'cancelled', 'on_hold'],
            'designer_assigned': ['setdesign_in_progress', 'cancelled'],
            'setdesign_in_progress': ['ready_for_review', 'cancelled'],
            'ready_for_review': ['customer_approved', 'revision_requested', 'cancelled'],
            'customer_approved': ['sent_to_workshop', 'cancelled'],
            'revision_requested': ['setdesign_in_progress', 'cancelled'],
            'sent_to_workshop': ['in_production', 'cancelled'],
            'in_production': ['printed', 'cancelled'],
            'printed': ['delivered', 'cancelled'],
            'delivered': ['closed'],
            'on_hold': ['submitted', 'cancelled'],
            'cancelled': [],
            'refunded': [],
            'closed': []
        }
        
        return new_status in valid_transitions.get(current_status, [])
    
    @staticmethod
    def _create_work_order(order):
        """ایجاد WorkOrder برای سفارش"""
        try:
            from apps.workshop.models import WorkOrder
            
            if not order.business:
                logger.error(f"سفارش {order.id} کسب‌وکار ندارد")
                return None
            
            work_order = WorkOrder.objects.create(
                workshop=order.business,
                set_design=order.set_design,
                order=order,
                customer=order.customer,
                title=f"سفارش #{order.id}",
                status='pending',
                due_date=order.due_date,
                notes=f"سفارش از {order.customer.username}"
            )
            
            logger.info(f"WorkOrder {work_order.id} برای سفارش {order.id} ایجاد شد")
            return work_order
            
        except Exception as e:
            logger.error(f"خطا در ایجاد WorkOrder برای سفارش {order.id}: {str(e)}")
            return None
    
    @staticmethod
    def _log_status_change(order, old_status, new_status, user, notes):
        """ثبت لاگ تغییر وضعیت"""
        try:
            from apps.authentication.models import AccessLog
            
            AccessLog.objects.create(
                user=user,
                action='update',
                resource_type='Order',
                resource_id=order.id,
                ip_address='127.0.0.1',  # باید از request دریافت شود
                success=True,
                error_message=f"وضعیت از {old_status} به {new_status} تغییر یافت. {notes}"
            )
            
        except Exception as e:
            logger.error(f"خطا در ثبت لاگ تغییر وضعیت: {str(e)}")


# Import های مورد نیاز
from django.db import models
from django.utils import timezone
from datetime import timedelta
