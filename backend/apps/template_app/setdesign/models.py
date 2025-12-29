from django.db import models
from django.utils.translation import gettext_lazy as _
from ..placement.models import UserTemplate
from apps.shared.constants import SetDesignStatuses


class SetDesign(models.Model):
    STATUS_CHOICES = SetDesignStatuses.CHOICES
    
    user_template = models.ForeignKey(UserTemplate, on_delete=models.CASCADE, related_name="set_designs", verbose_name=_("قالب کاربر"))
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default=SetDesignStatuses.PENDING, verbose_name=_("وضعیت"))
    assigned_to = models.ForeignKey("authentication.CustomUser", on_delete=models.SET_NULL, null=True, blank=True, related_name="assigned_set_designs", verbose_name=_("تخصیص یافته به"))
    output_file = models.FileField(upload_to="setdesign/outputs/", blank=True, null=True, verbose_name=_("فایل خروجی"))
    preview_image = models.ImageField(upload_to="setdesign/previews/", blank=True, null=True, verbose_name=_("تصویر پیش‌نمایش"))
    preview_file = models.FileField(upload_to="setdesign/previews/", blank=True, null=True, verbose_name=_("فایل پیش‌نمایش"))
    notes = models.TextField(blank=True, verbose_name=_("یادداشت‌ها"))
    revision_count = models.PositiveIntegerField(default=0, verbose_name=_("تعداد بازنگری‌ها"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return f"ست‌بندی {self.user_template} - {self.get_status_display()}"

    class Meta:
        verbose_name = _("ست‌بندی")
        verbose_name_plural = _("ست‌بندی‌ها")
        ordering = ['-created_at']


class SetDesignRevision(models.Model):
    set_design = models.ForeignKey(SetDesign, on_delete=models.CASCADE, related_name="revisions", verbose_name=_("ست‌بندی"))
    note = models.TextField(blank=True, verbose_name=_("یادداشت"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))

    def __str__(self):
        return f"بازنگری {self.set_design} - {self.created_at.strftime('%Y-%m-%d %H:%M')}"

    class Meta:
        verbose_name = _("بازنگری ست‌بندی")
        verbose_name_plural = _("بازنگری‌های ست‌بندی")
        ordering = ['-created_at']


class SetDesignFileBundle(models.Model):
    KIND_CHOICES = [
        ('print', _('چاپ')),
        ('preview', _('پیش‌نمایش')),
        ('source', _('منبع'))
    ]
    
    set_design = models.ForeignKey(SetDesign, on_delete=models.CASCADE, related_name="bundles", verbose_name=_("ست‌بندی"))
    kind = models.CharField(max_length=32, choices=KIND_CHOICES, default='print', verbose_name=_("نوع"))
    file = models.FileField(upload_to="setdesign/bundles/", null=True, blank=True, verbose_name=_("فایل"))
    description = models.CharField(max_length=255, blank=True, verbose_name=_("توضیحات"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))

    def __str__(self):
        return f"{self.get_kind_display()} - {self.set_design}"

    class Meta:
        verbose_name = _("بسته فایل ست‌بندی")
        verbose_name_plural = _("بسته‌های فایل ست‌بندی")
        ordering = ['-created_at']


class SetAssignment(models.Model):
    set_design = models.OneToOneField(SetDesign, on_delete=models.CASCADE, related_name="assignment", verbose_name=_("ست‌بندی"))
    assignee = models.ForeignKey("authentication.CustomUser", on_delete=models.SET_NULL, null=True, verbose_name=_("مسئول"))
    assigned_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ تخصیص"))
    notes = models.TextField(blank=True, verbose_name=_("یادداشت‌ها"))

    def __str__(self):
        return f"تخصیص {self.set_design} به {self.assignee or 'بدون مسئول'}"

    class Meta:
        verbose_name = _("تخصیص ست‌بندی")
        verbose_name_plural = _("تخصیص‌های ست‌بندی")