# apps/notifications/serializers.py
from rest_framework import serializers
from .models import Notification, UserPreference, NotificationTemplate, Device, MessengerEndpoint

class NotificationSerializer(serializers.ModelSerializer):
    event_display = serializers.CharField(source='get_event_display', read_only=True)
    time_ago = serializers.SerializerMethodField()
    
    class Meta:
        model = Notification
        fields = ["id","event","event_display","title","message","data","is_read","created_at","time_ago"]
        read_only_fields = ["id","created_at","time_ago","event_display"]
    
    def get_time_ago(self, obj):
        """زمان نسبی (مثل '2 ساعت پیش')"""
        from django.utils import timezone
        from datetime import timedelta
        
        now = timezone.now()
        diff = now - obj.created_at
        
        if diff.days > 0:
            return f"{diff.days} روز پیش"
        elif diff.seconds > 3600:
            hours = diff.seconds // 3600
            return f"{hours} ساعت پیش"
        elif diff.seconds > 60:
            minutes = diff.seconds // 60
            return f"{minutes} دقیقه پیش"
        else:
            return "همین الان"

class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = ["channels","webhook_url","muted_events"]

class NotificationTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationTemplate
        fields = "__all__"

class DeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Device
        fields = ["id","platform","token","brand","model","os_version","is_active","created_at","last_seen_at"]
        read_only_fields = ["created_at","last_seen_at"]

class MessengerEndpointSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessengerEndpoint
        fields = ["id","platform","chat_id","meta","is_active","created_at"]
        read_only_fields = ["created_at"]
