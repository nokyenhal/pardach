"""
URL های احراز هویت و مدیریت کاربران
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'roles', views.RoleViewSet, basename='role')
router.register(r'access-logs', views.AccessLogViewSet, basename='accesslog')

urlpatterns = [
    # احراز هویت
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('token/refresh/', views.TokenRefreshView.as_view(), name='token_refresh'),
    
    # پروفایل
    path('profile/', views.ProfileView.as_view(), name='profile'),
    
    # کسب‌وکارها
    path('businesses/my_businesses/', views.MyBusinessesView.as_view(), name='my_businesses'),
    
    # Router URLs
    path('', include(router.urls)),
]