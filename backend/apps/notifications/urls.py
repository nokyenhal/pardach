# apps/notifications/urls.py
from rest_framework.routers import DefaultRouter
from .views import NotificationViewSet, UserPreferenceViewSet, NotificationTemplateViewSet, DeviceViewSet, MessengerEndpointViewSet

router = DefaultRouter()
router.register(r"notifications", NotificationViewSet, basename="notifications")
router.register(r"preferences", UserPreferenceViewSet, basename="notification-preferences")
router.register(r"templates", NotificationTemplateViewSet, basename="notification-templates")
router.register(r"devices", DeviceViewSet, basename="notification-devices")
router.register(r"messengers", MessengerEndpointViewSet, basename="messenger-endpoints")

urlpatterns = router.urls
