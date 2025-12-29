"""
ویوهای سیستم گزارش‌گیری
"""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count, Avg, F, Sum
from django.utils import timezone
from datetime import timedelta, datetime
from django.http import FileResponse, Http404
import os

from .models import (
    Report, ReportTemplate, ReportSchedule, 
    ReportAccess, ReportShare, ReportLog
)
from .serializers import (
    ReportSerializer, ReportCreateSerializer,
    ReportTemplateSerializer, ReportTemplateCreateSerializer,
    ReportScheduleSerializer, ReportScheduleCreateSerializer,
    ReportAccessSerializer, ReportShareSerializer, ReportLogSerializer,
    ReportStatsSerializer, ReportGenerationRequestSerializer,
    ReportFilterSerializer
)
from .permissions import IsOwnerOrStaff, CanManageReports
from .tasks import generate_report_task


class ReportViewSet(viewsets.ModelViewSet):
    """ویوست گزارش‌ها"""
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Report.objects.all()
        return Report.objects.filter(created_by=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ReportCreateSerializer
        return ReportSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=False, methods=['post'], url_path='generate')
    def generate_report(self, request):
        """تولید گزارش"""
        serializer = ReportGenerationRequestSerializer(data=request.data)
        if serializer.is_valid():
            # ایجاد گزارش
            report = Report.objects.create(
                name=serializer.validated_data['name'],
                description=serializer.validated_data.get('description', ''),
                type=serializer.validated_data['type'],
                format=serializer.validated_data['format'],
                parameters=serializer.validated_data['parameters'],
                filters=serializer.validated_data['filters'],
                created_by=request.user,
                status='pending'
            )
            
            # شروع تولید گزارش در پس‌زمینه
            generate_report_task.delay(report.id)
            
            return Response({
                'message': 'گزارش در حال تولید است',
                'report_id': report.id
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'], url_path='download')
    def download_report(self, request, pk=None):
        """دانلود گزارش"""
        report = self.get_object()
        
        if report.status != 'completed' or not report.file_path:
            return Response(
                {'error': 'گزارش آماده نیست'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not os.path.exists(report.file_path):
            return Response(
                {'error': 'فایل گزارش یافت نشد'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # ثبت لاگ دانلود
        ReportLog.objects.create(
            report=report,
            user=request.user,
            action='download',
            details={'ip_address': request.META.get('REMOTE_ADDR')},
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT', '')
        )
        
        # بازگرداندن فایل
        file_extension = report.format
        content_type = {
            'pdf': 'application/pdf',
            'excel': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'csv': 'text/csv',
            'json': 'application/json',
            'html': 'text/html'
        }.get(file_extension, 'application/octet-stream')
        
        response = FileResponse(
            open(report.file_path, 'rb'),
            content_type=content_type
        )
        response['Content-Disposition'] = f'attachment; filename="{report.name}.{file_extension}"'
        return response
    
    @action(detail=True, methods=['post'], url_path='share')
    def share_report(self, request, pk=None):
        """اشتراک‌گذاری گزارش"""
        report = self.get_object()
        shared_with_id = request.data.get('shared_with')
        message = request.data.get('message', '')
        can_download = request.data.get('can_download', True)
        expires_at = request.data.get('expires_at')
        
        if not shared_with_id:
            return Response(
                {'error': 'شناسه کاربر الزامی است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            shared_with = User.objects.get(id=shared_with_id)
            
            # ایجاد اشتراک
            share, created = ReportShare.objects.get_or_create(
                report=report,
                shared_with=shared_with,
                defaults={
                    'shared_by': request.user,
                    'message': message,
                    'can_download': can_download,
                    'expires_at': expires_at
                }
            )
            
            if not created:
                return Response(
                    {'error': 'گزارش قبلاً با این کاربر اشتراک‌گذاری شده است'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            return Response({
                'message': 'گزارش با موفقیت اشتراک‌گذاری شد',
                'share_id': share.id
            })
        except User.DoesNotExist:
            return Response(
                {'error': 'کاربر یافت نشد'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        """آمار گزارش‌ها"""
        queryset = self.get_queryset()
        
        # آمار کلی
        total = queryset.count()
        completed = queryset.filter(status='completed').count()
        failed = queryset.filter(status='failed').count()
        pending = queryset.filter(status='pending').count()
        processing = queryset.filter(status='processing').count()
        
        # آمار بر اساس نوع
        by_type = queryset.values('type').annotate(count=Count('id'))
        reports_by_type = {item['type']: item['count'] for item in by_type}
        
        # آمار بر اساس فرمت
        by_format = queryset.values('format').annotate(count=Count('id'))
        reports_by_format = {item['format']: item['count'] for item in by_format}
        
        # آمار بر اساس وضعیت
        by_status = queryset.values('status').annotate(count=Count('id'))
        reports_by_status = {item['status']: item['count'] for item in by_status}
        
        # حجم کل فایل‌ها
        total_file_size = queryset.filter(
            file_size__isnull=False
        ).aggregate(total=Sum('file_size'))['total'] or 0
        
        # میانگین زمان تولید
        completed_reports = queryset.filter(
            status='completed',
            completed_at__isnull=False
        )
        if completed_reports.exists():
            avg_time = completed_reports.aggregate(
                avg_time=Avg(F('completed_at') - F('created_at'))
            )['avg_time']
        else:
            avg_time = timedelta(0)
        
        # الگوهای پرکاربرد
        most_used_templates = ReportTemplate.objects.annotate(
            usage_count=Count('schedules')
        ).order_by('-usage_count')[:5].values('name', 'usage_count')
        
        # گزارش‌های اخیر
        recent = queryset.order_by('-created_at')[:10]
        recent_serializer = ReportSerializer(recent, many=True)
        
        # کاربران برتر
        top_users = queryset.values('created_by__username').annotate(
            count=Count('id')
        ).order_by('-count')[:5]
        
        stats_data = {
            'total_reports': total,
            'completed_reports': completed,
            'failed_reports': failed,
            'pending_reports': pending,
            'processing_reports': processing,
            'reports_by_type': reports_by_type,
            'reports_by_format': reports_by_format,
            'reports_by_status': reports_by_status,
            'total_file_size': total_file_size,
            'average_generation_time': avg_time,
            'most_used_templates': list(most_used_templates),
            'recent_reports': recent_serializer.data,
            'top_users': list(top_users),
        }
        
        serializer = ReportStatsSerializer(stats_data)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], url_path='regenerate')
    def regenerate_report(self, request, pk=None):
        """تولید مجدد گزارش"""
        report = self.get_object()
        
        # بازنشانی وضعیت
        report.status = 'pending'
        report.error_message = ''
        report.save()
        
        # شروع تولید مجدد
        generate_report_task.delay(report.id)
        
        return Response({'message': 'گزارش در حال تولید مجدد است'})
    
    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel_report(self, request, pk=None):
        """لغو تولید گزارش"""
        report = self.get_object()
        
        if report.status not in ['pending', 'processing']:
            return Response(
                {'error': 'فقط گزارش‌های در انتظار یا در حال پردازش قابل لغو هستند'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        report.status = 'cancelled'
        report.save()
        
        return Response({'message': 'گزارش لغو شد'})


class ReportTemplateViewSet(viewsets.ModelViewSet):
    """ویوست الگوهای گزارش"""
    serializer_class = ReportTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return ReportTemplate.objects.all()
        return ReportTemplate.objects.filter(
            Q(is_public=True) | Q(created_by=user)
        )
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ReportTemplateCreateSerializer
        return ReportTemplateSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'], url_path='use')
    def use_template(self, request, pk=None):
        """استفاده از الگو"""
        template = self.get_object()
        
        # ایجاد گزارش بر اساس الگو
        report = Report.objects.create(
            name=f"{template.name} - {timezone.now().strftime('%Y-%m-%d %H:%M')}",
            description=template.description,
            type=template.type,
            format=template.format,
            parameters=template.default_parameters,
            filters=template.default_filters,
            created_by=request.user,
            status='pending'
        )
        
        # شروع تولید گزارش
        generate_report_task.delay(report.id)
        
        return Response({
            'message': 'گزارش بر اساس الگو ایجاد شد',
            'report_id': report.id
        })


class ReportScheduleViewSet(viewsets.ModelViewSet):
    """ویوست زمان‌بندی گزارش‌ها"""
    serializer_class = ReportScheduleSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageReports]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return ReportSchedule.objects.all()
        return ReportSchedule.objects.filter(created_by=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ReportScheduleCreateSerializer
        return ReportScheduleSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'], url_path='activate')
    def activate_schedule(self, request, pk=None):
        """فعال کردن زمان‌بندی"""
        schedule = self.get_object()
        schedule.is_active = True
        schedule.save()
        
        return Response({'message': 'زمان‌بندی فعال شد'})
    
    @action(detail=True, methods=['post'], url_path='deactivate')
    def deactivate_schedule(self, request, pk=None):
        """غیرفعال کردن زمان‌بندی"""
        schedule = self.get_object()
        schedule.is_active = False
        schedule.save()
        
        return Response({'message': 'زمان‌بندی غیرفعال شد'})
    
    @action(detail=True, methods=['post'], url_path='run-now')
    def run_now(self, request, pk=None):
        """اجرای فوری زمان‌بندی"""
        schedule = self.get_object()
        
        # ایجاد گزارش
        report = Report.objects.create(
            name=f"{schedule.template.name} - {timezone.now().strftime('%Y-%m-%d %H:%M')}",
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
        
        # بروزرسانی زمان آخرین اجرا
        schedule.last_run = timezone.now()
        schedule.save()
        
        return Response({
            'message': 'گزارش زمان‌بندی شده اجرا شد',
            'report_id': report.id
        })


class ReportAccessViewSet(viewsets.ModelViewSet):
    """ویوست دسترسی‌های گزارش"""
    serializer_class = ReportAccessSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageReports]
    
    def get_queryset(self):
        return ReportAccess.objects.all()


class ReportShareViewSet(viewsets.ModelViewSet):
    """ویوست اشتراک‌های گزارش"""
    serializer_class = ReportShareSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return ReportShare.objects.filter(
            Q(shared_by=user) | Q(shared_with=user)
        )


class ReportLogViewSet(viewsets.ReadOnlyModelViewSet):
    """ویوست لاگ‌های گزارش"""
    serializer_class = ReportLogSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageReports]
    
    def get_queryset(self):
        return ReportLog.objects.all()
