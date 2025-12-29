# apps/notifications/admin.py
from django.contrib import admin
from .models import Notification, UserPreference, NotificationTemplate, DeliveryAttempt, Device, MessengerEndpoint

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("id","user","event","is_read","created_at")
    list_filter = ("event","is_read","created_at")
    search_fields = ("message","user__username")

@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
    list_display = ("id","user","channels","webhook_url")
    search_fields = ("user__username",)

@admin.register(NotificationTemplate)
class NotificationTemplateAdmin(admin.ModelAdmin):
    list_display = ("id","event","is_active")
    list_filter = ("event","is_active")
    search_fields = ("subject","body")

@admin.register(DeliveryAttempt)
class DeliveryAttemptAdmin(admin.ModelAdmin):
    list_display = ("id","notification","channel","status","response_code","created_at")
    list_filter = ("channel","status","created_at")

@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = ("id","user","platform","brand","model","is_active","created_at")
    list_filter = ("platform","is_active","created_at")
    search_fields = ("user__username","token")

@admin.register(MessengerEndpoint)
class MessengerEndpointAdmin(admin.ModelAdmin):
    list_display = ("id","user","platform","chat_id","is_active","created_at")
    list_filter = ("platform","is_active","created_at")
    search_fields = ("user__username","chat_id")
