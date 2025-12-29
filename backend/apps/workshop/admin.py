# apps/workshop/admin.py
from django.contrib import admin
from .models import Workshop, WorkshopStaff, WorkOrder, Task, TaskFile, TaskReport

# Temporarily disable admin to fix AttributeError
# Will be re-enabled after fixing the issue

@admin.register(Workshop)
class WorkshopAdmin(admin.ModelAdmin):
    list_display = ("id","name","code","is_active")
    search_fields = ("name","code")
    list_filter = ("is_active",)

@admin.register(WorkshopStaff)
class WorkshopStaffAdmin(admin.ModelAdmin):
    list_display = ("id","workshop","user","role","is_active")
    list_filter = ("workshop","role","is_active")
    search_fields = ("user__username","workshop__name")

@admin.register(WorkOrder)
class WorkOrderAdmin(admin.ModelAdmin):
    list_display = ("id","workshop","status","priority","due_date","created_at")
    list_filter = ("workshop","status")
    search_fields = ("title",)

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ("id","work_order","name","stage","status","assigned_to","order_index")
    list_filter = ("status","stage")

admin.site.register(TaskFile)
admin.site.register(TaskReport)