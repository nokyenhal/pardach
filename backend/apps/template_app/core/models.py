from django.db import models
from django.utils.translation import gettext_lazy as _


class PieceType(models.TextChoices):
    SLEEVE = "sleeve", _("آستین")
    PANT_CUFF = "panchak", _("پاچه/پانچک")
    FRONT = "front", _("جلو/زیح کامل")
    BACK = "back", _("پشت")
    PANDOL = "pandol", _("پندول/جیب")
    SKIRT = "skirt", _("دامن")
    REKAB = "rekab", _("رکب")
    BORDER = "border", _("حاشیه/نوار")


class Template(models.Model):
    slug = models.SlugField(unique=True, verbose_name=_("اسلاگ"))
    title = models.CharField(max_length=200, verbose_name=_("عنوان"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    preview = models.ImageField(upload_to="templates/previews/", blank=True, verbose_name=_("تصویر پیش‌نمایش"))
    is_published = models.BooleanField(default=False, verbose_name=_("منتشر شده"))
    base_price = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name=_("قیمت پایه"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = _("قالب")
        verbose_name_plural = _("قالب‌ها")
        ordering = ['-created_at']


class PieceSpec(models.Model):
    template = models.ForeignKey(Template, on_delete=models.CASCADE, related_name="pieces", verbose_name=_("قالب"))
    piece_type = models.CharField(max_length=24, choices=PieceType.choices, verbose_name=_("نوع قطعه"))
    name = models.CharField(max_length=120, verbose_name=_("نام"))  # مثل "آستین راست"
    order_index = models.PositiveIntegerField(default=0, verbose_name=_("ترتیب"))
    # برای فاز۲: SVG قطعه‌ی لباس از اکستنشن
    svg_shape = models.FileField(upload_to="templates/piece_svgs/", blank=True, verbose_name=_("شکل SVG"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        unique_together = [("template", "name")]
        ordering = ["order_index", "id"]
        verbose_name = _("مشخصات قطعه")
        verbose_name_plural = _("مشخصات قطعات")

    def __str__(self):
        return f"{self.template.title} / {self.name}"


class Section(models.Model):
    """مدل بخش‌های قالب - به‌روزرسانی شده بر اساس طرح پیشنهادی"""
    template = models.ForeignKey('core.Template', on_delete=models.CASCADE, related_name='sections', verbose_name=_("قالب"))
    name = models.CharField(max_length=255, verbose_name=_("نام بخش"))  # e.g. 'sleeve_left'
    order = models.PositiveIntegerField(default=0, verbose_name=_("ترتیب"))
    max_design_inputs = models.PositiveIntegerField(default=1, verbose_name=_("حداکثر تعداد طرح‌ها"))
    preview_image = models.ImageField(upload_to="templates/section_previews/", blank=True, verbose_name=_("تصویر پیش‌نمایش"))
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        verbose_name = _("بخش")
        verbose_name_plural = _("بخش‌ها")
        ordering = ['template', 'order']

    def __str__(self):
        return f"{self.template.title} - {self.name}"

class SectionSpec(models.Model):
    piece = models.ForeignKey(PieceSpec, on_delete=models.CASCADE, related_name="sections", verbose_name=_("قطعه"))
    name = models.CharField(max_length=120, verbose_name=_("نام"))  # مثل "نوار ۱" یا "زمینه زیح"
    is_optional = models.BooleanField(default=False, verbose_name=_("اختیاری"))
    # Linear/Swatch/Pandol/Zih ... (فاز۱: linear, swatch)
    default_recipe = models.CharField(max_length=50, default="linear", verbose_name=_("دستور پیش‌فرض"))
    order_index = models.PositiveIntegerField(default=0, verbose_name=_("ترتیب"))
    # (اختیاری) پیش‌نمایش ساده
    preview = models.ImageField(upload_to="templates/section_previews/", blank=True, verbose_name=_("پیش‌نمایش"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        unique_together = [("piece", "name")]
        ordering = ["order_index", "id"]
        verbose_name = _("مشخصات بخش")
        verbose_name_plural = _("مشخصات بخش‌ها")

    def __str__(self):
        return f"{self.piece} / {self.name}"

    def can_accept_design(self, design):
        """بررسی امکان پذیرش طرح بر اساس قیدهای طراحی"""
        if not design:
            return True  # اگر طرح انتخاب نشده، مشکلی ندارد

        for constraint in self.constraints.all():
            # بررسی نوع طرح
            if constraint.allowed_types and design.design_type not in constraint.allowed_types:
                return False

            # بررسی محل‌های مجاز
            if constraint.allowed_locations:
                design_location_names = set(design.suitable_locations.values_list('name', flat=True))
                if not design_location_names.intersection(constraint.allowed_locations):
                    return False

            # بررسی خانواده الزامی
            if constraint.required_family:
                if constraint.required_family not in design.family.all():
                    return False

        return True


class PatternSlot(models.Model):
    section = models.ForeignKey(SectionSpec, on_delete=models.CASCADE, related_name="slots", verbose_name=_("بخش"))
    slot_name = models.CharField(max_length=120, verbose_name=_("نام جایگاه"))  # "گل" ، "بنک" ، ...
    accept_role = models.CharField(max_length=50, blank=True, verbose_name=_("نقش پذیرفته"))  # gol/bank/kapgol/...
    require_same_family = models.BooleanField(default=False, verbose_name=_("نیاز به خانواده یکسان"))
    min_repeat = models.PositiveIntegerField(default=1, verbose_name=_("حداقل تکرار"))
    max_repeat = models.PositiveIntegerField(default=999, verbose_name=_("حداکثر تکرار"))
    allow_rotation = models.BooleanField(default=True, verbose_name=_("اجازه چرخش"))
    allow_scale_edit = models.BooleanField(default=False, verbose_name=_("اجازه تغییر مقیاس"))  # اصل: قفل مقیاس
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        unique_together = [("section", "slot_name")]
        verbose_name = _("جایگاه الگو")
        verbose_name_plural = _("جایگاه‌های الگو")

    def __str__(self):
        return f"{self.section} / {self.slot_name}"

class RowRule(models.Model):
    """مدل قوانین ردیف - به‌روزرسانی شده بر اساس طرح پیشنهادی"""
    section = models.ForeignKey('core.Section', on_delete=models.CASCADE, related_name='row_rules', verbose_name=_("بخش"))
    row_number = models.PositiveIntegerField(verbose_name=_("شماره ردیف"))
    allowed_design_kinds = models.JSONField(default=list, verbose_name=_("انواع طرح‌های مجاز"))  # ['tool'] یا ['flower','half_flower']
    specific_design = models.ForeignKey('designs.Design', null=True, blank=True, on_delete=models.SET_NULL, verbose_name=_("طرح خاص"))
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    class Meta:
        unique_together = [('section', 'row_number')]
        verbose_name = _("قانون ردیف")
        verbose_name_plural = _("قوانین ردیف")
        ordering = ['section', 'row_number']

    def __str__(self):
        return f"{self.section.name} - ردیف {self.row_number}"

class PrintLocation(models.Model):
    """مدل مکان‌های چاپ - به‌روزرسانی شده بر اساس طرح پیشنهادی"""
    name = models.CharField(max_length=100, unique=True, verbose_name=_("نام محل"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ بروزرسانی"))

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = _("محل چاپ")
        verbose_name_plural = _("محل‌های چاپ")


class TemplateSize(models.Model):
    """
    مدل سایزهای قالب‌ها
    """
    template = models.ForeignKey(Template, on_delete=models.CASCADE, related_name="sizes", verbose_name=_("قالب"))
    code = models.CharField(max_length=50, verbose_name=_("کد سایز"))
    display_name = models.CharField(max_length=100, blank=True, null=True, verbose_name=_("نام نمایشی"))
    attrs = models.JSONField(default=dict, blank=True, verbose_name=_("ویژگی‌ها"))
    order = models.PositiveIntegerField(default=0, verbose_name=_("ترتیب"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("تاریخ ایجاد"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("تاریخ به‌روزرسانی"))

    class Meta:
        verbose_name = _("سایز قالب")
        verbose_name_plural = _("سایزهای قالب")
        unique_together = [['template', 'code']]
        ordering = ['order', 'code']

    def __str__(self):
        return f"{self.template.title} - {self.code}"