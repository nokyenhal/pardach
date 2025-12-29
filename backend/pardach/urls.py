"""
URL configuration for pardach project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView
from . import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path('api/persian-date/', views.PersianDateAPIView.as_view(), name='persian_date_api'),
    path('api/auth/', include('apps.authentication.urls')),
    path('api/auth/', include('apps.authentication.advanced_urls')),
    path('api/designs/', include('apps.designs.urls')),  # Fixed: Added 'designs' prefix
    path('api/templates/', include('apps.template_app.urls')),  # Fixed: Added 'templates' prefix
    path('api/orders/', include('apps.orders.urls')),  # Fixed: Added 'orders' prefix
    path('api/workshop/', include('apps.workshop.urls')),  # Fixed: Added 'workshop' prefix
    path('api/customers/', include('apps.workshop.urls')),  # Add customers endpoint (using workshop app)
    # Note: These apps have resource name conflicts, so we use app-specific prefixes
    path('api/notifications/', include('apps.notifications.urls')),  # Notifications app
    path('api/communication/', include('apps.communication.urls')),  # Communication app (conflict: 'templates', 'messages')
    path('api/payments/', include('apps.payments.urls')),  # Payments app (conflict: 'reports')
    path('api/reporting/', include('apps.reporting.urls')),  # Reporting app (conflict: 'templates', 'reports')
    path('api/analytics/', include('apps.analytics.urls')),  # Analytics app
    
    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
