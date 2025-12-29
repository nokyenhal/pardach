# apps/notifications/views.py
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q

from .models import Notification, UserPreference, NotificationTemplate, Device, MessengerEndpoint, Event
from .serializers import NotificationSerializer, UserPreferenceSerializer, NotificationTemplateSerializer, DeviceSerializer, MessengerEndpointSerializer
from .permissions import IsOwner
from .notification_service import NotificationService

class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsOwner]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=["post"], url_path="mark-all-read")
    def mark_all_read(self, request):
        qs = self.get_queryset().filter(is_read=False)
        qs.update(is_read=True)
        return Response({"updated": qs.count()})

    @action(detail=True, methods=["post"], url_path="mark-read")
    def mark_read(self, request, pk=None):
        obj = self.get_object()
        obj.is_read = True
        obj.save(update_fields=["is_read"])
        return Response({"ok": True})
    
    @action(detail=False, methods=["get"], url_path="unread-count")
    def unread_count(self, request):
        """تعداد نوتیفیکیشن‌های خوانده نشده"""
        count = self.get_queryset().filter(is_read=False).count()
        return Response({"count": count})
    
    @action(detail=False, methods=["get"], url_path="recent")
    def recent(self, request):
        """آخرین نوتیفیکیشن‌ها"""
        limit = int(request.query_params.get('limit', 10))
        notifications = self.get_queryset()[:limit]
        serializer = self.get_serializer(notifications, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=["get"], url_path="by-event")
    def by_event(self, request):
        """نوتیفیکیشن‌ها بر اساس رویداد"""
        event = request.query_params.get('event')
        if event:
            notifications = self.get_queryset().filter(event=event)
            serializer = self.get_serializer(notifications, many=True)
            return Response(serializer.data)
        return Response({"error": "Event parameter required"}, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=["post"], url_path="test")
    def test_notification(self, request):
        """ارسال نوتیفیکیشن تست"""
        title = request.data.get('title', 'تست')
        message = request.data.get('message', 'این یک نوتیفیکیشن تست است')
        
        try:
            notification = NotificationService.create_notification(
                user=request.user,
                event=Event.ORDER_CREATED,
                title=title,
                message=message,
                data={"test": True}
            )
            return Response({
                "message": "نوتیفیکیشن تست ارسال شد",
                "notification_id": notification.id
            })
        except Exception as e:
            return Response(
                {"error": f"خطا در ارسال نوتیفیکیشن: {str(e)}"}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class UserPreferenceViewSet(viewsets.ModelViewSet):
    serializer_class = UserPreferenceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserPreference.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    def list(self, request, *args, **kwargs):
        """نمایش ترجیحات کاربر (همیشه یک رکورد)"""
        preference = UserPreference.objects.filter(user=self.request.user).first()
        if preference:
            serializer = self.get_serializer(preference)
            return Response(serializer.data)
        else:
            # ایجاد ترجیحات پیش‌فرض اگر وجود نداشت
            preference = UserPreference.objects.create(
                user=self.request.user,
                channels=['inapp']
            )
            serializer = self.get_serializer(preference)
            return Response(serializer.data)

class NotificationTemplateViewSet(viewsets.ModelViewSet):
    queryset = NotificationTemplate.objects.all()
    serializer_class = NotificationTemplateSerializer
    permission_classes = [permissions.IsAdminUser]

class DeviceViewSet(viewsets.ModelViewSet):
    serializer_class = DeviceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Device.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # اگر همین توکن قبلاً برای کاربر دیگری ثبت شده بود، می‌توانیم منتقل/غیرفعال کنیم
        serializer.save(user=self.request.user)

class MessengerEndpointViewSet(viewsets.ModelViewSet):
    serializer_class = MessengerEndpointSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return MessengerEndpoint.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
