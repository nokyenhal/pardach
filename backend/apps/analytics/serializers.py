"""
سریالایزرهای سیستم تحلیل‌ها
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Metric, MetricValue, Dashboard, Widget, Alert, 
    AlertTrigger, AnalyticsEvent, AnalyticsSession
)

User = get_user_model()


class MetricSerializer(serializers.ModelSerializer):
    """سریالایزر متریک"""
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    values_count = serializers.SerializerMethodField()
    last_value = serializers.SerializerMethodField()
    
    class Meta:
        model = Metric
        fields = [
            'id', 'name', 'description', 'type', 'unit', 'category',
            'is_active', 'created_at', 'updated_at',
            'type_display', 'values_count', 'last_value'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_values_count(self, obj):
        return obj.values.count()
    
    def get_last_value(self, obj):
        last_value = obj.values.first()
        if last_value:
            return {
                'value': last_value.value,
                'timestamp': last_value.timestamp,
                'labels': last_value.labels
            }
        return None


class MetricValueSerializer(serializers.ModelSerializer):
    """سریالایزر مقدار متریک"""
    metric_name = serializers.CharField(source='metric.name', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = MetricValue
        fields = [
            'id', 'metric', 'value', 'labels', 'timestamp', 'user',
            'metric_name', 'user_name', 'user_username'
        ]
        read_only_fields = ['id', 'timestamp']


class MetricValueCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد مقدار متریک"""
    
    class Meta:
        model = MetricValue
        fields = ['metric', 'value', 'labels', 'user']
    
    def validate_value(self, value):
        if value < 0:
            raise serializers.ValidationError("مقدار نمی‌تواند منفی باشد")
        return value


