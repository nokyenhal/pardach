"""
URLهای سیستم گزارش‌گیری
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ReportViewSet, ReportTemplateViewSet, ReportScheduleViewSet,
    ReportAccessViewSet, ReportShareViewSet, ReportLogViewSet
)

router = DefaultRouter()
router.register(r'reports', ReportViewSet, basename='report')
router.register(r'templates', ReportTemplateViewSet, basename='report-template')
router.register(r'schedules', ReportScheduleViewSet, basename='report-schedule')
router.register(r'accesses', ReportAccessViewSet, basename='report-access')
router.register(r'shares', ReportShareViewSet, basename='report-share')
router.register(r'logs', ReportLogViewSet, basename='report-log')

urlpatterns = [
    path('', include(router.urls)),
]
