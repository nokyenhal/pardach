"""
سریالایزرهای سیستم گزارش‌گیری
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Report, ReportTemplate, ReportSchedule, 
    ReportAccess, ReportShare, ReportLog,
    ReportType, ReportFormat, ReportStatus
)

User = get_user_model()


class ReportSerializer(serializers.ModelSerializer):
    """سریالایزر گزارش"""
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    format_display = serializers.CharField(source='get_format_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    file_size_display = serializers.SerializerMethodField()
    duration = serializers.SerializerMethodField()
    
    class Meta:
        model = Report
        fields = [
            'id', 'name', 'description', 'type', 'format', 'status',
            'created_by', 'parameters', 'filters', 'data',
            'file_path', 'file_size', 'error_message',
            'created_at', 'updated_at', 'completed_at',
            'created_by_name', 'created_by_username',
            'type_display', 'format_display', 'status_display',
            'file_size_display', 'duration'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'completed_at']
    
    def get_file_size_display(self, obj):
        """نمایش حجم فایل به صورت خوانا"""
        if not obj.file_size:
            return None
        
        size = obj.file_size
        for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
            if size < 1024.0:
                return f"{size:.1f} {unit}"
            size /= 1024.0
        return f"{size:.1f} PB"
    
    def get_duration(self, obj):
        """مدت زمان تولید گزارش"""
        if obj.completed_at and obj.created_at:
            duration = obj.completed_at - obj.created_at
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


class ReportCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد گزارش"""
    
    class Meta:
        model = Report
        fields = [
            'name', 'description', 'type', 'format',
            'parameters', 'filters'
        ]
    
    def validate_name(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("نام گزارش باید حداقل 3 کاراکتر باشد")
        return value.strip()


class ReportTemplateSerializer(serializers.ModelSerializer):
    """سریالایزر الگوی گزارش"""
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    format_display = serializers.CharField(source='get_format_display', read_only=True)
    
    class Meta:
        model = ReportTemplate
        fields = [
            'id', 'name', 'description', 'type', 'format',
            'template_config', 'default_parameters', 'default_filters',
            'is_active', 'is_public', 'created_by', 'created_at', 'updated_at',
            'created_by_name', 'created_by_username',
            'type_display', 'format_display'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']


class ReportTemplateCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد الگوی گزارش"""
    
    class Meta:
        model = ReportTemplate
        fields = [
            'name', 'description', 'type', 'format',
            'template_config', 'default_parameters', 'default_filters',
            'is_active', 'is_public'
        ]
    
    def validate_name(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("نام الگو باید حداقل 3 کاراکتر باشد")
        return value.strip()


class ReportScheduleSerializer(serializers.ModelSerializer):
    """سریالایزر زمان‌بندی گزارش"""
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    template_name = serializers.CharField(source='template.name', read_only=True)
    frequency_display = serializers.CharField(source='get_frequency_display', read_only=True)
    
    class Meta:
        model = ReportSchedule
        fields = [
            'id', 'name', 'template', 'frequency', 'cron_expression',
            'parameters', 'filters', 'recipients', 'is_active',
            'last_run', 'next_run', 'created_by', 'created_at', 'updated_at',
            'created_by_name', 'created_by_username', 'template_name',
            'frequency_display'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at', 'last_run', 'next_run']


class ReportScheduleCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد زمان‌بندی گزارش"""
    
    class Meta:
        model = ReportSchedule
        fields = [
            'name', 'template', 'frequency', 'cron_expression',
            'parameters', 'filters', 'recipients', 'is_active'
        ]
    
    def validate_name(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("نام زمان‌بندی باید حداقل 3 کاراکتر باشد")
        return value.strip()


class ReportAccessSerializer(serializers.ModelSerializer):
    """سریالایزر دسترسی گزارش"""
    report_name = serializers.CharField(source='report.name', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    granted_by_name = serializers.CharField(source='granted_by.get_full_name', read_only=True)
    granted_by_username = serializers.CharField(source='granted_by.username', read_only=True)
    
    class Meta:
        model = ReportAccess
        fields = [
            'id', 'report', 'user', 'can_view', 'can_download', 'can_share',
            'granted_by', 'granted_at', 'expires_at',
            'report_name', 'user_name', 'user_username',
            'granted_by_name', 'granted_by_username'
        ]
        read_only_fields = ['id', 'granted_by', 'granted_at']


class ReportShareSerializer(serializers.ModelSerializer):
    """سریالایزر اشتراک‌گذاری گزارش"""
    report_name = serializers.CharField(source='report.name', read_only=True)
    shared_by_name = serializers.CharField(source='shared_by.get_full_name', read_only=True)
    shared_by_username = serializers.CharField(source='shared_by.username', read_only=True)
    shared_with_name = serializers.CharField(source='shared_with.get_full_name', read_only=True)
    shared_with_username = serializers.CharField(source='shared_with.username', read_only=True)
    
    class Meta:
        model = ReportShare
        fields = [
            'id', 'report', 'shared_by', 'shared_with', 'message',
            'can_download', 'expires_at', 'is_active', 'created_at',
            'report_name', 'shared_by_name', 'shared_by_username',
            'shared_with_name', 'shared_with_username'
        ]
        read_only_fields = ['id', 'shared_by', 'created_at']


class ReportLogSerializer(serializers.ModelSerializer):
    """سریالایزر لاگ گزارش"""
    report_name = serializers.CharField(source='report.name', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = ReportLog
        fields = [
            'id', 'report', 'user', 'action', 'details',
            'ip_address', 'user_agent', 'created_at',
            'report_name', 'user_name', 'user_username'
        ]
        read_only_fields = ['id', 'created_at']


class ReportStatsSerializer(serializers.Serializer):
    """سریالایزر آمار گزارش‌ها"""
    total_reports = serializers.IntegerField()
    completed_reports = serializers.IntegerField()
    failed_reports = serializers.IntegerField()
    pending_reports = serializers.IntegerField()
    processing_reports = serializers.IntegerField()
    reports_by_type = serializers.DictField()
    reports_by_format = serializers.DictField()
    reports_by_status = serializers.DictField()
    total_file_size = serializers.IntegerField()
    average_generation_time = serializers.DurationField()
    most_used_templates = serializers.ListField()
    recent_reports = ReportSerializer(many=True)
    top_users = serializers.ListField()


class ReportGenerationRequestSerializer(serializers.Serializer):
    """سریالایزر درخواست تولید گزارش"""
    template_id = serializers.IntegerField(required=False)
    type = serializers.ChoiceField(choices=ReportType.choices)
    format = serializers.ChoiceField(choices=ReportFormat.choices, default=ReportFormat.PDF)
    name = serializers.CharField(max_length=200)
    description = serializers.CharField(required=False, allow_blank=True)
    parameters = serializers.DictField(default=dict)
    filters = serializers.DictField(default=dict)
    email_recipients = serializers.ListField(
        child=serializers.EmailField(),
        required=False,
        allow_empty=True
    )


class ReportFilterSerializer(serializers.Serializer):
    """سریالایزر فیلتر گزارش‌ها"""
    type = serializers.ChoiceField(choices=ReportType.choices, required=False)
    format = serializers.ChoiceField(choices=ReportFormat.choices, required=False)
    status = serializers.ChoiceField(choices=ReportStatus.choices, required=False)
    created_by = serializers.IntegerField(required=False)
    date_from = serializers.DateTimeField(required=False)
    date_to = serializers.DateTimeField(required=False)
    search = serializers.CharField(required=False, allow_blank=True)
