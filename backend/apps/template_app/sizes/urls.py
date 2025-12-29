# apps/template_app/sizes/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'size-categories', views.SizeCategoryViewSet, basename='size-category')
router.register(r'size-validation-rules', views.SizeValidationRuleViewSet, basename='size-validation-rule')
router.register(r'size-presets', views.SizePresetViewSet, basename='size-preset')
router.register(r'size-templates', views.SizeTemplateViewSet, basename='size-template')
router.register(r'size-measurements', views.SizeMeasurementViewSet, basename='size-measurement')

urlpatterns = [
    path('', include(router.urls)),
]