class DashboardSerializer(serializers.ModelSerializer):
    """سریالایزر داشبورد"""
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    widgets_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Dashboard
        fields = [
            'id', 'name', 'description', 'layout', 'is_public', 'is_default',
            'created_by', 'created_at', 'updated_at',
            'created_by_name', 'created_by_username', 'widgets_count'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']
    
    def get_widgets_count(self, obj):
        return obj.widgets.count()


class DashboardCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد داشبورد"""
    
    class Meta:
        model = Dashboard
        fields = ['name', 'description', 'layout', 'is_public', 'is_default']
    
    def validate_name(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("نام داشبورد باید حداقل 3 کاراکتر باشد")
        return value.strip()


class WidgetSerializer(serializers.ModelSerializer):
    """سریالایزر ویجت"""
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    chart_type_display = serializers.CharField(source='get_chart_type_display', read_only=True)
    dashboard_name = serializers.CharField(source='dashboard.name', read_only=True)
    metrics_data = serializers.SerializerMethodField()
    
    class Meta:
        model = Widget
        fields = [
            'id', 'dashboard', 'name', 'type', 'chart_type', 'metrics',
            'config', 'position', 'size', 'is_active', 'created_at', 'updated_at',
            'type_display', 'chart_type_display', 'dashboard_name', 'metrics_data'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_metrics_data(self, obj):
        return MetricSerializer(obj.metrics.all(), many=True).data


class WidgetCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد ویجت"""
    
    class Meta:
        model = Widget
        fields = [
            'dashboard', 'name', 'type', 'chart_type', 'metrics',
            'config', 'position', 'size', 'is_active'
        ]
    
    def validate_name(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("نام ویجت باید حداقل 3 کاراکتر باشد")
        return value.strip()


class AlertSerializer(serializers.ModelSerializer):
    """سریالایزر هشدار"""
    condition_display = serializers.CharField(source='get_condition_display', read_only=True)
    severity_display = serializers.CharField(source='get_severity_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    metric_name = serializers.CharField(source='metric.name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    triggers_count = serializers.SerializerMethodField()
    last_trigger = serializers.SerializerMethodField()
    
    class Meta:
        model = Alert
        fields = [
            'id', 'name', 'description', 'metric', 'condition', 'threshold',
            'severity', 'status', 'is_active', 'created_by', 'created_at', 'updated_at',
            'condition_display', 'severity_display', 'status_display',
            'metric_name', 'created_by_name', 'created_by_username',
            'triggers_count', 'last_trigger'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']
    
    def get_triggers_count(self, obj):
        return obj.triggers.count()
    
    def get_last_trigger(self, obj):
        last_trigger = obj.triggers.first()
        if last_trigger:
            return {
                'value': last_trigger.value,
                'threshold': last_trigger.threshold,
                'triggered_at': last_trigger.triggered_at,
                'is_resolved': last_trigger.is_resolved
            }
        return None


class AlertCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد هشدار"""
    
    class Meta:
        model = Alert
        fields = [
            'name', 'description', 'metric', 'condition', 'threshold',
            'severity', 'status', 'is_active'
        ]
    
    def validate_name(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("نام هشدار باید حداقل 3 کاراکتر باشد")
        return value.strip()
    
    def validate_threshold(self, value):
        if value < 0:
            raise serializers.ValidationError("آستانه نمی‌تواند منفی باشد")
        return value


class AlertTriggerSerializer(serializers.ModelSerializer):
    """سریالایزر فعال‌سازی هشدار"""
    alert_name = serializers.CharField(source='alert.name', read_only=True)
    duration = serializers.SerializerMethodField()
    
    class Meta:
        model = AlertTrigger
        fields = [
            'id', 'alert', 'value', 'threshold', 'triggered_at',
            'resolved_at', 'is_resolved', 'alert_name', 'duration'
        ]
        read_only_fields = ['id', 'triggered_at']
    
    def get_duration(self, obj):
        if obj.resolved_at and obj.triggered_at:
            duration = obj.resolved_at - obj.triggered_at
            total_seconds = int(duration.total_seconds())
            
            if total_seconds < 60:
                return f"{total_seconds} ثانیه"
            elif total_seconds < 3600:
                minutes = total_seconds // 60
                seconds = total_seconds % 60
                return f"{minutes} دقیقه و {seconds} ثانیه"
            else:
                hours = total_seconds // 3600
                minutes = (total_seconds % 3600) // 60
                return f"{hours} ساعت و {minutes} دقیقه"
        return None


class AnalyticsEventSerializer(serializers.ModelSerializer):
    """سریالایزر رویداد تحلیل"""
    event_type_display = serializers.CharField(source='get_event_type_display', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = AnalyticsEvent
        fields = [
            'id', 'event_type', 'event_name', 'properties', 'user',
            'session_id', 'ip_address', 'user_agent', 'timestamp',
            'event_type_display', 'user_name', 'user_username'
        ]
        read_only_fields = ['id', 'timestamp']


class AnalyticsEventCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد رویداد تحلیل"""
    
    class Meta:
        model = AnalyticsEvent
        fields = [
            'event_type', 'event_name', 'properties', 'user',
            'session_id', 'ip_address', 'user_agent'
        ]


class AnalyticsSessionSerializer(serializers.ModelSerializer):
    """سریالایزر جلسه تحلیل"""
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    duration_display = serializers.SerializerMethodField()
    
    class Meta:
        model = AnalyticsSession
        fields = [
            'id', 'session_id', 'user', 'ip_address', 'user_agent',
            'referrer', 'started_at', 'ended_at', 'duration',
            'page_views', 'events_count', 'user_name', 'user_username',
            'duration_display'
        ]
        read_only_fields = ['id', 'started_at', 'duration']
    
    def get_duration_display(self, obj):
        if obj.duration:
            total_seconds = int(obj.duration.total_seconds())
            
            if total_seconds < 60:
                return f"{total_seconds} ثانیه"
            elif total_seconds < 3600:
                minutes = total_seconds // 60
                seconds = total_seconds % 60
                return f"{minutes} دقیقه و {seconds} ثانیه"
            else:
                hours = total_seconds // 3600
                minutes = (total_seconds % 3600) // 60
                return f"{hours} ساعت و {minutes} دقیقه"
        return None


class AnalyticsStatsSerializer(serializers.Serializer):
    """سریالایزر آمار تحلیل‌ها"""
    total_events = serializers.IntegerField()
    total_sessions = serializers.IntegerField()
    active_users = serializers.IntegerField()
    events_by_type = serializers.DictField()
    events_by_hour = serializers.DictField()
    events_by_day = serializers.DictField()
    top_pages = serializers.ListField()
    top_users = serializers.ListField()
    recent_events = AnalyticsEventSerializer(many=True)
    active_alerts = AlertSerializer(many=True)


class MetricStatsSerializer(serializers.Serializer):
    """سریالایزر آمار متریک‌ها"""
    metric_name = serializers.CharField()
    current_value = serializers.FloatField()
    min_value = serializers.FloatField()
    max_value = serializers.FloatField()
    avg_value = serializers.FloatField()
    total_values = serializers.IntegerField()
    trend = serializers.CharField()
    last_updated = serializers.DateTimeField()


class DashboardDataSerializer(serializers.Serializer):
    """سریالایزر داده‌های داشبورد"""
    widgets = serializers.ListField()
    metrics = serializers.DictField()
    alerts = serializers.ListField()
    last_updated = serializers.DateTimeField()
