# apps/communication/admin.py
from django.contrib import admin
from .models import (
    Communication, Message, CommunicationTemplate, 
    CommunicationNote, CommunicationRating
)

class MessageInline(admin.TabularInline):
    model = Message
    extra = 0
    readonly_fields = ["created_at"]

class CommunicationNoteInline(admin.TabularInline):
    model = CommunicationNote
    extra = 0
    readonly_fields = ["created_at"]

@admin.register(Communication)
class CommunicationAdmin(admin.ModelAdmin):
    list_display = ("id", "subject", "user", "type", "status", "priority", "created_at")
    list_filter = ("type", "status", "priority", "channel", "created_at")
    search_fields = ("subject", "user__username", "id")
    readonly_fields = ["id", "created_at", "updated_at", "resolved_at", "closed_at"]
    inlines = [MessageInline, CommunicationNoteInline]
    
    fieldsets = (
        ("اطلاعات اصلی", {
            "fields": ("id", "user", "assigned_to", "subject", "description")
        }),
        ("تنظیمات", {
            "fields": ("channel", "type", "status", "priority")
        }),
        ("مرتبط", {
            "fields": ("order", "tags", "metadata"),
            "classes": ("collapse",)
        }),
        ("تاریخ‌ها", {
            "fields": ("created_at", "updated_at", "resolved_at", "closed_at"),
            "classes": ("collapse",)
        }),
    )

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ("communication", "sender", "message_type", "is_read", "created_at")
    list_filter = ("message_type", "is_read", "is_internal", "created_at")
    search_fields = ("content", "sender__username", "communication__subject")
    readonly_fields = ["created_at", "read_at"]

@admin.register(CommunicationTemplate)
class CommunicationTemplateAdmin(admin.ModelAdmin):
    list_display = ("name", "type", "is_active", "created_by", "created_at")
    list_filter = ("type", "is_active", "created_at")
    search_fields = ("name", "subject_template")
    readonly_fields = ["created_at", "updated_at"]

@admin.register(CommunicationNote)
class CommunicationNoteAdmin(admin.ModelAdmin):
    list_display = ("communication", "author", "is_private", "created_at")
    list_filter = ("is_private", "created_at")
    search_fields = ("content", "author__username", "communication__subject")
    readonly_fields = ["created_at"]

@admin.register(CommunicationRating)
class CommunicationRatingAdmin(admin.ModelAdmin):
    list_display = ("communication", "user", "rating", "created_at")
    list_filter = ("rating", "created_at")
    search_fields = ("user__username", "communication__subject", "comment")
    readonly_fields = ["created_at"]
