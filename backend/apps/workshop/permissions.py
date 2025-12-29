"""
مجوزهای کارگاه و اپراتور
"""
from rest_framework import permissions


class IsWorkshopOperator(permissions.BasePermission):
    """
    مجوز اپراتور کارگاه
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        # مدیران دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # بررسی عضویت در کارگاه
        from .models import WorkshopStaff
        return WorkshopStaff.objects.filter(
            user=request.user,
            is_active=True
        ).exists()


class IsWorkshopManager(permissions.BasePermission):
    """
    مجوز مدیر کارگاه
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        # مدیران دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # بررسی نقش مدیر کارگاه
        from .models import WorkshopStaff
        return WorkshopStaff.objects.filter(
            user=request.user,
            role='manager',
            is_active=True
        ).exists()


class IsWorkshopMember(permissions.BasePermission):
    """
    مجوز عضو کارگاه
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        # مدیران دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # بررسی عضویت در کارگاه
        from .models import WorkshopStaff
        return WorkshopStaff.objects.filter(
            user=request.user,
            is_active=True
        ).exists()
    
    def has_object_permission(self, request, view, obj):
        # بررسی دسترسی به شیء خاص
        if request.user.is_staff:
            return True
        
        # بررسی دسترسی به کارگاه
        if hasattr(obj, 'workshop'):
            from .models import WorkshopStaff
            return WorkshopStaff.objects.filter(
                user=request.user,
                workshop=obj.workshop,
                is_active=True
            ).exists()
        
        return False