# apps/workshop/test_models.py
from django.test import TestCase
from django.contrib.auth import get_user_model
from datetime import date, timedelta

from .models import (
    Business, BusinessUser, Workshop, WorkshopStaff, WorkOrder, 
    PrintProcess, Task, TaskFile, TaskReport
)

User = get_user_model()


class BusinessModelTest(TestCase):
    def setUp(self):
        self.business = Business.objects.create(
            name="کارگاه چاپ پارس",
            code="pars-print",
            description="کارگاه تخصصی چاپ و سابلیمیشن",
            address="تهران، خیابان ولیعصر",
            phone="02112345678",
            email="info@parsprint.com"
        )

    def test_business_creation(self):
        self.assertEqual(self.business.name, "کارگاه چاپ پارس")
        self.assertEqual(self.business.code, "pars-print")
        self.assertTrue(self.business.is_active)

    def test_business_str(self):
        expected = "کارگاه چاپ پارس (pars-print)"
        self.assertEqual(str(self.business), expected)


class BusinessUserModelTest(TestCase):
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
        self.business_user = BusinessUser.objects.create(
            business=self.business,
            user=self.user,
            role="set_designer",
            payment_type="percent",
            payment_rate=15.0
        )

    def test_business_user_creation(self):
        self.assertEqual(self.business_user.role, "set_designer")
        self.assertEqual(self.business_user.payment_type, "percent")
        self.assertEqual(self.business_user.payment_rate, 15.0)
        self.assertTrue(self.business_user.is_active)

    def test_business_user_str(self):
        expected = f"{self.user} @ {self.business} [ست‌بندی‌کار]"
        self.assertEqual(str(self.business_user), expected)


class WorkOrderModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="customer",
            email="customer@example.com",
            password="testpass123"
        )
        self.business = Business.objects.create(
            name="کارگاه چاپ پارس",
            code="pars-print"
        )
        self.workshop = Workshop.objects.create(
            name="کارگاه اصلی",
            code="main-workshop"
        )
        self.work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            customer=self.user,
            business_customer=self.business,
            order_type="sublimation",
            title="سفارش چاپ تیشرت",
            priority=50,
            due_date=date.today() + timedelta(days=7),
            notes={
                "measurements": {"width": 60, "length": 100},
                "selections": [
                    {"piece": "front", "designId": 123, "repeat": 3}
                ],
                "options": {"rekab": "inside"}
            }
        )

    def test_work_order_creation(self):
        self.assertEqual(self.work_order.order_type, "sublimation")
        self.assertEqual(self.work_order.customer, self.user)
        self.assertEqual(self.work_order.business_customer, self.business)
        self.assertEqual(self.work_order.priority, 50)
        self.assertIn("measurements", self.work_order.notes)
        self.assertIn("selections", self.work_order.notes)
        self.assertIn("options", self.work_order.notes)

    def test_work_order_str(self):
        expected = f"WO#{self.work_order.id} [queued]"
        self.assertEqual(str(self.work_order), expected)


class PrintProcessModelTest(TestCase):
    def setUp(self):
        self.workshop = Workshop.objects.create(
            name="کارگاه اصلی",
            code="main-workshop"
        )
        self.work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="sublimation",
            title="سفارش چاپ تیشرت"
        )
        self.business = Business.objects.create(
            name="کارگاه چاپ پارس",
            code="pars-print"
        )
        self.user = User.objects.create_user(
            username="operator",
            email="operator@example.com",
            password="testpass123"
        )
        self.process = PrintProcess.objects.create(
            work_order=self.work_order,
            stage="paper_print",
            business_responsible=self.business,
            assigned_to=self.user,
            order_index=1,
            meta={"paper_width_mm": 1050, "density": "high"}
        )

    def test_print_process_creation(self):
        self.assertEqual(self.process.stage, "paper_print")
        self.assertEqual(self.process.business_responsible, self.business)
        self.assertEqual(self.process.assigned_to, self.user)
        self.assertEqual(self.process.status, "pending")
        self.assertIn("paper_width_mm", self.process.meta)
        self.assertEqual(self.process.meta["density"], "high")

    def test_print_process_str(self):
        expected = f"{self.work_order} - چاپ روی کاغذ [در انتظار]"
        self.assertEqual(str(self.process), expected)


class TaskModelTest(TestCase):
    def setUp(self):
        self.workshop = Workshop.objects.create(
            name="کارگاه اصلی",
            code="main-workshop"
        )
        self.work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="print",
            title="سفارش چاپ"
        )
        self.workshop_staff = WorkshopStaff.objects.create(
            workshop=self.workshop,
            user=User.objects.create_user(
                username="staff",
                email="staff@example.com",
                password="testpass123"
            ),
            role="operator"
        )
        self.task = Task.objects.create(
            work_order=self.work_order,
            name="چاپ تیشرت",
            stage="manual_print",
            assigned_to=self.workshop_staff,
            order_index=1,
            meta={"ink_type": "water_based", "temperature": 180}
        )

    def test_task_creation(self):
        self.assertEqual(self.task.stage, "manual_print")
        self.assertEqual(self.task.assigned_to, self.workshop_staff)
        self.assertEqual(self.task.status, "todo")
        self.assertIn("ink_type", self.task.meta)
        self.assertEqual(self.task.meta["temperature"], 180)

    def test_task_str(self):
        expected = f"Task#{self.task.id}: چاپ تیشرت [todo]"
        self.assertEqual(str(self.task), expected)
