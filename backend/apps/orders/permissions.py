from rest_framework import permissions


class IsOrderOwner(permissions.BasePermission):
    """دسترسی فقط برای صاحب سفارش"""
    
    def has_object_permission(self, request, view, obj):
        return obj.customer == request.user


class IsAssignedDesigner(permissions.BasePermission):
    """دسترسی فقط برای طراح اختصاص‌یافته"""
    
    def has_object_permission(self, request, view, obj):
        return obj.assigned_designer == request.user


class IsWorkshopOperator(permissions.BasePermission):
    """دسترسی فقط برای اپراتور کارگاه"""
    
    def has_object_permission(self, request, view, obj):
        if not hasattr(obj, 'business') or not obj.business:
            return False
        return request.user in obj.business.users.all()


class IsDesignerOrAdmin(permissions.BasePermission):
    """دسترسی برای طراح یا ادمین"""
    
    def has_permission(self, request, view):
        return request.user.has_role('set_designer') or request.user.has_role('admin')


class IsWorkshopOperatorOrAdmin(permissions.BasePermission):
    """دسترسی برای اپراتور کارگاه یا ادمین"""
    
    def has_permission(self, request, view):
        return request.user.has_role('workshop_operator') or request.user.has_role('admin')
