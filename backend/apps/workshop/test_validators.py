# apps/workshop/test_validators.py
from django.test import TestCase
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model

from .models import (
    Business, BusinessUser, Workshop, WorkOrder, PrintProcess, Task
)
from .validators import (
    validate_process_sequence, validate_stage_assignment, 
    validate_work_order_notes, validate_process_meta, validate_task_meta
)

User = get_user_model()


class ProcessSequenceValidationTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="testpass123"
        )
        self.workshop = Workshop.objects.create(
            name="کارگاه اصلی",
            code="main-workshop"
        )
        self.work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="sublimation",
            title="سفارش سابلیمیشن",
            created_by=self.user
        )

    def test_heat_press_requires_paper_print(self):
        """پرس حرارتی فقط بعد از چاپ روی کاغذ مجاز است"""
        with self.assertRaises(ValidationError) as context:
            validate_process_sequence(self.work_order, 'heat_press', 1)
        
        self.assertIn('پرس حرارتی فقط بعد از تکمیل چاپ روی کاغذ', str(context.exception))

    def test_heat_press_allowed_after_paper_print(self):
        """پرس حرارتی بعد از چاپ روی کاغذ مجاز است"""
        # Create completed paper_print process
        PrintProcess.objects.create(
            work_order=self.work_order,
            stage='paper_print',
            status='completed',
            order_index=1
        )
        
        # Should not raise exception
        try:
            validate_process_sequence(self.work_order, 'heat_press', 2)
        except ValidationError:
            self.fail("validate_process_sequence raised ValidationError unexpectedly")

    def test_qc_requires_production_stage(self):
        """کنترل کیفیت باید بعد از حداقل یک مرحله تولید باشد"""
        with self.assertRaises(ValidationError) as context:
            validate_process_sequence(self.work_order, 'qc', 1)
        
        self.assertIn('کنترل کیفیت فقط بعد از تکمیل حداقل یک مرحله تولید', str(context.exception))

    def test_pack_requires_qc(self):
        """بسته‌بندی باید بعد از کنترل کیفیت باشد"""
        with self.assertRaises(ValidationError) as context:
            validate_process_sequence(self.work_order, 'pack', 1)
        
        self.assertIn('بسته‌بندی فقط بعد از تکمیل کنترل کیفیت', str(context.exception))


class StageAssignmentValidationTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="testpass123"
        )
        self.business = Business.objects.create(
            name="کارگاه چاپ پارس",
            code="pars-print"
        )

    def test_setdesign_requires_set_designer_role(self):
        """ست‌بندی باید به ست‌بندی‌کار تخصیص شود"""
        with self.assertRaises(ValidationError) as context:
            validate_stage_assignment('setdesign', self.user, self.business)
        
        self.assertIn('مرحله ست‌بندی فقط به ست‌بندی‌کار مجاز است', str(context.exception))

    def test_setdesign_allowed_with_set_designer_role(self):
        """ست‌بندی با نقش ست‌بندی‌کار مجاز است"""
        BusinessUser.objects.create(
            business=self.business,
            user=self.user,
            role='set_designer'
        )
        
        # Should not raise exception
        try:
            validate_stage_assignment('setdesign', self.user, self.business)
        except ValidationError:
            self.fail("validate_stage_assignment raised ValidationError unexpectedly")

    def test_print_requires_printer_role(self):
        """چاپ باید به چاپ‌کار تخصیص شود"""
        with self.assertRaises(ValidationError) as context:
            validate_stage_assignment('paper_print', self.user, self.business)
        
        self.assertIn('مرحله چاپ فقط به چاپ‌کار مجاز است', str(context.exception))

    def test_heat_press_requires_heat_press_operator_role(self):
        """پرس حرارتی باید به اپراتور پرس حرارتی تخصیص شود"""
        with self.assertRaises(ValidationError) as context:
            validate_stage_assignment('heat_press', self.user, self.business)
        
        self.assertIn('مرحله پرس حرارتی فقط به اپراتور پرس حرارتی مجاز است', str(context.exception))


