from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    OrderViewSet, OrderSectionViewSet, OrderSectionSizeViewSet,
    PrintLocationViewSet
)
from .file_views import (
    SecureFileAPIView, FileUploadAPIView, FilePreviewAPIView
)

router = DefaultRouter()
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'print-locations', PrintLocationViewSet, basename='print-location')

# Nested routes for order sections
order_sections_router = DefaultRouter()
order_sections_router.register(r'sections', OrderSectionViewSet, basename='order-sections')

# Nested routes for section sizes
section_sizes_router = DefaultRouter()
section_sizes_router.register(r'sizes', OrderSectionSizeViewSet, basename='section-sizes')

urlpatterns = [
    path('', include(router.urls)),
    path('orders/<int:order_pk>/', include(order_sections_router.urls)),
    path('orders/<int:order_pk>/sections/<int:section_pk>/', include(section_sizes_router.urls)),
    
    # File management URLs
    path('files/download/<path:file_path>/', SecureFileAPIView.as_view(), name='secure-file-download'),
    path('files/preview/<path:file_path>/', FilePreviewAPIView.as_view(), name='file-preview'),
    path('files/upload/<int:order_id>/<str:file_type>/', FileUploadAPIView.as_view(), name='file-upload'),
]