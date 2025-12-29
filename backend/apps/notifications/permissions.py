# apps/notifications/permissions.py
from rest_framework.permissions import BasePermission

class IsOwner(BasePermission):
    def has_object_permission(self, request, view, obj):
        return request.user.is_authenticated and getattr(obj, "user_id", None) == request.user.id

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated
