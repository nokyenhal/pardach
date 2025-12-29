"""
URLهای سیستم تحلیل‌ها
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    MetricViewSet, MetricValueViewSet, DashboardViewSet, WidgetViewSet,
    AlertViewSet, AlertTriggerViewSet, AnalyticsEventViewSet,
    AnalyticsSessionViewSet, AnalyticsStatsViewSet
)

router = DefaultRouter()
router.register(r'metrics', MetricViewSet, basename='metric')
router.register(r'metric-values', MetricValueViewSet, basename='metric-value')
router.register(r'dashboards', DashboardViewSet, basename='dashboard')
router.register(r'widgets', WidgetViewSet, basename='widget')
router.register(r'alerts', AlertViewSet, basename='alert')
router.register(r'alert-triggers', AlertTriggerViewSet, basename='alert-trigger')
router.register(r'events', AnalyticsEventViewSet, basename='analytics-event')
router.register(r'sessions', AnalyticsSessionViewSet, basename='analytics-session')
router.register(r'stats', AnalyticsStatsViewSet, basename='analytics-stats')

urlpatterns = [
    path('', include(router.urls)),
]
