from django.contrib import admin
from .models import SetDesign, SetDesignRevision, SetDesignFileBundle, SetAssignment


class SetDesignRevisionInline(admin.TabularInline):
    model = SetDesignRevision
    extra = 0


class SetDesignFileBundleInline(admin.TabularInline):
    model = SetDesignFileBundle
    extra = 0


@admin.register(SetDesign)
class SetDesignAdmin(admin.ModelAdmin):
    list_display = ("user_template", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("user_template__title", "notes")
    inlines = [SetDesignRevisionInline, SetDesignFileBundleInline]


@admin.register(SetDesignRevision)
class SetDesignRevisionAdmin(admin.ModelAdmin):
    list_display = ("set_design", "created_at")
    list_filter = ("created_at",)
    search_fields = ("set_design__user_template__title", "note")


@admin.register(SetDesignFileBundle)
class SetDesignFileBundleAdmin(admin.ModelAdmin):
    list_display = ("set_design", "kind", "description", "created_at")
    list_filter = ("kind", "created_at")
    search_fields = ("set_design__user_template__title", "description")


@admin.register(SetAssignment)
class SetAssignmentAdmin(admin.ModelAdmin):
    list_display = ("set_design", "assignee", "assigned_at")
    list_filter = ("assigned_at",)
    search_fields = ("set_design__user_template__title", "assignee__username")
