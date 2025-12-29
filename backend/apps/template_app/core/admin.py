from django.contrib import admin
from .models import Template, PieceSpec, SectionSpec, PatternSlot


class PatternSlotInline(admin.TabularInline):
    model = PatternSlot
    extra = 0


class SectionSpecInline(admin.TabularInline):
    model = SectionSpec
    extra = 0
    inlines = [PatternSlotInline]


class PieceSpecInline(admin.TabularInline):
    model = PieceSpec
    extra = 0
    inlines = [SectionSpecInline]


@admin.register(Template)
class TemplateAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_published", "base_price", "created_at")
    search_fields = ("title", "slug")
    list_filter = ("is_published", "created_at")
    inlines = [PieceSpecInline]


@admin.register(PieceSpec)
class PieceSpecAdmin(admin.ModelAdmin):
    list_display = ("template", "name", "piece_type", "order_index")
    list_filter = ("piece_type", "template")
    search_fields = ("name", "template__title")
    inlines = [SectionSpecInline]


@admin.register(SectionSpec)
class SectionSpecAdmin(admin.ModelAdmin):
    list_display = ("piece", "name", "default_recipe", "is_optional", "order_index")
    list_filter = ("default_recipe", "is_optional", "piece__template")
    search_fields = ("name", "piece__name")
    inlines = [PatternSlotInline]


@admin.register(PatternSlot)
class PatternSlotAdmin(admin.ModelAdmin):
    list_display = ("section", "slot_name", "accept_role", "require_same_family", "min_repeat", "max_repeat")
    list_filter = ("accept_role", "require_same_family", "allow_rotation", "allow_scale_edit")
    search_fields = ("slot_name", "section__name")
