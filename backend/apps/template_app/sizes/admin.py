# apps/template_app/sizes/admin.py
from django.contrib import admin
from django.utils.html import format_html
from .models import SizeTemplate, SizeMeasurement, SizeCategory, SizePreset, SizeValidationRule


@admin.register(SizeCategory)
class SizeCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'color_display', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']
    list_editable = ['is_active']
    
    def color_display(self, obj):
        return format_html(
            '<span style="background-color: {}; color: white; padding: 2px 8px; border-radius: 3px;">{}</span>',
            obj.color,
            obj.color
        )
    color_display.short_description = 'رنگ'


@admin.register(SizeValidationRule)
class SizeValidationRuleAdmin(admin.ModelAdmin):
    list_display = ['name', 'field_name', 'min_value', 'max_value', 'required', 'is_active']
    list_filter = ['field_name', 'required', 'is_active', 'created_at']
    search_fields = ['name', 'field_name', 'error_message']
    list_editable = ['is_active', 'required']


@admin.register(SizePreset)
class SizePresetAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'is_active', 'created_by', 'created_at']
    list_filter = ['category', 'is_active', 'created_at']
    search_fields = ['name', 'description', 'category__name']
    list_editable = ['is_active']
    readonly_fields = ['created_at', 'updated_at']


class SizeMeasurementInline(admin.TabularInline):
    model = SizeMeasurement
    extra = 0
    fields = ['size_name', 'dress_length', 'dress_width', 'pendulum_length', 'pendulum_width', 'is_active']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(SizeTemplate)
class SizeTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'measurements_count', 'is_active', 'created_by', 'created_at']
    list_filter = ['category', 'is_active', 'created_at']
    search_fields = ['name', 'description']
    list_editable = ['is_active']
    readonly_fields = ['created_at', 'updated_at']
    inlines = [SizeMeasurementInline]
    
    def measurements_count(self, obj):
        return obj.measurements.filter(is_active=True).count()
    measurements_count.short_description = 'تعداد اندازه‌گیری‌ها'


@admin.register(SizeMeasurement)
class SizeMeasurementAdmin(admin.ModelAdmin):
    list_display = [
        'size_name', 'template', 'dress_length', 'dress_width', 
        'pendulum_length', 'pendulum_width', 'is_active', 'created_by', 'created_at'
    ]
    list_filter = ['template', 'is_active', 'created_at', 'created_by']
    search_fields = ['size_name', 'size_notes', 'template__name']
    list_editable = ['is_active']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('template', 'size_name', 'size_notes', 'is_active')
        }),
        ('اندازه‌های لباس', {
            'fields': ('dress_length', 'dress_width')
        }),
        ('اندازه‌های پندول', {
            'fields': ('pendulum_length', 'pendulum_width')
        }),
        ('اندازه‌های آستین و پانچک', {
            'fields': ('sleeve_size', 'panel_size')
        }),
        ('اندازه‌های یقه', {
            'fields': ('collar_width', 'collar_length')
        }),
        ('فاصله‌ها و موقعیت‌ها', {
            'fields': ('skirt_distance', 'pendulum_cuff_distance', 'fabric_side_distance', 'fabric_top_distance')
        }),
        ('اطلاعات سیستم', {
            'fields': ('created_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )
    
    def save_model(self, request, obj, form, change):
        if not change:  # اگر در حال ایجاد است
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
