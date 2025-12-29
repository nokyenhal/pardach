"""
ویوهای سیستم تحلیل‌ها
"""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count, Avg, Min, Max, Sum
from django.utils import timezone
from datetime import timedelta, datetime
from django.db.models.functions import TruncHour, TruncDay

from .models import (
    Metric, MetricValue, Dashboard, Widget, Alert, 
    AlertTrigger, AnalyticsEvent, AnalyticsSession
)
from .serializers import (
    MetricSerializer, MetricValueSerializer, MetricValueCreateSerializer,
    DashboardSerializer, DashboardCreateSerializer,
    WidgetSerializer, WidgetCreateSerializer,
    AlertSerializer, AlertCreateSerializer, AlertTriggerSerializer,
    AnalyticsEventSerializer, AnalyticsEventCreateSerializer,
    AnalyticsSessionSerializer, AnalyticsStatsSerializer,
    MetricStatsSerializer, DashboardDataSerializer
)
from .permissions import IsOwnerOrStaff, CanManageAnalytics
from .analytics_service import AnalyticsService


class MetricViewSet(viewsets.ModelViewSet):
    """ویوست متریک‌ها"""
    queryset = Metric.objects.all()
    serializer_class = MetricSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageAnalytics]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MetricValueCreateSerializer
        return MetricSerializer
    
    @action(detail=True, methods=['post'], url_path='record-value')
    def record_value(self, request, pk=None):
        """ثبت مقدار متریک"""
        metric = self.get_object()
        serializer = MetricValueCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(metric=metric, user=request.user)
            return Response({
                'message': 'مقدار متریک ثبت شد',
                'value': serializer.data
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'], url_path='values')
    def get_values(self, request, pk=None):
        """دریافت مقادیر متریک"""
        metric = self.get_object()
        hours = int(request.query_params.get('hours', 24))
        
        since = timezone.now() - timedelta(hours=hours)
        values = metric.values.filter(timestamp__gte=since).order_by('timestamp')
        
        serializer = MetricValueSerializer(values, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'], url_path='stats')
    def get_stats(self, request, pk=None):
        """دریافت آمار متریک"""
        metric = self.get_object()
        hours = int(request.query_params.get('hours', 24))
        
        since = timezone.now() - timedelta(hours=hours)
        values = metric.values.filter(timestamp__gte=since)
        
        if not values.exists():
            return Response({
                'message': 'داده‌ای برای این متریک یافت نشد'
            })
        
        stats = values.aggregate(
            current=Max('value'),
            min_value=Min('value'),
            max_value=Max('value'),
            avg_value=Avg('value'),
            total=Count('id')
        )
        
        # محاسبه روند
        recent_values = values.order_by('-timestamp')[:10]
        if len(recent_values) >= 2:
            current_avg = recent_values[:5].aggregate(avg=Avg('value'))['avg']
            previous_avg = recent_values[5:10].aggregate(avg=Avg('value'))['avg']
            
            if current_avg > previous_avg:
                trend = 'increasing'
            elif current_avg < previous_avg:
                trend = 'decreasing'
            else:
                trend = 'stable'
        else:
            trend = 'unknown'
        
        stats_data = {
            'metric_name': metric.name,
            'current_value': stats['current'],
            'min_value': stats['min_value'],
            'max_value': stats['max_value'],
            'avg_value': round(stats['avg_value'], 2),
            'total_values': stats['total'],
            'trend': trend,
            'last_updated': recent_values.first().timestamp
        }
        
        serializer = MetricStatsSerializer(stats_data)
        return Response(serializer.data)


class MetricValueViewSet(viewsets.ModelViewSet):
    """ویوست مقادیر متریک"""
    serializer_class = MetricValueSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return MetricValue.objects.all()
        return MetricValue.objects.filter(user=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MetricValueCreateSerializer
        return MetricValueSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DashboardViewSet(viewsets.ModelViewSet):
    """ویوست داشبوردها"""
    serializer_class = DashboardSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Dashboard.objects.all()
        return Dashboard.objects.filter(
            Q(created_by=user) | Q(is_public=True)
        )
    
    def get_serializer_class(self):
        if self.action == 'create':
            return DashboardCreateSerializer
        return DashboardSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['get'], url_path='data')
    def get_dashboard_data(self, request, pk=None):
        """دریافت داده‌های داشبورد"""
        dashboard = self.get_object()
        
        # دریافت ویجت‌ها
        widgets = dashboard.widgets.filter(is_active=True)
        widgets_data = WidgetSerializer(widgets, many=True).data
        
        # دریافت متریک‌ها
        metrics = {}
        for widget in widgets:
            for metric in widget.metrics.all():
                if metric.name not in metrics:
                    values = metric.values.filter(
                        timestamp__gte=timezone.now() - timedelta(hours=24)
                    ).order_by('-timestamp')
                    
                    metrics[metric.name] = {
                        'current': values.first().value if values.exists() else 0,
                        'values': list(values.values('value', 'timestamp')[:100])
                    }
        
        # دریافت هشدارهای فعال
        active_alerts = Alert.objects.filter(
            is_active=True,
            status='active'
        )
        alerts_data = AlertSerializer(active_alerts, many=True).data
        
        data = {
            'widgets': widgets_data,
            'metrics': metrics,
            'alerts': alerts_data,
            'last_updated': timezone.now()
        }
        
        serializer = DashboardDataSerializer(data)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], url_path='duplicate')
    def duplicate_dashboard(self, request, pk=None):
        """کپی کردن داشبورد"""
        dashboard = self.get_object()
        
        # ایجاد کپی
        new_dashboard = Dashboard.objects.create(
            name=f"{dashboard.name} - کپی",
            description=dashboard.description,
            layout=dashboard.layout,
            is_public=False,
            created_by=request.user
        )
        
        # کپی کردن ویجت‌ها
        for widget in dashboard.widgets.all():
            Widget.objects.create(
                dashboard=new_dashboard,
                name=widget.name,
                type=widget.type,
                chart_type=widget.chart_type,
                config=widget.config,
                position=widget.position,
                size=widget.size,
                is_active=widget.is_active
            )
        
        return Response({
            'message': 'داشبورد با موفقیت کپی شد',
            'dashboard_id': new_dashboard.id
        })


class WidgetViewSet(viewsets.ModelViewSet):
    """ویوست ویجت‌ها"""
    serializer_class = WidgetSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Widget.objects.all()
        return Widget.objects.filter(
            dashboard__created_by=user
        )
    
    def get_serializer_class(self):
        if self.action == 'create':
            return WidgetCreateSerializer
        return WidgetSerializer
    
    @action(detail=True, methods=['get'], url_path='data')
    def get_widget_data(self, request, pk=None):
        """دریافت داده‌های ویجت"""
        widget = self.get_object()
        
        # دریافت داده‌های متریک‌ها
        data = {}
        for metric in widget.metrics.all():
            values = metric.values.filter(
                timestamp__gte=timezone.now() - timedelta(hours=24)
            ).order_by('timestamp')
            
            data[metric.name] = {
                'values': list(values.values('value', 'timestamp')),
                'current': values.last().value if values.exists() else 0
            }
        
        return Response(data)


class AlertViewSet(viewsets.ModelViewSet):
    """ویوست هشدارها"""
    serializer_class = AlertSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageAnalytics]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Alert.objects.all()
        return Alert.objects.filter(created_by=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return AlertCreateSerializer
        return AlertSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'], url_path='test')
    def test_alert(self, request, pk=None):
        """تست هشدار"""
        alert = self.get_object()
        
        # دریافت آخرین مقدار متریک
        last_value = alert.metric.values.first()
        if not last_value:
            return Response({
                'error': 'هیچ مقداری برای این متریک یافت نشد'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # بررسی شرط
        condition_met = False
        value = last_value.value
        threshold = alert.threshold
        
        if alert.condition == 'gt' and value > threshold:
            condition_met = True
        elif alert.condition == 'gte' and value >= threshold:
            condition_met = True
        elif alert.condition == 'lt' and value < threshold:
            condition_met = True
        elif alert.condition == 'lte' and value <= threshold:
            condition_met = True
        elif alert.condition == 'eq' and value == threshold:
            condition_met = True
        elif alert.condition == 'ne' and value != threshold:
            condition_met = True
        
        return Response({
            'condition_met': condition_met,
            'current_value': value,
            'threshold': threshold,
            'condition': alert.condition
        })
    
    @action(detail=True, methods=['post'], url_path='resolve')
    def resolve_alert(self, request, pk=None):
        """حل کردن هشدار"""
        alert = self.get_object()
        alert.status = 'resolved'
        alert.save()
        
        # حل کردن فعال‌سازی‌های باز
        alert.triggers.filter(is_resolved=False).update(
            is_resolved=True,
            resolved_at=timezone.now()
        )
        
        return Response({'message': 'هشدار حل شد'})


class AlertTriggerViewSet(viewsets.ReadOnlyModelViewSet):
    """ویوست فعال‌سازی‌های هشدار"""
    serializer_class = AlertTriggerSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageAnalytics]
    
    def get_queryset(self):
        return AlertTrigger.objects.all()


class AnalyticsEventViewSet(viewsets.ModelViewSet):
    """ویوست رویدادهای تحلیل"""
    serializer_class = AnalyticsEventSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return AnalyticsEvent.objects.all()
        return AnalyticsEvent.objects.filter(user=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return AnalyticsEventCreateSerializer
        return AnalyticsEventSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['post'], url_path='track')
    def track_event(self, request):
        """ردیابی رویداد"""
        serializer = AnalyticsEventCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            # اضافه کردن اطلاعات اضافی
            event_data = serializer.validated_data.copy()
            event_data['ip_address'] = request.META.get('REMOTE_ADDR')
            event_data['user_agent'] = request.META.get('HTTP_USER_AGENT', '')
            
            # ایجاد رویداد
            event = AnalyticsEvent.objects.create(**event_data)
            
            # بروزرسانی جلسه
            if event.session_id:
                session, created = AnalyticsSession.objects.get_or_create(
                    session_id=event.session_id,
                    defaults={
                        'user': event.user,
                        'ip_address': event.ip_address,
                        'user_agent': event.user_agent
                    }
                )
                
                if not created:
                    session.events_count += 1
                    session.save()
            
            return Response({
                'message': 'رویداد با موفقیت ثبت شد',
                'event_id': event.id
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AnalyticsSessionViewSet(viewsets.ReadOnlyModelViewSet):
    """ویوست جلسات تحلیل"""
    serializer_class = AnalyticsSessionSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageAnalytics]
    
    def get_queryset(self):
        return AnalyticsSession.objects.all()


class AnalyticsStatsViewSet(viewsets.ReadOnlyModelViewSet):
    """ویوست آمار تحلیل‌ها"""
    permission_classes = [permissions.IsAuthenticated, CanManageAnalytics]
    
    @action(detail=False, methods=['get'], url_path='overview')
    def overview(self, request):
        """نمای کلی آمار"""
        # آمار کلی
        total_events = AnalyticsEvent.objects.count()
        total_sessions = AnalyticsSession.objects.count()
        active_users = AnalyticsSession.objects.filter(
            started_at__gte=timezone.now() - timedelta(days=1)
        ).values('user').distinct().count()
        
        # رویدادها بر اساس نوع
        events_by_type = AnalyticsEvent.objects.values('event_type').annotate(
            count=Count('id')
        )
        events_by_type_dict = {item['event_type']: item['count'] for item in events_by_type}
        
        # رویدادها بر اساس ساعت
        events_by_hour = AnalyticsEvent.objects.annotate(
            hour=TruncHour('timestamp')
        ).values('hour').annotate(
            count=Count('id')
        ).order_by('hour')
        events_by_hour_dict = {item['hour'].strftime('%H:00'): item['count'] for item in events_by_hour}
        
        # رویدادها بر اساس روز
        events_by_day = AnalyticsEvent.objects.annotate(
            day=TruncDay('timestamp')
        ).values('day').annotate(
            count=Count('id')
        ).order_by('day')
        events_by_day_dict = {item['day'].strftime('%Y-%m-%d'): item['count'] for item in events_by_day}
        
        # صفحات پرطرفدار
        top_pages = AnalyticsEvent.objects.filter(
            event_type='page_view'
        ).values('properties__page').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        
        # کاربران برتر
        top_users = AnalyticsEvent.objects.values('user__username').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        
        # رویدادهای اخیر
        recent_events = AnalyticsEvent.objects.order_by('-timestamp')[:20]
        recent_events_data = AnalyticsEventSerializer(recent_events, many=True).data
        
        # هشدارهای فعال
        active_alerts = Alert.objects.filter(is_active=True, status='active')
        active_alerts_data = AlertSerializer(active_alerts, many=True).data
        
        stats_data = {
            'total_events': total_events,
            'total_sessions': total_sessions,
            'active_users': active_users,
            'events_by_type': events_by_type_dict,
            'events_by_hour': events_by_hour_dict,
            'events_by_day': events_by_day_dict,
            'top_pages': list(top_pages),
            'top_users': list(top_users),
            'recent_events': recent_events_data,
            'active_alerts': active_alerts_data
        }
        
        serializer = AnalyticsStatsSerializer(stats_data)
        return Response(serializer.data)
