from django.db import models
from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _
from ..core.models import Template, PieceSpec, SectionSpec, PatternSlot


class UserTemplate(models.Model):
    STATUS_CHOICES = [
        ('editing', _('در حال ویرایش')),
        ('ready', _('آماده')),
        ('ordered', _('سفارش داده شده')),
        ('archived', _('بایگانی شده'))
    ]
    
    user = models.ForeignKey("authentication.CustomUser", on_delete=models.CASCADE, related_name="user_templates", verbose_name=_("کاربر"))
    template = models.ForeignKey(Template, on_delete=models.PROTECT, related_name="user_templates", verbose_name=_("قالب"))
    title = models.CharField(max_length=200, blank=True, verbose_name=_("عنوان"))
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="editing", verbose_name=_("وضعیت"))
    measurements = models.JSONField(default=dict, verbose_name=_("اندازه‌ها"))  # مطابق MeasurementSchema
    fabric_options = models.JSONField(default=dict, verbose_name=_("گزینه‌های پارچه"))  # جنس/رنگ/رکب inside/outside
    final_price = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name=_("قیمت نهایی"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return self.title or f"{self.user} / {self.template}"

    class Meta:
        verbose_name = _("قالب کاربر")
        verbose_name_plural = _("قالب‌های کاربر")
        ordering = ['-created_at']

    def compute_price(self):
        """محاسبه قیمت نهایی بر اساس قالب، بخش‌ها و گزینه‌ها"""
        from decimal import Decimal
        
        total = Decimal(str(self.template.base_price))
        
        # برای هر بخشِ انتخاب‌شده
        for up in self.pieces.select_related("piece_spec").all():
            for us in up.sections.select_related("section_spec").all():
                if not us.selected:
                    continue
                    
                rule = us.section_spec.rules.first()  # ساده: اولین رول
                modifier = Decimal(str(rule.print_profile.price_modifier)) if (rule and rule.print_profile) else Decimal("1")
                
                # مثال: طول یا مساحت از recipe_params
                length_cm = Decimal(str(us.recipe_params.get("length_cm", 0))) if us.recipe_params else Decimal("0")
                area = Decimal(str(us.recipe_params.get("area_cm2", 0))) if us.recipe_params else Decimal("0")
                factor = length_cm or (area / Decimal("100")) or Decimal("1")
                total += modifier * factor
        
        # Add-ons
        fo = self.fabric_options or {}
        if fo.get("cutting_required"):
            total += Decimal(str(fo.get("cutting_fee", "0")))
        if fo.get("rekab") == "inside":
            total += Decimal(str(fo.get("rekab_inside_fee", "0")))
            
        self.final_price = total
        self.save(update_fields=["final_price"])
        return total


class UserPiece(models.Model):
    user_template = models.ForeignKey(UserTemplate, on_delete=models.CASCADE, related_name="pieces", verbose_name=_("قالب کاربر"))
    piece_spec = models.ForeignKey(PieceSpec, on_delete=models.PROTECT, verbose_name=_("مشخصات قطعه"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        unique_together = [("user_template", "piece_spec")]
        verbose_name = _("قطعه کاربر")
        verbose_name_plural = _("قطعات کاربر")

    def __str__(self):
        return f"{self.user_template} - {self.piece_spec.name}"


class UserSection(models.Model):
    user_piece = models.ForeignKey(UserPiece, on_delete=models.CASCADE, related_name="sections", verbose_name=_("قطعه کاربر"))
    section_spec = models.ForeignKey(SectionSpec, on_delete=models.PROTECT, verbose_name=_("مشخصات بخش"))
    selected = models.BooleanField(default=True, verbose_name=_("انتخاب شده"))
    # پارامترهای Recipe (طول، جهت، فاصله، تعداد…)—فاز۱ linear/swatch
    recipe_params = models.JSONField(default=dict, verbose_name=_("پارامترهای دستور"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        unique_together = [("user_piece", "section_spec")]
        verbose_name = _("بخش کاربر")
        verbose_name_plural = _("بخش‌های کاربر")

    def __str__(self):
        return f"{self.user_piece} - {self.section_spec.name}"


class UserDesignInput(models.Model):
    user_section = models.ForeignKey(UserSection, on_delete=models.CASCADE, related_name="design_inputs", verbose_name=_("بخش کاربر"))
    slot = models.ForeignKey(PatternSlot, on_delete=models.PROTECT, verbose_name=_("جایگاه"))
    design = models.ForeignKey("designs.Design", on_delete=models.PROTECT, null=True, blank=True, verbose_name=_("طرح"))
    family = models.ForeignKey("designs.Family", on_delete=models.PROTECT, null=True, blank=True, verbose_name=_("خانواده"))
    repeat_count = models.PositiveIntegerField(default=1, verbose_name=_("تعداد تکرار"))
    gap_mm = models.DecimalField(max_digits=6, decimal_places=2, default=0, verbose_name=_("فاصله (میلی‌متر)"))
    rotation_deg = models.IntegerField(default=0, verbose_name=_("چرخش (درجه)"))
    scale_locked = models.BooleanField(default=True, verbose_name=_("مقیاس قفل شده"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        unique_together = [("user_section", "slot")]
        verbose_name = _("ورودی طراحی کاربر")
        verbose_name_plural = _("ورودی‌های طراحی کاربر")

    def clean(self):
        # اگر slot require_same_family=True و design انتخابی دارد، باید هم‌خانواده باشند
        if self.slot.require_same_family and self.design and self.family:
            if self.design.family_id != self.family_id:
                raise ValidationError("طرح انتخابی با خانواده‌ی الزامی Slot یکسان نیست.")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user_section} / {self.slot}"
