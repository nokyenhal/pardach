"""
URLs برای کارگاه و اپراتور
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WorkOrderViewSet, TaskViewSet, WorkshopViewSet, CustomerViewSet

router = DefaultRouter()
router.register(r'work-orders', WorkOrderViewSet, basename='work-order')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'workshops', WorkshopViewSet, basename='workshop')
router.register(r'customers', CustomerViewSet, basename='customer')

urlpatterns = [
    path('', include(router.urls)),
]