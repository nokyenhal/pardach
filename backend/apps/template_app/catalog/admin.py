from django.contrib import admin
from .models import PrintProfile, SectionRule, MeasurementSchema


@admin.register(PrintProfile)
class PrintProfileAdmin(admin.ModelAdmin):
    list_display = ("code", "title", "max_width_cm", "max_height_cm", "price_modifier")
    search_fields = ("code", "title")
    list_filter = ("price_modifier",)


@admin.register(SectionRule)
class SectionRuleAdmin(admin.ModelAdmin):
    list_display = ("section", "print_profile", "min_width_cm", "max_width_cm", "dpi_required")
    list_filter = ("print_profile", "dpi_required")
    search_fields = ("section__name", "print_profile__title")


@admin.register(MeasurementSchema)
class MeasurementSchemaAdmin(admin.ModelAdmin):
    list_display = ("template", "created_at")
    search_fields = ("template__title",)
