from django.contrib import admin
from .models import UserTemplate, UserPiece, UserSection, UserDesignInput


class UserDesignInputInline(admin.TabularInline):
    model = UserDesignInput
    extra = 0


class UserSectionInline(admin.TabularInline):
    model = UserSection
    extra = 0


class UserPieceInline(admin.TabularInline):
    model = UserPiece
    extra = 0


@admin.register(UserTemplate)
class UserTemplateAdmin(admin.ModelAdmin):
    list_display = ("user", "template", "title", "status", "final_price", "created_at")
    list_filter = ("status", "template", "created_at")
    search_fields = ("title", "user__username", "template__title")
    inlines = [UserPieceInline]


@admin.register(UserPiece)
class UserPieceAdmin(admin.ModelAdmin):
    list_display = ("user_template", "piece_spec")
    list_filter = ("piece_spec__piece_type",)
    search_fields = ("user_template__title", "piece_spec__name")


@admin.register(UserSection)
class UserSectionAdmin(admin.ModelAdmin):
    list_display = ("user_piece", "section_spec", "selected")
    list_filter = ("selected", "section_spec__default_recipe")
    search_fields = ("user_piece__user_template__title", "section_spec__name")


@admin.register(UserDesignInput)
class UserDesignInputAdmin(admin.ModelAdmin):
    list_display = ("user_section", "slot", "design", "family", "repeat_count")
    list_filter = ("slot__accept_role", "scale_locked")
    search_fields = ("user_section__section_spec__name", "slot__slot_name")
