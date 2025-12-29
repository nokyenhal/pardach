"""
ViewSet های کارگاه و اپراتور
"""
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone

from .models import WorkOrder, Task, Workshop, WorkshopStaff, Business, Customer
from .serializers import (
    WorkOrderSerializer, TaskSerializer, WorkshopSerializer, CustomerSerializer
)
from .permissions import IsWorkshopOperator, IsWorkshopManager


class WorkOrderViewSet(viewsets.ModelViewSet):
    """
    ViewSet برای مدیریت سفارشات کارگاه
    """
    serializer_class = WorkOrderSerializer
    permission_classes = [permissions.IsAuthenticated]  # Removed IsWorkshopOperator for now

    def get_queryset(self):
        """
        فقط سفارشات متعلق به کارگاه‌های کاربر را برگرداند
        """
        user = self.request.user
        
        # اگر کاربر مدیر است، همه سفارشات را ببیند
        if user.is_staff:
            return WorkOrder.objects.all()
        
        # دریافت کارگاه‌های کاربر
        user_workshops = WorkshopStaff.objects.filter(
            user=user,
            is_active=True
        ).values_list('workshop', flat=True)
        
        return WorkOrder.objects.filter(workshop__in=user_workshops)

    def perform_create(self, serializer):
        """
        ایجاد سفارش کار جدید
        """
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'], url_path='mark-as-printed')
    def mark_as_printed(self, request, pk=None):
        """
        ثبت پایان چاپ
        """
        work_order = self.get_object()
        
        # بررسی دسترسی
        if not self._has_workshop_access(work_order):
            return Response(
                {'error': 'شما دسترسی به این سفارش کار ندارید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        work_order.status = 'printed'
        work_order.printed_at = timezone.now()
        work_order.save()
        
        return Response({
            'message': 'سفارش کار به عنوان چاپ شده ثبت شد',
            'status': work_order.status,
            'printed_at': work_order.printed_at
        })

    @action(detail=True, methods=['post'], url_path='mark-as-delivered')
    def mark_as_delivered(self, request, pk=None):
        """
        ثبت تحویل به مشتری
        """
        work_order = self.get_object()
        
        # بررسی دسترسی
        if not self._has_workshop_access(work_order):
            return Response(
                {'error': 'شما دسترسی به این سفارش کار ندارید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        work_order.status = 'delivered'
        work_order.delivered_at = timezone.now()
        work_order.save()
        
        return Response({
            'message': 'سفارش کار به عنوان تحویل داده شده ثبت شد',
            'status': work_order.status,
            'delivered_at': work_order.delivered_at
        })

    @action(detail=True, methods=['post'], url_path='start-production')
    def start_production(self, request, pk=None):
        """
        شروع تولید
        """
        work_order = self.get_object()
        
        # بررسی دسترسی
        if not self._has_workshop_access(work_order):
            return Response(
                {'error': 'شما دسترسی به این سفارش کار ندارید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        work_order.status = 'in_progress'
        work_order.save()
        
        return Response({
            'message': 'تولید شروع شد',
            'status': work_order.status
        })

    @action(detail=False, methods=['get'], url_path='active-tasks')
    def list_active_tasks(self, request):
        """
        نمایش وظایف باز برای اپراتور
        """
        user = self.request.user
        
        # دریافت کارگاه‌های کاربر
        user_workshops = WorkshopStaff.objects.filter(
            user=user,
            is_active=True
        ).values_list('workshop', flat=True)
        
        # دریافت تسک‌های فعال
        active_tasks = Task.objects.filter(
            work_order__workshop__in=user_workshops,
            status__in=['todo', 'doing']
        ).select_related('work_order', 'section')
        
        serializer = TaskSerializer(active_tasks, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='tasks')
    def get_tasks(self, request, pk=None):
        """
        دریافت تسک‌های یک سفارش کار
        """
        work_order = self.get_object()
        
        # بررسی دسترسی
        if not self._has_workshop_access(work_order):
            return Response(
                {'error': 'شما دسترسی به این سفارش کار ندارید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        tasks = work_order.tasks.all()
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)

    def _has_workshop_access(self, work_order):
        """
        بررسی دسترسی کاربر به سفارش کار
        """
        user = self.request.user
        
        # اگر کاربر مدیر است
        if user.is_staff:
            return True
        
        # بررسی عضویت در کارگاه
        return WorkshopStaff.objects.filter(
            user=user,
            workshop=work_order.workshop,
            is_active=True
        ).exists()


class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet برای مدیریت تسک‌ها
    """
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated, IsWorkshopOperator]

    def get_queryset(self):
        """
        فقط تسک‌های متعلق به کارگاه‌های کاربر را برگرداند
        """
        user = self.request.user
        
        # اگر کاربر مدیر است
        if user.is_staff:
            return Task.objects.all()
        
        # دریافت کارگاه‌های کاربر
        user_workshops = WorkshopStaff.objects.filter(
            user=user,
            is_active=True
        ).values_list('workshop', flat=True)
        
        return Task.objects.filter(work_order__workshop__in=user_workshops)

    @action(detail=True, methods=['post'], url_path='mark-completed')
    def mark_completed(self, request, pk=None):
        """
        علامت‌گذاری تسک به عنوان تکمیل شده
        """
        task = self.get_object()
        
        # بررسی دسترسی
        if not self._has_workshop_access(task.work_order):
            return Response(
                {'error': 'شما دسترسی به این تسک ندارید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        task.completed = True
        task.status = 'done'
        task.completed_at = timezone.now()
        task.save()
        
        return Response({
            'message': 'تسک به عنوان تکمیل شده ثبت شد',
            'completed': task.completed,
            'completed_at': task.completed_at
        })

    @action(detail=True, methods=['post'], url_path='start-task')
    def start_task(self, request, pk=None):
        """
        شروع تسک
        """
        task = self.get_object()
        
        # بررسی دسترسی
        if not self._has_workshop_access(task.work_order):
            return Response(
                {'error': 'شما دسترسی به این تسک ندارید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        task.status = 'doing'
        task.started_at = timezone.now()
        task.save()
        
        return Response({
            'message': 'تسک شروع شد',
            'status': task.status,
            'started_at': task.started_at
        })

    def _has_workshop_access(self, work_order):
        """
        بررسی دسترسی کاربر به سفارش کار
        """
        user = self.request.user
        
        # اگر کاربر مدیر است
        if user.is_staff:
            return True
        
        # بررسی عضویت در کارگاه
        return WorkshopStaff.objects.filter(
            user=user,
            workshop=work_order.workshop,
            is_active=True
        ).exists()


class WorkshopViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet برای مشاهده کارگاه‌ها
    """
    serializer_class = WorkshopSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """
        فقط کارگاه‌هایی که کاربر عضو آن‌هاست
        """
        user = self.request.user
        
        # اگر کاربر مدیر است
        if user.is_staff:
            return Workshop.objects.all()
        
        # دریافت کارگاه‌های کاربر
        user_workshops = WorkshopStaff.objects.filter(
            user=user,
            is_active=True
        ).values_list('workshop', flat=True)
        
        return Workshop.objects.filter(id__in=user_workshops)


class CustomerViewSet(viewsets.ModelViewSet):
    """
    ViewSet برای مدیریت مشتریان کارگاه
    """
    serializer_class = CustomerSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """
        فقط مشتریان متعلق به کسب‌وکارهای کاربر را برگرداند
        """
        user = self.request.user
        
        # اگر کاربر مدیر است، همه مشتریان را ببیند
        if user.is_staff or user.is_superuser:
            return Customer.objects.all()
        
        # دریافت کسب‌وکارهای کاربر
        # از طریق BusinessUser یا از طریق WorkshopStaff -> Workshop -> Business
        from .models import BusinessUser
        
        user_businesses = BusinessUser.objects.filter(
            user=user,
            is_active=True
        ).values_list('business', flat=True)
        
        # همچنین از طریق کارگاه‌ها
        user_workshops = WorkshopStaff.objects.filter(
            user=user,
            is_active=True
        ).values_list('workshop__business', flat=True)
        
        all_business_ids = list(user_businesses) + list(user_workshops)
        
        return Customer.objects.filter(business_id__in=all_business_ids)
    
    def perform_create(self, serializer):
        """
        ایجاد مشتری جدید
        """
        # اگر business مشخص نشده، از کسب‌وکار کاربر استفاده کن
        if 'business' not in serializer.validated_data:
            from .models import BusinessUser
            user_business = BusinessUser.objects.filter(
                user=self.request.user,
                is_active=True
            ).first()
            
            if user_business:
                serializer.save(business=user_business.business)
            else:
                serializer.save()
        else:
            serializer.save()