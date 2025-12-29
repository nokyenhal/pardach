from django.db import models
from django.conf import settings
from django.core.validators import FileExtensionValidator
from django.utils.translation import gettext_lazy as _
from django.core.files.base import ContentFile
from pathlib import Path
import zipfile
import io
import hashlib

from .utils import generate_svg_thumbnail, generate_image_thumbnail, process_laser_file

User = settings.AUTH_USER_MODEL


class Location(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name=_("نام محل"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = _("محل")
        verbose_name_plural = _("محل‌ها")


class Tag(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name=_("نام برچسب"))
    slug = models.SlugField(max_length=120, unique=True, blank=True, null=True)

    def __str__(self): 
        return self.name
    
    @property
    def designs_count(self): 
        return self.designs.count()

    class Meta:
        verbose_name = _("برچسب")
        verbose_name_plural = _("برچسب‌ها")


class DesignCategory(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name=_("نام دسته‌بندی"))
    description = models.TextField(blank=True, verbose_name=_("توضیحات"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self): 
        return self.name

    class Meta:
        verbose_name = _("دسته‌بندی طرح")
        verbose_name_plural = _("دسته‌بندی‌های طرح")


class Family(models.Model):
    name = models.CharField(max_length=255, unique=True, verbose_name=_("نام خانواده"))
    slug = models.SlugField(max_length=280, unique=True, blank=True, null=True)
    description = models.TextField(blank=True)
    tags = models.ManyToManyField(Tag, blank=True, related_name='families')
    categories = models.ManyToManyField(DesignCategory, blank=True, related_name='families')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self): 
        return self.name
    
    @property
    def designs_count(self): 
        return self.design_families.count()

    class Meta:
        verbose_name = _("خانواده طرح")
        verbose_name_plural = _("خانواده‌های طرح")


class Design(models.Model):
    STATUS_CHOICES = [
        ('draft', _('پیش‌نویس')),
        ('pending', _('در انتظار تأیید')),
        ('approved', _('تأیید شده')),
        ('rejected', _('رد شده'))
    ]
    TYPE_CHOICES = [
        ('vector', _('وکتوری')),
        ('image', _('عکس')),
        ('combined', _('ترکیبی'))
    ]
    DESIGN_KIND_CHOICES = [
        ('benook', _('بنوک')),
        ('flower', _('گل')),
        ('half_flower', _('کپ گل')),
        ('tool', _('ابزار')),
        ('tek', _('تک')),
        ('darzi', _('درزی'))
    ]

    # پایه
    title = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    designer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='designs')
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='created_designs')

    # نوع و فایل‌ها (حفظ فایل‌های غیرتصویری)
    design_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='vector')
    design_kind = models.CharField(max_length=30, choices=DESIGN_KIND_CHOICES, blank=True, verbose_name=_("نوع طرح"))
    vector_file = models.FileField(upload_to='designs/files/', blank=True, null=True,
        validators=[FileExtensionValidator(allowed_extensions=['svg','ai','eps','pdf'])])
    image_file = models.ImageField(upload_to='designs/images/', blank=True, null=True)
    raster_file = models.ImageField(upload_to='designs/raster/', blank=True, null=True)
    product_image = models.ImageField(upload_to='designs/images/', blank=True, null=True)
    svg_file = models.FileField(upload_to='designs/svg/', blank=True, null=True)
    laser_file = models.FileField(upload_to='designs/laser/', blank=True, null=True)
    file_hash = models.CharField(max_length=64, blank=True, null=True, unique=True, db_index=True, verbose_name=_("هش فایل"))

    # ابعاد
    width = models.PositiveIntegerField(null=True, blank=True)
    height = models.PositiveIntegerField(null=True, blank=True)

    # رابطه‌ها
    categories = models.ManyToManyField(DesignCategory, related_name='designs', blank=True)
    tags = models.ManyToManyField(Tag, related_name='designs', blank=True)
    similar_designs = models.ManyToManyField('self', blank=True, symmetrical=False, related_name='related_designs')
    suitable_locations = models.ManyToManyField('core.PrintLocation', related_name='designs', blank=True, verbose_name=_("محل‌های مناسب"))

    # وضعیت/متادیتا
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    is_public = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False, verbose_name=_("ویژه"))
    is_archived = models.BooleanField(default=False, verbose_name=_("آرشیو شده"))
    price = models.DecimalField(max_digits=12, decimal_places=0, default=0, blank=True, null=True)
    views_count = models.PositiveIntegerField(default=0)
    downloads_count = models.PositiveIntegerField(default=0)

    # نسخه‌گذاری
    parent_design = models.ForeignKey('self', null=True, blank=True, related_name='versions', on_delete=models.SET_NULL)
    version = models.PositiveIntegerField(default=1)

    # خروجی‌های وب
    thumbnail = models.ImageField(upload_to='designs/thumbnails/', blank=True, null=True, editable=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self): 
        return self.title or f"Design #{self.pk}"

    def _calculate_file_hash(self, file_field):
        """محاسبه hash فایل"""
        if not file_field:
            return None
        try:
            file_field.seek(0)
            file_content = file_field.read()
            file_hash = hashlib.sha256(file_content).hexdigest()
            file_field.seek(0)  # بازگشت به ابتدای فایل
            return file_hash
        except Exception as e:
            print(f"خطا در محاسبه hash: {e}")
            return None

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        
        # محاسبه hash اگر فایل جدید اضافه شده باشد
        if not self.file_hash:
            # بررسی فایل‌های موجود
            for field_name in ['svg_file', 'vector_file', 'image_file']:
                field = getattr(self, field_name, None)
                if field and hasattr(field, 'read'):
                    file_hash = self._calculate_file_hash(field)
                    if file_hash:
                        self.file_hash = file_hash
                        break
        # auto version
        if self.parent_design and is_new:
            from django.db.models import Max
            latest = (Design.objects.filter(parent_design=self.parent_design)
                      .aggregate(Max('version'))['version__max']) or self.parent_design.version
            self.version = (latest or 0) + 1
        super().save(*args, **kwargs)

        # تولید thumbnail (اول SVG بعد تصویر)
        try:
            if not self.thumbnail:
                content = None
                if self.svg_file or (self.vector_file and str(self.vector_file.name).lower().endswith('.svg')):
                    content = generate_svg_thumbnail(self.svg_file or self.vector_file)
                if not content:
                    content = generate_image_thumbnail(self.product_image or self.image_file or self.raster_file)
                if content:
                    self.thumbnail.save(f"design_{self.pk}_thumb.jpg", content, save=False)
                    super().save(update_fields=['thumbnail'])
        except Exception as e:
            # اگر تولید thumbnail خطا داد، ادامه بده (اختیاری است)
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"خطا در تولید thumbnail برای design {self.pk}: {str(e)}")

        # تولید خودکار فایل لیزر از SVG اگر نیست
        try:
            if (self.svg_file or self.vector_file) and not self.laser_file:
                if process_laser_file(self):
                    super().save(update_fields=['laser_file'])
        except Exception as e:
            # اگر تولید laser file خطا داد، ادامه بده (اختیاری است)
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"خطا در تولید laser file برای design {self.pk}: {str(e)}")

    # ==== ابزار کمکی برای Batch Upload از Zip یا لیست فایل ====
    @classmethod
    def bulk_create_from_files(cls, files, *, created_by=None, designer=None,
                               family=None, category_ids=None, tag_ids=None,
                               default_status='pending', design_kind=None):
        """
        files: list of UploadedFile یا یک فایل zip (UploadedFile)
        family: Family instance یا None
        design_kind: نوع طرح (اختیاری): benook, flower, half_flower, tool, tek, darzi
        Returns: (created_list, errors_dict)
        """
        created = []
        errors = {}  # Dictionary to store errors for each file

        def _make_design_from_file(name: str, content: bytes):
            try:
                import logging
                logger = logging.getLogger(__name__)
                
                ext = Path(name).suffix.lower().strip('.')
                logger.info(f"Processing file: {name}, extension: '{ext}', design_kind: {design_kind}, content size: {len(content)} bytes")
                
                # اگر extension خالی است، سعی کن از نام فایل استخراج کن
                if not ext and '.' in name:
                    ext = name.split('.')[-1].lower()
                    logger.info(f"Extension extracted from filename: '{ext}'")
                
                # اگر هنوز extension نداریم، خطا بده
                if not ext:
                    logger.error(f"No extension found for file: {name}")
                    return None
                
                # بررسی اینکه designer و created_by وجود دارند
                if not designer:
                    logger.error(f"Designer is None for file {name}!")
                    return None
                
                design_kwargs = dict(created_by=created_by, designer=designer, status=default_status)
                
                # اضافه کردن design_kind اگر ارائه شده باشد و معتبر باشد
                if design_kind and design_kind in [choice[0] for choice in cls.DESIGN_KIND_CHOICES]:
                    design_kwargs['design_kind'] = design_kind
                    logger.info(f"Setting design_kind to {design_kind}")

                # محاسبه file_hash از محتوای فایل
                try:
                    file_hash = hashlib.sha256(content).hexdigest()
                    logger.info(f"Calculated file_hash for {name}: {file_hash[:16]}...")
                    
                    # بررسی وجود design با همین file_hash
                    existing_design = cls.objects.filter(file_hash=file_hash).first()
                    if existing_design:
                        logger.info(f"Design with file_hash {file_hash[:16]}... already exists (ID: {existing_design.id}). Skipping duplicate file: {name}")
                        return existing_design
                    
                    design_kwargs['file_hash'] = file_hash
                except Exception as e:
                    logger.warning(f"Failed to calculate file_hash for {name}: {str(e)}")

                # تشخیص نوع
                if ext in ['svg', 'ai', 'eps', 'pdf']:
                    logger.info(f"Creating vector design for {name}")
                    d = cls.objects.create(**design_kwargs, design_type='vector')
                    logger.info(f"Design created with ID: {d.id}")
                    # برای فایل‌های SVG از svg_file استفاده کن، برای بقیه از vector_file
                    if ext == 'svg':
                        d.svg_file.save(name, ContentFile(content), save=True)
                        logger.info(f"SVG file saved for design {d.id}")
                    else:
                        d.vector_file.save(name, ContentFile(content), save=True)
                        logger.info(f"Vector file saved for design {d.id}")
                elif ext in ['png', 'jpg', 'jpeg', 'webp']:
                    d = cls.objects.create(**design_kwargs, design_type='image')
                    d.image_file.save(name, ContentFile(content), save=True)
                elif ext in ['dxf', 'plt']:
                    d = cls.objects.create(**design_kwargs, design_type='combined')
                    d.laser_file.save(name, ContentFile(content), save=True)
                else:
                    # عبور از فایل‌های نامعتبر
                    logger.warning(f"Unsupported file extension '{ext}' for file: {name}. Supported: svg, ai, eps, pdf, png, jpg, jpeg, webp, dxf, plt")
                    return None

                # اتصال دسته/تگ/خانواده
                if category_ids:
                    d.categories.set(category_ids)
                if tag_ids:
                    d.tags.set(tag_ids)
                
                # اگر family وجود دارد، آن را اضافه کن
                # اگر family وجود ندارد اما design_kind برابر 'flower' است، یک خانواده جدید ایجاد کن
                if family:
                    DesignFamily.objects.get_or_create(design=d, family=family)
                elif design_kind == 'flower':
                    # برای گل‌ها، یک خانواده جدید بر اساس نام فایل ایجاد کن
                    from django.utils.text import slugify
                    family_name = Path(name).stem[:255]  # نام فایل بدون extension
                    logger.info(f"Creating family for flower design: {family_name} (design_id: {d.id})")
                    try:
                        # سعی کن خانواده را پیدا کن یا ایجاد کن
                        new_family, family_created = Family.objects.get_or_create(
                            name=family_name,
                            defaults={'slug': slugify(family_name)}
                        )
                        logger.info(f"Family '{family_name}' {'created' if family_created else 'found'} (family_id: {new_family.id})")
                        
                        # اتصال design به family
                        df, df_created = DesignFamily.objects.get_or_create(design=d, family=new_family)
                        logger.info(f"Design {d.id} {'connected to' if df_created else 'already connected to'} family {new_family.id}")
                    except Exception as e:
                        logger.error(f"Failed to create/connect family for design {d.id}: {str(e)}", exc_info=True)

                # عنوان پیشنهادی
                title_guess = Path(name).stem[:255]
                if not d.title:
                    d.title = title_guess
                    d.save(update_fields=['title'])
                
                # نتیجه را برگردان (به created در حلقه اصلی اضافه می‌شود)
                return d
            except Exception as e:
                # لاگ کردن خطا و ادامه با فایل بعدی
                import logging
                import traceback
                logger = logging.getLogger(__name__)
                error_msg = str(e)
                error_trace = traceback.format_exc()
                logger.error(f"خطا در پردازش فایل {name}: {error_msg}", exc_info=True)
                # Store error for this file
                errors[name] = {
                    'error': error_msg,
                    'traceback': error_trace if settings.DEBUG else None
                }
                return None

        # اگر فایل zip است، از آن استخراج کن
        if len(files) == 1 and isinstance(files[0], (io.BytesIO,)) is False and Path(files[0].name).suffix.lower() == '.zip':
            uploaded = files[0]
            zip_data = uploaded.read()
            with zipfile.ZipFile(io.BytesIO(zip_data)) as z:
                for member in z.infolist():
                    if member.is_dir(): 
                        continue
                    with z.open(member) as f:
                        result = _make_design_from_file(member.filename, f.read())
                        if result:
                            created.append(result)
                        else:
                            if member.filename not in errors:
                                errors[member.filename] = {'error': 'Unknown error: _make_design_from_file returned None'}
        else:
            # لیست معمولی فایل‌ها
            import logging
            logger = logging.getLogger(__name__)
            logger.info(f"Processing {len(files)} regular files (not zip)")
            
            for uf in files:
                try:
                    # بررسی نام فایل
                    file_name = getattr(uf, 'name', None) or getattr(uf, 'filename', None) or 'unknown'
                    logger.info(f"Processing file: {file_name}, type: {type(uf)}")
                    
                    # خواندن محتوای فایل
                    content = uf.read()
                    logger.info(f"File {file_name} read successfully, size: {len(content)} bytes")
                    
                    # بازگشت pointer به ابتدای فایل (برای استفاده‌های بعدی)
                    uf.seek(0)
                    
                    result = _make_design_from_file(file_name, content)
                    if result:
                        logger.info(f"Design created successfully for {file_name}, ID: {result.id}")
                        created.append(result)
                    else:
                        logger.warning(f"No design created for {file_name} (returned None)")
                        # Store error if not already stored
                        if file_name not in errors:
                            errors[file_name] = {'error': 'Unknown error: _make_design_from_file returned None'}
                except Exception as e:
                    import logging
                    import traceback
                    logger = logging.getLogger(__name__)
                    file_name = getattr(uf, 'name', None) or getattr(uf, 'filename', None) or 'unknown'
                    error_msg = str(e)
                    logger.error(f"خطا در خواندن فایل {file_name}: {error_msg}", exc_info=True)
                    errors[file_name] = {
                        'error': error_msg,
                        'traceback': traceback.format_exc() if settings.DEBUG else None
                    }
                    continue

        return created, errors


class DesignFamily(models.Model):
    design = models.ForeignKey(Design, on_delete=models.CASCADE, related_name='design_families')
    family = models.ForeignKey(Family, on_delete=models.CASCADE, related_name='design_families')
    position = models.PositiveIntegerField(default=0)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('design','family')
        verbose_name = _("طرح-خانواده")
        verbose_name_plural = _("طرح-خانواده‌ها")

    def __str__(self):
        return f"{self.design.title} - {self.family.name}"