from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.template_app.core.models import SectionSpec


class DesignConstraint(models.Model):
    section = models.ForeignKey(SectionSpec, on_delete=models.CASCADE, related_name='constraints', verbose_name="بخش")
    allowed_types = models.JSONField(default=list, verbose_name="انواع طرح مجاز")
    allowed_locations = models.JSONField(default=list, verbose_name="محل‌های مجاز")
    required_family = models.ForeignKey('designs.Family', null=True, blank=True, on_delete=models.SET_NULL, verbose_name="خانواده الزامی")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return f"قید برای {self.section.name}"

    class Meta:
        verbose_name = _("قید طراحی")
        verbose_name_plural = _("قیدهای طراحی")


class PrintProfile(models.Model):  # جایگزین PrintLocation
    code = models.SlugField(unique=True, verbose_name=_("کد"))     # مثل front-center, sleeve
    title = models.CharField(max_length=120, verbose_name=_("عنوان"))
    max_width_cm = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, verbose_name=_("حداکثر عرض (سانتی‌متر)"))
    max_height_cm = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, verbose_name=_("حداکثر ارتفاع (سانتی‌متر)"))
    price_modifier = models.DecimalField(max_digits=7, decimal_places=2, default=1.0, verbose_name=_("ضریب قیمت"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = _("پروفایل چاپ")
        verbose_name_plural = _("پروفایل‌های چاپ")
        ordering = ['title']


class SectionRule(models.Model):
    section = models.ForeignKey(SectionSpec, on_delete=models.CASCADE, related_name="rules", verbose_name=_("بخش"))
    print_profile = models.ForeignKey(PrintProfile, on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("پروفایل چاپ"))
    min_width_cm = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, verbose_name=_("حداقل عرض (سانتی‌متر)"))
    max_width_cm = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, verbose_name=_("حداکثر عرض (سانتی‌متر)"))
    min_height_cm = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, verbose_name=_("حداقل ارتفاع (سانتی‌متر)"))
    max_height_cm = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, verbose_name=_("حداکثر ارتفاع (سانتی‌متر)"))
    dpi_required = models.PositiveIntegerField(null=True, blank=True, verbose_name=_("DPI مورد نیاز"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return f"{self.section} - {self.print_profile or 'بدون پروفایل'}"

    class Meta:
        verbose_name = _("قانون بخش")
        verbose_name_plural = _("قوانین بخش‌ها")


class MeasurementSchema(models.Model):
    template = models.OneToOneField("core.Template", on_delete=models.CASCADE, related_name="measure_schema", verbose_name=_("قالب"))
    # مثال: [{"name":"sleeve_length_cm","unit":"cm","min":20,"max":80,"required":true}, ...]
    schema_json = models.JSONField(default=dict, verbose_name=_("اسکیمای اندازه‌گیری"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return f"اسکیمای اندازه‌گیری برای {self.template}"

    class Meta:
        verbose_name = _("اسکیمای اندازه‌گیری")
        verbose_name_plural = _("اسکیمای اندازه‌گیری‌ها")
