"""
کلاس‌های مجوز سفارشی برای کنترل دسترسی
"""

from rest_framework import permissions
from django.core.exceptions import PermissionDenied
from .models import CustomUser, Role, BusinessPermission


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    مجوز سفارشی که فقط به صاحب آبجکت اجازه ویرایش می‌دهد
    """
    
    def has_object_permission(self, request, view, obj):
        # مجوزهای خواندن برای همه کاربران احراز هویت شده
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # مجوزهای نوشتن فقط برای صاحب آبجکت
        return obj.owner == request.user


class IsBusinessOwner(permissions.BasePermission):
    """
    مجوز برای مدیران کارگاه چاپ
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        return request.user.has_role('business_owner') or request.user.is_superuser
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        
        if not request.user.has_role('business_owner'):
            return False
        
        # بررسی دسترسی به کسب‌وکار
        if hasattr(obj, 'business'):
            return request.user.can_access_business(obj.business)
        
        return True


class IsSetDesigner(permissions.BasePermission):
    """
    مجوز برای ست‌بندها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        return request.user.has_role('set_designer') or request.user.is_superuser
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        
        if not request.user.has_role('set_designer'):
            return False
        
        # بررسی دسترسی به سفارش تخصیص‌یافته
        if hasattr(obj, 'order'):
            return request.user.can_access_order(obj.order)
        
        return True


class IsCustomer(permissions.BasePermission):
    """
    مجوز برای مشتریان
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        return request.user.has_role('customer') or request.user.is_superuser
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        
        if not request.user.has_role('customer'):
            return False
        
        # مشتری فقط به سفارشات خودش دسترسی دارد
        if hasattr(obj, 'customer'):
            return obj.customer == request.user
        
        return True


class CanCreateOrders(permissions.BasePermission):
    """
    مجوز برای ایجاد سفارش
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        return request.user.current_role and request.user.current_role.can_create_orders


class CanAssignSetDesigners(permissions.BasePermission):
    """
    مجوز برای تخصیص ست‌بند
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        return request.user.current_role and request.user.current_role.can_assign_set_designers


class CanApproveSetDesigns(permissions.BasePermission):
    """
    مجوز برای تأیید ست‌بندی
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        return request.user.current_role and request.user.current_role.can_approve_set_designs


class CanManageTemplates(permissions.BasePermission):
    """
    مجوز برای مدیریت قالب‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        return request.user.current_role and request.user.current_role.can_manage_templates


class CanViewAllOrders(permissions.BasePermission):
    """
    مجوز برای مشاهده همه سفارش‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        return request.user.current_role and request.user.current_role.can_view_all_orders


class CanManageUsers(permissions.BasePermission):
    """
    مجوز برای مدیریت کاربران
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        return request.user.current_role and request.user.current_role.can_manage_users


class BusinessObjectPermission(permissions.BasePermission):
    """
    مجوز سطح کسب‌وکار برای آبجکت‌ها
    """
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        
        # بررسی دسترسی بر اساس نوع آبجکت
        if hasattr(obj, 'business'):
            return request.user.can_access_business(obj.business)
        
        if hasattr(obj, 'order') and hasattr(obj.order, 'business'):
            return request.user.can_access_business(obj.order.business)
        
        return False


class SetDesignPermission(permissions.BasePermission):
    """
    مجوز خاص برای ست‌بندی‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        # Admin و BusinessOwner می‌توانند همه ست‌بندی‌ها را ببینند
        if request.user.is_superuser or request.user.has_role('business_owner'):
            return True
        
        # SetDesigner فقط ست‌بندی‌های تخصیص‌یافته
        if request.user.has_role('set_designer'):
            return True
        
        # Customer فقط ست‌بندی‌های سفارشات خودش
        if request.user.has_role('customer'):
            return True
        
        return False
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        
        # بررسی دسترسی بر اساس نقش
        if request.user.has_role('business_owner'):
            return request.user.can_access_business(obj.order.business)
        
        if request.user.has_role('set_designer'):
            return obj.assigned_to == request.user
        
        if request.user.has_role('customer'):
            return obj.order.customer == request.user
        
        return False


class OrderPermission(permissions.BasePermission):
    """
    مجوز خاص برای سفارش‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        return True  # همه کاربران احراز هویت شده می‌توانند سفارش‌ها را ببینند
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        
        return request.user.can_access_order(obj)


class MediaAccessPermission(permissions.BasePermission):
    """
    مجوز برای دسترسی به فایل‌های مدیا
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        return True
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        
        # بررسی دسترسی بر اساس نوع فایل
        if hasattr(obj, 'order'):
            return request.user.can_access_order(obj.order)
        
        if hasattr(obj, 'business'):
            return request.user.can_access_business(obj.business)
        
        return False


class RoleBasedPermission(permissions.BasePermission):
    """
    مجوز بر اساس نقش کاربر
    """
    
    def __init__(self, allowed_roles=None, denied_roles=None):
        self.allowed_roles = allowed_roles or []
        self.denied_roles = denied_roles or []
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        current_role = request.user.current_role
        if not current_role:
            return False
        
        # بررسی نقش‌های ممنوع
        if self.denied_roles and current_role.name in self.denied_roles:
            return False
        
        # بررسی نقش‌های مجاز
        if self.allowed_roles and current_role.name not in self.allowed_roles:
            return False
        
        return True


class BusinessPermissionChecker:
    """
    کلاس کمکی برای بررسی مجوزهای کسب‌وکار
    """
    
    @staticmethod
    def has_business_permission(user, business, permission):
        """بررسی مجوز خاص در کسب‌وکار"""
        if user.is_superuser:
            return True
        
        if not user.business or user.business != business:
            return False
        
        # بررسی مجوزهای نقش
        if user.current_role and hasattr(user.current_role, permission):
            return getattr(user.current_role, permission, False)
        
        # بررسی مجوزهای اختصاصی
        business_permission = BusinessPermission.objects.filter(
            user=user,
            business=business,
            permission=permission,
            is_active=True
        ).first()
        
        if business_permission and business_permission.is_valid():
            return True
        
        return False
    
    @staticmethod
    def can_access_resource(user, resource):
        """بررسی دسترسی به منبع"""
        if user.is_superuser:
            return True
        
        # بررسی بر اساس نوع منبع
        if hasattr(resource, 'business'):
            return user.can_access_business(resource.business)
        
        if hasattr(resource, 'order') and hasattr(resource.order, 'business'):
            return user.can_access_business(resource.order.business)
        
        return False


def check_permission(user, permission_name, resource=None):
    """
    تابع کمکی برای بررسی مجوز
    """
    if user.is_superuser:
        return True
    
    # بررسی مجوزهای نقش
    if user.current_role and hasattr(user.current_role, permission_name):
        return getattr(user.current_role, permission_name, False)
    
    # بررسی مجوزهای اختصاصی کسب‌وکار
    if resource and hasattr(resource, 'business'):
        return BusinessPermissionChecker.has_business_permission(
            user, resource.business, permission_name
        )
    
    return False


def require_permission(permission_name, resource=None):
    """
    دکوراتور برای بررسی مجوز
    """
    def decorator(view_func):
        def wrapper(request, *args, **kwargs):
            if not check_permission(request.user, permission_name, resource):
                raise PermissionDenied("شما مجوز دسترسی به این بخش را ندارید")
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator
