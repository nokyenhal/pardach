"""
سرویس تحلیل‌ها
"""
from django.utils import timezone
from datetime import timedelta, datetime
from typing import Dict, List, Any, Optional
import json

from .models import (
    Metric, MetricValue, Dashboard, Widget, Alert, 
    AlertTrigger, AnalyticsEvent, AnalyticsSession
)


class AnalyticsService:
    """سرویس تحلیل‌ها"""
    
    @staticmethod
    def track_event(
        event_type: str,
        event_name: str,
        user=None,
        session_id: str = None,
        properties: Dict[str, Any] = None,
        ip_address: str = None,
        user_agent: str = None
    ) -> AnalyticsEvent:
        """
        ردیابی رویداد
        """
        event = AnalyticsEvent.objects.create(
            event_type=event_type,
            event_name=event_name,
            user=user,
            session_id=session_id,
            properties=properties or {},
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        # بروزرسانی جلسه
        if session_id:
            AnalyticsService._update_session(session_id, user, ip_address, user_agent)
        
        return event
    
    @staticmethod
    def _update_session(session_id: str, user=None, ip_address: str = None, user_agent: str = None):
        """بروزرسانی جلسه"""
        session, created = AnalyticsSession.objects.get_or_create(
            session_id=session_id,
            defaults={
                'user': user,
                'ip_address': ip_address,
                'user_agent': user_agent
            }
        )
        
        if not created:
            session.events_count += 1
            session.save()
    
    @staticmethod
    def record_metric(
        metric_name: str,
        value: float,
        user=None,
        labels: Dict[str, str] = None
    ) -> MetricValue:
        """
        ثبت مقدار متریک
        """
        try:
            metric = Metric.objects.get(name=metric_name)
        except Metric.DoesNotExist:
            # ایجاد متریک جدید
            metric = Metric.objects.create(
                name=metric_name,
                type='gauge',
                category='custom',
                description=f'متریک سفارشی: {metric_name}'
            )
        
        metric_value = MetricValue.objects.create(
            metric=metric,
            value=value,
            labels=labels or {},
            user=user
        )
        
        # بررسی هشدارها
        AnalyticsService._check_alerts(metric, value)
        
        return metric_value
    
    @staticmethod
    def _check_alerts(metric: Metric, value: float):
        """بررسی هشدارها"""
        alerts = Alert.objects.filter(
            metric=metric,
            is_active=True,
            status='active'
        )
        
        for alert in alerts:
            condition_met = False
            
            if alert.condition == 'gt' and value > alert.threshold:
                condition_met = True
            elif alert.condition == 'gte' and value >= alert.threshold:
                condition_met = True
            elif alert.condition == 'lt' and value < alert.threshold:
                condition_met = True
            elif alert.condition == 'lte' and value <= alert.threshold:
                condition_met = True
            elif alert.condition == 'eq' and value == alert.threshold:
                condition_met = True
            elif alert.condition == 'ne' and value != alert.threshold:
                condition_met = True
            
            if condition_met:
                # ایجاد فعال‌سازی هشدار
                AlertTrigger.objects.create(
                    alert=alert,
                    value=value,
                    threshold=alert.threshold
                )
                
                # تغییر وضعیت هشدار
                alert.status = 'triggered'
                alert.save()
    
    @staticmethod
    def get_metric_stats(metric_name: str, hours: int = 24) -> Dict[str, Any]:
        """
        دریافت آمار متریک
        """
        try:
            metric = Metric.objects.get(name=metric_name)
        except Metric.DoesNotExist:
            return {}
        
        since = timezone.now() - timedelta(hours=hours)
        values = metric.values.filter(timestamp__gte=since)
        
        if not values.exists():
            return {}
        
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
        
        return {
            'metric_name': metric_name,
            'current_value': stats['current'],
            'min_value': stats['min_value'],
            'max_value': stats['max_value'],
            'avg_value': round(stats['avg_value'], 2),
            'total_values': stats['total'],
            'trend': trend,
            'last_updated': recent_values.first().timestamp
        }
    
    @staticmethod
    def get_dashboard_data(dashboard_id: int) -> Dict[str, Any]:
        """
        دریافت داده‌های داشبورد
        """
        try:
            dashboard = Dashboard.objects.get(id=dashboard_id)
        except Dashboard.DoesNotExist:
            return {}
        
        # دریافت ویجت‌ها
        widgets = dashboard.widgets.filter(is_active=True)
        widgets_data = []
        
        for widget in widgets:
            widget_data = {
                'id': widget.id,
                'name': widget.name,
                'type': widget.type,
                'chart_type': widget.chart_type,
                'config': widget.config,
                'position': widget.position,
                'size': widget.size,
                'metrics': []
            }
            
            # دریافت داده‌های متریک‌ها
            for metric in widget.metrics.all():
                metric_data = AnalyticsService.get_metric_stats(metric.name, 24)
                widget_data['metrics'].append(metric_data)
            
            widgets_data.append(widget_data)
        
        # دریافت هشدارهای فعال
        active_alerts = Alert.objects.filter(
            is_active=True,
            status__in=['active', 'triggered']
        )
        alerts_data = []
        
        for alert in active_alerts:
            alerts_data.append({
                'id': alert.id,
                'name': alert.name,
                'metric': alert.metric.name,
                'severity': alert.severity,
                'status': alert.status,
                'threshold': alert.threshold,
                'condition': alert.condition
            })
        
        return {
            'widgets': widgets_data,
            'alerts': alerts_data,
            'last_updated': timezone.now()
        }
    
    @staticmethod
    def get_analytics_overview(hours: int = 24) -> Dict[str, Any]:
        """
        دریافت نمای کلی تحلیل‌ها
        """
        since = timezone.now() - timedelta(hours=hours)
        
        # آمار کلی
        total_events = AnalyticsEvent.objects.count()
        total_sessions = AnalyticsSession.objects.count()
        active_users = AnalyticsSession.objects.filter(
            started_at__gte=since
        ).values('user').distinct().count()
        
        # رویدادها بر اساس نوع
        events_by_type = AnalyticsEvent.objects.values('event_type').annotate(
            count=Count('id')
        )
        events_by_type_dict = {item['event_type']: item['count'] for item in events_by_type}
        
        # رویدادها بر اساس ساعت
        events_by_hour = AnalyticsEvent.objects.filter(
            timestamp__gte=since
        ).extra(
            select={'hour': "EXTRACT(hour FROM timestamp)"}
        ).values('hour').annotate(
            count=Count('id')
        ).order_by('hour')
        
        events_by_hour_dict = {}
        for item in events_by_hour:
            hour = int(item['hour'])
            events_by_hour_dict[f"{hour:02d}:00"] = item['count']
        
        # صفحات پرطرفدار
        top_pages = AnalyticsEvent.objects.filter(
            event_type='page_view',
            timestamp__gte=since
        ).values('properties__page').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        
        # کاربران برتر
        top_users = AnalyticsEvent.objects.filter(
            timestamp__gte=since
        ).values('user__username').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        
        return {
            'total_events': total_events,
            'total_sessions': total_sessions,
            'active_users': active_users,
            'events_by_type': events_by_type_dict,
            'events_by_hour': events_by_hour_dict,
            'top_pages': list(top_pages),
            'top_users': list(top_users)
        }
    
    @staticmethod
    def cleanup_old_data(days: int = 30):
        """
        پاک‌سازی داده‌های قدیمی
        """
        cutoff_date = timezone.now() - timedelta(days=days)
        
        # حذف رویدادهای قدیمی
        deleted_events = AnalyticsEvent.objects.filter(
            timestamp__lt=cutoff_date
        ).delete()[0]
        
        # حذف جلسات قدیمی
        deleted_sessions = AnalyticsSession.objects.filter(
            started_at__lt=cutoff_date
        ).delete()[0]
        
        # حذف مقادیر متریک قدیمی
        deleted_values = MetricValue.objects.filter(
            timestamp__lt=cutoff_date
        ).delete()[0]
        
        return {
            'deleted_events': deleted_events,
            'deleted_sessions': deleted_sessions,
            'deleted_values': deleted_values
        }
    
    @staticmethod
    def generate_insights(metric_name: str, days: int = 7) -> List[Dict[str, Any]]:
        """
        تولید بینش‌ها از داده‌ها
        """
        try:
            metric = Metric.objects.get(name=metric_name)
        except Metric.DoesNotExist:
            return []
        
        since = timezone.now() - timedelta(days=days)
        values = metric.values.filter(timestamp__gte=since).order_by('timestamp')
        
        if not values.exists():
            return []
        
        insights = []
        
        # محاسبه میانگین روزانه
        daily_avg = values.extra(
            select={'day': "DATE(timestamp)"}
        ).values('day').annotate(
            avg_value=Avg('value')
        ).order_by('day')
        
        if len(daily_avg) >= 2:
            first_day = daily_avg[0]['avg_value']
            last_day = daily_avg[-1]['avg_value']
            
            if last_day > first_day * 1.1:  # 10% افزایش
                insights.append({
                    'type': 'trend',
                    'message': f'متریک {metric_name} در {days} روز گذشته 10% افزایش داشته است',
                    'severity': 'info'
                })
            elif last_day < first_day * 0.9:  # 10% کاهش
                insights.append({
                    'type': 'trend',
                    'message': f'متریک {metric_name} در {days} روز گذشته 10% کاهش داشته است',
                    'severity': 'warning'
                })
        
        # محاسبه انحراف معیار
        values_list = list(values.values_list('value', flat=True))
        if len(values_list) > 1:
            mean = sum(values_list) / len(values_list)
            variance = sum((x - mean) ** 2 for x in values_list) / len(values_list)
            std_dev = variance ** 0.5
            
            if std_dev > mean * 0.5:  # انحراف زیاد
                insights.append({
                    'type': 'variability',
                    'message': f'متریک {metric_name} نوسان زیادی دارد',
                    'severity': 'warning'
                })
        
        return insights
