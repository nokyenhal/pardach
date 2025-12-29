from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import Order

User = get_user_model()


class OrderModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
    
    def test_order_creation(self):
        order = Order.objects.create(
            customer=self.user,
            status='draft'
        )
        self.assertEqual(order.customer, self.user)
        self.assertEqual(order.status, 'draft')
        self.assertIsNotNone(order.created_at)
