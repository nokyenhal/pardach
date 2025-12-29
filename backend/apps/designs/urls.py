from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TagViewSet, DesignCategoryViewSet, FamilyViewSet, DesignViewSet

app_name = 'designs'
router = DefaultRouter()
router.register(r'tags', TagViewSet, basename='tag')
router.register(r'categories', DesignCategoryViewSet, basename='category')
router.register(r'families', FamilyViewSet, basename='family')
router.register(r'designs', DesignViewSet, basename='design')  # Added 'designs' prefix for frontend compatibility

urlpatterns = [
    path('', include(router.urls)),
]
