# apps/workshop/validators.py
from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _


def validate_process_sequence(work_order, stage, order_index):
    """
    اعتبارسنجی ترتیب مراحل چاپ
    """
    from .models import PrintProcess

    if stage == 'heat_press':
        # پرس حرارتی فقط بعد از چاپ روی کاغذ مجاز است
        paper_print_exists = PrintProcess.objects.filter(
            work_order=work_order,
            stage='paper_print',
            status='completed'
        ).exists()

        if not paper_print_exists:
            raise ValidationError(
                _('پرس حرارتی فقط بعد از تکمیل چاپ روی کاغذ مجاز است.')
            )

    elif stage == 'qc':
        # کنترل کیفیت باید بعد از حداقل یک مرحله تولید باشد
        production_stages = ['paper_print', 'heat_press', 'manual_print', 'laser_engrave']
        production_completed = PrintProcess.objects.filter(
            work_order=work_order,
            stage__in=production_stages,
            status='completed'
        ).exists()

        if not production_completed:
            raise ValidationError(
                _('کنترل کیفیت فقط بعد از تکمیل حداقل یک مرحله تولید مجاز است.')
            )

    elif stage == 'pack':
        # بسته‌بندی باید بعد از کنترل کیفیت باشد
        qc_completed = PrintProcess.objects.filter(
            work_order=work_order,
            stage='qc',
            status='completed'
        ).exists()

        if not qc_completed:
            raise ValidationError(
                _('بسته‌بندی فقط بعد از تکمیل کنترل کیفیت مجاز است.')
            )


def validate_stage_assignment(stage, assigned_to, business_responsible):
    """
    اعتبارسنجی تخصیص مرحله به اپراتور مناسب
    """
    from .models import BusinessUser

    if stage == 'setdesign':
        # ست‌بندی باید به ست‌بندی‌کار یا بیزنس مربوط تخصیص شود
        if assigned_to:
            has_set_designer_role = BusinessUser.objects.filter(
                user=assigned_to,
                role='set_designer',
                is_active=True
            ).exists()

            if not has_set_designer_role:
                raise ValidationError(
                    _('مرحله ست‌بندی فقط به ست‌بندی‌کار مجاز است.')
                )

    elif stage in ['paper_print', 'manual_print']:
        # چاپ باید به چاپ‌کار تخصیص شود
        if assigned_to:
            has_printer_role = BusinessUser.objects.filter(
                user=assigned_to,
                role='printer',
                is_active=True
            ).exists()

            if not has_printer_role:
                raise ValidationError(
                    _('مرحله چاپ فقط به چاپ‌کار مجاز است.')
                )

    elif stage == 'heat_press':
        # پرس حرارتی باید به اپراتور پرس حرارتی تخصیص شود
        if assigned_to:
            has_heat_press_role = BusinessUser.objects.filter(
                user=assigned_to,
                role='heat_press_operator',
                is_active=True
            ).exists()

            if not has_heat_press_role:
                raise ValidationError(
                    _('مرحله پرس حرارتی فقط به اپراتور پرس حرارتی مجاز است.')
                )

    elif stage == 'laser_engrave':
        # حکاکی لیزری باید به اپراتور لیزر تخصیص شود
        if assigned_to:
            has_laser_role = BusinessUser.objects.filter(
                user=assigned_to,
                role='laser_operator',
                is_active=True
            ).exists()

            if not has_laser_role:
                raise ValidationError(
                    _('مرحله حکاکی لیزری فقط به اپراتور لیزر مجاز است.')
                )

    elif stage == 'qc':
        # کنترل کیفیت باید به بازرس کیفیت تخصیص شود
        if assigned_to:
            has_qc_role = BusinessUser.objects.filter(
                user=assigned_to,
                role='qc_inspector',
                is_active=True
            ).exists()

            if not has_qc_role:
                raise ValidationError(
                    _('مرحله کنترل کیفیت فقط به بازرس کیفیت مجاز است.')
                )

    elif stage == 'pack':
        # بسته‌بندی باید به بسته‌بندی‌کار تخصیص شود
        if assigned_to:
            has_packer_role = BusinessUser.objects.filter(
                user=assigned_to,
                role='packer',
                is_active=True
            ).exists()

            if not has_packer_role:
                raise ValidationError(
                    _('مرحله بسته‌بندی فقط به بسته‌بندی‌کار مجاز است.')
                )