class WorkOrderNotesValidationTest(TestCase):
    def test_valid_notes_structure(self):
        """ساختار معتبر notes"""
        notes = {
            "measurements": {"width": 60, "length": 100},
            "selections": [
                {"piece": "front", "designId": 123, "repeat": 3}
            ],
            "options": {"rekab": "inside"}
        }
        
        # Should not raise exception
        try:
            validate_work_order_notes(notes)
        except ValidationError:
            self.fail("validate_work_order_notes raised ValidationError unexpectedly")

    def test_missing_required_fields(self):
        """فیلدهای ضروری باید وجود داشته باشند"""
        notes = {
            "measurements": {"width": 60, "length": 100}
            # Missing selections and options
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_work_order_notes(notes)
        
        self.assertIn('فیلد selections در یادداشت‌ها ضروری است', str(context.exception))

    def test_invalid_rekab_value(self):
        """مقدار rekab باید inside یا outside باشد"""
        notes = {
            "measurements": {"width": 60, "length": 100},
            "selections": [
                {"piece": "front", "designId": 123, "repeat": 3}
            ],
            "options": {"rekab": "invalid_value"}
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_work_order_notes(notes)
        
        self.assertIn('مقدار rekab باید inside یا outside باشد', str(context.exception))

    def test_invalid_selections_structure(self):
        """ساختار selections باید معتبر باشد"""
        notes = {
            "measurements": {"width": 60, "length": 100},
            "selections": [
                {"piece": "front"}  # Missing designId
            ],
            "options": {"rekab": "inside"}
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_work_order_notes(notes)
        
        self.assertIn('فیلد designId در انتخاب ضروری است', str(context.exception))


class ProcessMetaValidationTest(TestCase):
    def test_paper_print_valid_meta(self):
        """پارامترهای معتبر چاپ روی کاغذ"""
        meta = {
            "paper_width_mm": 1050,
            "density": "high"
        }
        
        # Should not raise exception
        try:
            validate_process_meta(meta, 'paper_print')
        except ValidationError:
            self.fail("validate_process_meta raised ValidationError unexpectedly")

    def test_paper_print_invalid_width(self):
        """عرض کاغذ باید عدد مثبت باشد"""
        meta = {
            "paper_width_mm": -100,
            "density": "high"
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_process_meta(meta, 'paper_print')
        
        self.assertIn('عرض کاغذ باید عدد مثبت باشد', str(context.exception))

    def test_paper_print_invalid_density(self):
        """تراکم چاپ باید low، medium یا high باشد"""
        meta = {
            "paper_width_mm": 1050,
            "density": "invalid"
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_process_meta(meta, 'paper_print')
        
        self.assertIn('تراکم چاپ باید low، medium یا high باشد', str(context.exception))

    def test_heat_press_valid_meta(self):
        """پارامترهای معتبر پرس حرارتی"""
        meta = {
            "temperature": 180,
            "pressure": 2.5,
            "time_seconds": 30
        }
        
        # Should not raise exception
        try:
            validate_process_meta(meta, 'heat_press')
        except ValidationError:
            self.fail("validate_process_meta raised ValidationError unexpectedly")

    def test_heat_press_invalid_temperature(self):
        """دمای پرس باید بین 100 تا 300 درجه باشد"""
        meta = {
            "temperature": 50,  # Too low
            "pressure": 2.5,
            "time_seconds": 30
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_process_meta(meta, 'heat_press')
        
        self.assertIn('دمای پرس باید بین 100 تا 300 درجه باشد', str(context.exception))

    def test_laser_engrave_valid_meta(self):
        """پارامترهای معتبر حکاکی لیزری"""
        meta = {
            "power": 80,
            "speed": 1000
        }
        
        # Should not raise exception
        try:
            validate_process_meta(meta, 'laser_engrave')
        except ValidationError:
            self.fail("validate_process_meta raised ValidationError unexpectedly")

    def test_laser_engrave_invalid_power(self):
        """قدرت لیزر باید بین 0 تا 100 درصد باشد"""
        meta = {
            "power": 150,  # Too high
            "speed": 1000
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_process_meta(meta, 'laser_engrave')
        
        self.assertIn('قدرت لیزر باید بین 0 تا 100 درصد باشد', str(context.exception))


class TaskMetaValidationTest(TestCase):
    def test_manual_print_valid_meta(self):
        """پارامترهای معتبر چاپ دستی"""
        meta = {
            "ink_type": "water_based",
            "temperature": 180
        }
        
        # Should not raise exception
        try:
            validate_task_meta(meta, 'manual_print')
        except ValidationError:
            self.fail("validate_task_meta raised ValidationError unexpectedly")

    def test_manual_print_invalid_ink_type(self):
        """نوع جوهر باید معتبر باشد"""
        meta = {
            "ink_type": "invalid_type",
            "temperature": 180
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_task_meta(meta, 'manual_print')
        
        self.assertIn('نوع جوهر باید یکی از موارد زیر باشد', str(context.exception))

    def test_manual_print_invalid_temperature(self):
        """دمای چاپ باید بین 150 تا 200 درجه باشد"""
        meta = {
            "ink_type": "water_based",
            "temperature": 100  # Too low
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_task_meta(meta, 'manual_print')
        
        self.assertIn('دمای چاپ باید بین 150 تا 200 درجه باشد', str(context.exception))

    def test_qc_valid_meta(self):
        """پارامترهای معتبر کنترل کیفیت"""
        meta = {
            "passed": True,
            "defects": ["stain", "misalignment"]
        }
        
        # Should not raise exception
        try:
            validate_task_meta(meta, 'qc')
        except ValidationError:
            self.fail("validate_task_meta raised ValidationError unexpectedly")

    def test_qc_invalid_passed_type(self):
        """وضعیت تأیید باید boolean باشد"""
        meta = {
            "passed": "yes",  # Should be boolean
            "defects": []
        }
        
        with self.assertRaises(ValidationError) as context:
            validate_task_meta(meta, 'qc')
        
        self.assertIn('وضعیت تأیید باید true یا false باشد', str(context.exception))
