"""
سریالایزرهای سیستم ارتباطات
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Communication, Message, CommunicationTemplate, 
    CommunicationNote, CommunicationRating
)

User = get_user_model()


class CommunicationSerializer(serializers.ModelSerializer):
    """سریالایزر ارتباط"""
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    assigned_to_username = serializers.CharField(source='assigned_to.username', read_only=True)
    channel_display = serializers.CharField(source='get_channel_display', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    order_title = serializers.CharField(source='order.template.title', read_only=True)
    messages_count = serializers.SerializerMethodField()
    unread_messages_count = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    duration = serializers.SerializerMethodField()
    
    class Meta:
        model = Communication
        fields = [
            'id', 'user', 'assigned_to', 'channel', 'type', 'status', 'priority',
            'subject', 'description', 'order', 'tags', 'metadata',
            'created_at', 'updated_at', 'resolved_at', 'closed_at',
            'user_name', 'user_username', 'assigned_to_name', 'assigned_to_username',
            'channel_display', 'type_display', 'status_display', 'priority_display',
            'order_title', 'messages_count', 'unread_messages_count', 'last_message', 'duration'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'resolved_at', 'closed_at']
    
    def get_messages_count(self, obj):
        return obj.messages.count()
    
    def get_unread_messages_count(self, obj):
        return obj.messages.filter(is_read=False).count()
    
    def get_last_message(self, obj):
        last_message = obj.messages.last()
        if last_message:
            return {
                'content': last_message.content[:100] + '...' if len(last_message.content) > 100 else last_message.content,
                'sender': last_message.sender.username,
                'created_at': last_message.created_at,
                'message_type': last_message.message_type
            }
        return None
    
    def get_duration(self, obj):
        from django.utils import timezone
        if obj.resolved_at:
            duration = obj.resolved_at - obj.created_at
        elif obj.closed_at:
            duration = obj.closed_at - obj.created_at
        else:
            duration = timezone.now() - obj.created_at
        
        total_seconds = int(duration.total_seconds())
        hours = total_seconds // 3600
        minutes = (total_seconds % 3600) // 60
        
        if hours > 0:
            return f"{hours} ساعت و {minutes} دقیقه"
        else:
            return f"{minutes} دقیقه"


class CommunicationCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد ارتباط"""
    
    class Meta:
        model = Communication
        fields = [
            'channel', 'type', 'priority', 'subject', 'description', 
            'order', 'tags', 'metadata'
        ]
    
    def validate_subject(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("موضوع باید حداقل 5 کاراکتر باشد")
        return value.strip()
    
    def validate_description(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("توضیحات باید حداقل 10 کاراکتر باشد")
        return value.strip()


class MessageSerializer(serializers.ModelSerializer):
    """سریالایزر پیام"""
    sender_name = serializers.CharField(source='sender.get_full_name', read_only=True)
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    message_type_display = serializers.CharField(source='get_message_type_display', read_only=True)
    time_ago = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = [
            'id', 'communication', 'sender', 'content', 'message_type',
            'attachments', 'is_internal', 'is_read', 'read_at', 'created_at',
            'sender_name', 'sender_username', 'message_type_display', 'time_ago'
        ]
        read_only_fields = ['id', 'created_at', 'read_at', 'time_ago']
    
    def get_time_ago(self, obj):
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


class MessageCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد پیام"""
    
    class Meta:
        model = Message
        fields = [
            'communication', 'content', 'message_type', 'attachments', 'is_internal'
        ]
    
    def validate_content(self, value):
        if len(value.strip()) < 1:
            raise serializers.ValidationError("محتوا نمی‌تواند خالی باشد")
        return value.strip()


class CommunicationTemplateSerializer(serializers.ModelSerializer):
    """سریالایزر الگوی ارتباط"""
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    
    class Meta:
        model = CommunicationTemplate
        fields = [
            'id', 'name', 'type', 'subject_template', 'content_template',
            'variables', 'is_active', 'created_by', 'created_at', 'updated_at',
            'created_by_name', 'type_display'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']


class CommunicationNoteSerializer(serializers.ModelSerializer):
    """سریالایزر یادداشت"""
    author_name = serializers.CharField(source='author.get_full_name', read_only=True)
    author_username = serializers.CharField(source='author.username', read_only=True)
    time_ago = serializers.SerializerMethodField()
    
    class Meta:
        model = CommunicationNote
        fields = [
            'id', 'communication', 'author', 'content', 'is_private',
            'created_at', 'author_name', 'author_username', 'time_ago'
        ]
        read_only_fields = ['id', 'author', 'created_at', 'time_ago']
    
    def get_time_ago(self, obj):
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


class CommunicationRatingSerializer(serializers.ModelSerializer):
    """سریالایزر امتیازدهی"""
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = CommunicationRating
        fields = [
            'id', 'communication', 'user', 'rating', 'comment', 'created_at',
            'user_name', 'user_username'
        ]
        read_only_fields = ['id', 'user', 'created_at']


class CommunicationStatsSerializer(serializers.Serializer):
    """سریالایزر آمار ارتباطات"""
    total_communications = serializers.IntegerField()
    open_communications = serializers.IntegerField()
    in_progress_communications = serializers.IntegerField()
    resolved_communications = serializers.IntegerField()
    closed_communications = serializers.IntegerField()
    average_resolution_time = serializers.DurationField()
    average_rating = serializers.FloatField()
    communications_by_type = serializers.DictField()
    communications_by_channel = serializers.DictField()
    communications_by_priority = serializers.DictField()
    communications_by_status = serializers.DictField()
    recent_communications = CommunicationSerializer(many=True)
    top_rated_communications = CommunicationSerializer(many=True)