def validate_work_order_notes(notes):
    """
    اعتبارسنجی ساختار notes در WorkOrder
    """
    if not isinstance(notes, dict):
        raise ValidationError(_('یادداشت‌ها باید به صورت JSON معتبر باشند.'))
    
    # بررسی وجود فیلدهای ضروری
    required_fields = ['measurements', 'selections', 'options']
    for field in required_fields:
        if field not in notes:
            raise ValidationError(
                _('فیلد {} در یادداشت‌ها ضروری است.').format(field)
            )
    
    # اعتبارسنجی measurements
    measurements = notes.get('measurements', {})
    if not isinstance(measurements, dict):
        raise ValidationError(_('اندازه‌ها باید به صورت دیکشنری باشند.'))
    
    # اعتبارسنجی selections
    selections = notes.get('selections', [])
    if not isinstance(selections, list):
        raise ValidationError(_('انتخاب‌ها باید به صورت لیست باشند.'))
    
    for selection in selections:
        if not isinstance(selection, dict):
            raise ValidationError(_('هر انتخاب باید به صورت دیکشنری باشد.'))
        
        required_selection_fields = ['piece', 'designId']
        for field in required_selection_fields:
            if field not in selection:
                raise ValidationError(
                    _('فیلد {} در انتخاب ضروری است.').format(field)
                )
    
    # اعتبارسنجی options
    options = notes.get('options', {})
    if not isinstance(options, dict):
        raise ValidationError(_('گزینه‌ها باید به صورت دیکشنری باشند.'))
    
    # بررسی گزینه rekab
    if 'rekab' in options:
        rekab_value = options['rekab']
        if rekab_value not in ['inside', 'outside']:
            raise ValidationError(
                _('مقدار rekab باید inside یا outside باشد.')
            )


def validate_process_meta(meta, stage):
    """
    اعتبارسنجی پارامترهای مرحله بر اساس نوع مرحله
    """
    if not isinstance(meta, dict):
        raise ValidationError(_('پارامترهای مرحله باید به صورت دیکشنری باشند.'))
    
    if stage == 'paper_print':
        # پارامترهای چاپ روی کاغذ
        if 'paper_width_mm' in meta:
            width = meta['paper_width_mm']
            if not isinstance(width, (int, float)) or width <= 0:
                raise ValidationError(
                    _('عرض کاغذ باید عدد مثبت باشد.')
                )
        
        if 'density' in meta:
            density = meta['density']
            if density not in ['low', 'medium', 'high']:
                raise ValidationError(
                    _('تراکم چاپ باید low، medium یا high باشد.')
                )
    
    elif stage == 'heat_press':
        # پارامترهای پرس حرارتی
        if 'temperature' in meta:
            temp = meta['temperature']
            if not isinstance(temp, (int, float)) or temp < 100 or temp > 300:
                raise ValidationError(
                    _('دمای پرس باید بین 100 تا 300 درجه باشد.')
                )
        
        if 'pressure' in meta:
            pressure = meta['pressure']
            if not isinstance(pressure, (int, float)) or pressure <= 0:
                raise ValidationError(
                    _('فشار پرس باید عدد مثبت باشد.')
                )
        
        if 'time_seconds' in meta:
            time_sec = meta['time_seconds']
            if not isinstance(time_sec, (int, float)) or time_sec <= 0:
                raise ValidationError(
                    _('زمان پرس باید عدد مثبت باشد.')
                )
    
    elif stage == 'laser_engrave':
        # پارامترهای حکاکی لیزری
        if 'power' in meta:
            power = meta['power']
            if not isinstance(power, (int, float)) or power <= 0 or power > 100:
                raise ValidationError(
                    _('قدرت لیزر باید بین 0 تا 100 درصد باشد.')
                )
        
        if 'speed' in meta:
            speed = meta['speed']
            if not isinstance(speed, (int, float)) or speed <= 0:
                raise ValidationError(
                    _('سرعت حکاکی باید عدد مثبت باشد.')
                )


def validate_task_meta(meta, stage):
    """
    اعتبارسنجی پارامترهای تسک بر اساس نوع مرحله
    """
    if not isinstance(meta, dict):
        raise ValidationError(_('پارامترهای تسک باید به صورت دیکشنری باشند.'))
    
    if stage == 'manual_print':
        # پارامترهای چاپ دستی
        if 'ink_type' in meta:
            ink_type = meta['ink_type']
            valid_ink_types = ['water_based', 'plastisol', 'discharge']
            if ink_type not in valid_ink_types:
                raise ValidationError(
                    _('نوع جوهر باید یکی از موارد زیر باشد: {}').format(
                        ', '.join(valid_ink_types)
                    )
                )
        
        if 'temperature' in meta:
            temp = meta['temperature']
            if not isinstance(temp, (int, float)) or temp < 150 or temp > 200:
                raise ValidationError(
                    _('دمای چاپ باید بین 150 تا 200 درجه باشد.')
                )
    
    elif stage == 'qc':
        # پارامترهای کنترل کیفیت
        if 'passed' in meta:
            passed = meta['passed']
            if not isinstance(passed, bool):
                raise ValidationError(
                    _('وضعیت تأیید باید true یا false باشد.')
                )
        
        if 'defects' in meta:
            defects = meta['defects']
            if not isinstance(defects, list):
                raise ValidationError(
                    _('لیست عیوب باید به صورت آرایه باشد.')
                )
