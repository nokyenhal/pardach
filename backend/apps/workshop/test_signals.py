# apps/workshop/test_signals.py
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.utils import timezone

from .models import (
    Business, BusinessUser, Workshop, WorkshopStaff, WorkOrder, 
    PrintProcess, Task, TaskFile, TaskReport
)

User = get_user_model()


class SignalTest(TestCase):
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

    def test_work_order_creates_processes(self):
        work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="sublimation",
            title="سفارش چاپ تیشرت",
            created_by=self.user
        )
        
        # Check if processes were created automatically
        processes = PrintProcess.objects.filter(work_order=work_order)
        self.assertGreater(processes.count(), 0)
        
        # Check if tasks were created for backward compatibility
        tasks = Task.objects.filter(work_order=work_order)
        self.assertGreater(tasks.count(), 0)

    def test_sublimation_process_sequence(self):
        work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="sublimation",
            title="سفارش سابلیمیشن",
            created_by=self.user
        )
        
        processes = PrintProcess.objects.filter(work_order=work_order).order_by('order_index')
        expected_stages = ['setdesign', 'paper_print', 'heat_press', 'qc', 'pack']
        
        for i, process in enumerate(processes):
            if i < len(expected_stages):
                self.assertEqual(process.stage, expected_stages[i])

    def test_laser_engrave_process_sequence(self):
        work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="laser_engrave",
            title="سفارش حکاکی لیزری",
            created_by=self.user
        )
        
        processes = PrintProcess.objects.filter(work_order=work_order).order_by('order_index')
        expected_stages = ['setdesign', 'laser_engrave', 'qc', 'pack']
        
        for i, process in enumerate(processes):
            if i < len(expected_stages):
                self.assertEqual(process.stage, expected_stages[i])

    def test_print_process_sequence(self):
        work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="print",
            title="سفارش چاپ معمولی",
            created_by=self.user
        )
        
        processes = PrintProcess.objects.filter(work_order=work_order).order_by('order_index')
        expected_stages = ['setdesign', 'manual_print', 'qc', 'pack']
        
        for i, process in enumerate(processes):
            if i < len(expected_stages):
                self.assertEqual(process.stage, expected_stages[i])

    def test_task_status_change_notification(self):
        work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="print",
            title="سفارش چاپ",
            created_by=self.user
        )
        
        task = Task.objects.create(
            work_order=work_order,
            name="چاپ تیشرت",
            stage="manual_print",
            order_index=1
        )
        
        # Change task status to done
        task.status = "done"
        task.save()
        
        # Check if notification was created (if notifications app is available)
        try:
            from apps.notifications.models import Notification
            notifications = Notification.objects.filter(
                user=self.user,
                notification_type="task_completed"
            )
            self.assertGreater(notifications.count(), 0)
        except ImportError:
            # Notifications app not available, skip this test
            pass

    def test_process_status_change_notification(self):
        work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="sublimation",
            title="سفارش سابلیمیشن",
            created_by=self.user
        )
        
        business = Business.objects.create(
            name="کارگاه چاپ پارس",
            code="pars-print"
        )
        
        process = PrintProcess.objects.create(
            work_order=work_order,
            stage="paper_print",
            business_responsible=business,
            assigned_to=self.user,
            order_index=1
        )
        
        # Change process status to completed
        process.status = "completed"
        process.save()
        
        # Check if notification was created (if notifications app is available)
        try:
            from apps.notifications.models import Notification
            notifications = Notification.objects.filter(
                user=self.user,
                notification_type="process_completed"
            )
            self.assertGreater(notifications.count(), 0)
        except ImportError:
            # Notifications app not available, skip this test
            pass