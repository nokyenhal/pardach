# apps/authentication/advanced_urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import advanced_views

router = DefaultRouter()
router.register('permission-templates', advanced_views.PermissionTemplateViewSet, basename='permission-templates')
router.register('business-roles', advanced_views.BusinessRoleViewSet, basename='business-roles')
router.register('user-business-roles', advanced_views.UserBusinessRoleViewSet, basename='user-business-roles')
router.register('workshop-roles', advanced_views.WorkshopRoleViewSet, basename='workshop-roles')
router.register('user-workshop-roles', advanced_views.UserWorkshopRoleViewSet, basename='user-workshop-roles')
router.register('user-contexts', advanced_views.UserContextViewSet, basename='user-contexts')
router.register('users-with-context', advanced_views.UserWithContextViewSet, basename='users-with-context')
router.register('businesses-with-roles', advanced_views.BusinessWithRolesViewSet, basename='businesses-with-roles')
router.register('workshops-with-roles', advanced_views.WorkshopWithRolesViewSet, basename='workshops-with-roles')
router.register('permission-rules', advanced_views.PermissionRuleViewSet, basename='permission-rules')

urlpatterns = [
    path('advanced/', include(router.urls)),
]
