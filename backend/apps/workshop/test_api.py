# apps/workshop/test_api.py
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from datetime import date, timedelta

from .models import (
    Business, BusinessUser, Workshop, WorkshopStaff, WorkOrder, 
    PrintProcess, Task, TaskFile, TaskReport
)

User = get_user_model()


class WorkOrderAPITest(APITestCase):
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
        self.workshop = Workshop.objects.create(
            name="کارگاه اصلی",
            code="main-workshop"
        )
        self.client.force_authenticate(user=self.user)

    def test_create_work_order(self):
        url = reverse('work-orders-list')
        data = {
            "workshop": self.workshop.id,
            "order_type": "sublimation",
            "customer": self.user.id,
            "business_customer": self.business.id,
            "title": "سفارش چاپ تیشرت",
            "priority": 50,
            "due_date": (date.today() + timedelta(days=7)).isoformat(),
            "notes": {
                "measurements": {"width": 60, "length": 100},
                "selections": [
                    {"piece": "front", "designId": 123, "repeat": 3}
                ],
                "options": {"rekab": "inside"}
            }
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(WorkOrder.objects.count(), 1)
        
        work_order = WorkOrder.objects.first()
        self.assertEqual(work_order.order_type, "sublimation")
        self.assertEqual(work_order.customer, self.user)
        self.assertEqual(work_order.business_customer, self.business)

    def test_get_work_order_with_processes(self):
        work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="sublimation",
            title="سفارش چاپ تیشرت",
            created_by=self.user
        )
        
        # Create processes (should be created automatically by signals)
        PrintProcess.objects.create(
            work_order=work_order,
            stage="setdesign",
            order_index=1
        )
        PrintProcess.objects.create(
            work_order=work_order,
            stage="paper_print",
            order_index=2
        )
        
        url = reverse('work-orders-detail', kwargs={'pk': work_order.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('processes', response.data)
        self.assertEqual(len(response.data['processes']), 2)


class PrintProcessAPITest(APITestCase):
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
        self.workshop = Workshop.objects.create(
            name="کارگاه اصلی",
            code="main-workshop"
        )
        self.work_order = WorkOrder.objects.create(
            workshop=self.workshop,
            order_type="sublimation",
            title="سفارش چاپ تیشرت",
            created_by=self.user
        )
        self.client.force_authenticate(user=self.user)

    def test_create_print_process(self):
        url = reverse('processes-list')
        data = {
            "work_order": self.work_order.id,
            "stage": "paper_print",
            "business_responsible": self.business.id,
            "assigned_to": self.user.id,
            "order_index": 1,
            "meta": {"paper_width_mm": 1050, "density": "high"}
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PrintProcess.objects.count(), 1)
        
        process = PrintProcess.objects.first()
        self.assertEqual(process.stage, "paper_print")
        self.assertEqual(process.business_responsible, self.business)
        self.assertEqual(process.assigned_to, self.user)

    def test_start_process(self):
        process = PrintProcess.objects.create(
            work_order=self.work_order,
            stage="paper_print",
            business_responsible=self.business,
            assigned_to=self.user,
            order_index=1
        )
        
        url = reverse('processes-start', kwargs={'pk': process.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        process.refresh_from_db()
        self.assertEqual(process.status, "in_progress")
        self.assertIsNotNone(process.started_at)

    def test_complete_process(self):
        process = PrintProcess.objects.create(
            work_order=self.work_order,
            stage="paper_print",
            business_responsible=self.business,
            assigned_to=self.user,
            order_index=1,
            status="in_progress"
        )
        
        url = reverse('processes-complete', kwargs={'pk': process.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        process.refresh_from_db()
        self.assertEqual(process.status, "completed")
        self.assertIsNotNone(process.completed_at)


class TaskAPITest(APITestCase):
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
            order_type="print",
            title="سفارش چاپ",
            created_by=self.user
        )
        self.workshop_staff = WorkshopStaff.objects.create(
            workshop=self.workshop,
            user=self.user,
            role="operator"
        )
        self.client.force_authenticate(user=self.user)

    def test_create_task(self):
        url = reverse('tasks-list')
        data = {
            "work_order": self.work_order.id,
            "name": "چاپ تیشرت",
            "stage": "manual_print",
            "assigned_to": self.workshop_staff.id,
            "order_index": 1,
            "meta": {"ink_type": "water_based", "temperature": 180}
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Task.objects.count(), 1)
        
        task = Task.objects.first()
        self.assertEqual(task.stage, "manual_print")
        self.assertEqual(task.assigned_to, self.workshop_staff)

    def test_begin_task(self):
        task = Task.objects.create(
            work_order=self.work_order,
            name="چاپ تیشرت",
            stage="manual_print",
            assigned_to=self.workshop_staff,
            order_index=1
        )
        
        url = reverse('tasks-begin', kwargs={'pk': task.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        task.refresh_from_db()
        self.assertEqual(task.status, "doing")
        self.assertIsNotNone(task.started_at)

    def test_complete_task(self):
        task = Task.objects.create(
            work_order=self.work_order,
            name="چاپ تیشرت",
            stage="manual_print",
            assigned_to=self.workshop_staff,
            order_index=1,
            status="doing"
        )
        
        url = reverse('tasks-done', kwargs={'pk': task.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        task.refresh_from_db()
        self.assertEqual(task.status, "done")
        self.assertIsNotNone(task.finished_at)
