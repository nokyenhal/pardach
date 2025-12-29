"""
مجوزهای سیستم ارتباطات
"""
from rest_framework import permissions


class IsOwnerOrStaff(permissions.BasePermission):
    """
    اجازه دسترسی به صاحب ارتباط یا کارمندان
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب ارتباط دسترسی دارد
        if hasattr(obj, 'user'):
            return obj.user == request.user
        
        return False


class IsStaffOrReadOnly(permissions.BasePermission):
    """
    اجازه نوشتن فقط برای کارمندان، خواندن برای همه
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_staff


class IsCommunicationOwnerOrStaff(permissions.BasePermission):
    """
    اجازه دسترسی به صاحب ارتباط یا کارمندان
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب ارتباط دسترسی دارد
        if hasattr(obj, 'communication'):
            return obj.communication.user == request.user
        
        return False


class CanManageCommunication(permissions.BasePermission):
    """
    اجازه مدیریت ارتباط (اختصاص، حل کردن، بستن)
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب ارتباط می‌تواند ارتباط خود را مدیریت کند
        if obj.user == request.user:
            return True
        
        # کاربر اختصاص یافته می‌تواند ارتباط را مدیریت کند
        if obj.assigned_to == request.user:
            return True
        
        return False


class CanViewInternalMessages(permissions.BasePermission):
    """
    اجازه مشاهده پیام‌های داخلی
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان می‌توانند پیام‌های داخلی را ببینند
        if request.user.is_staff:
            return True
        
        # صاحب ارتباط می‌تواند پیام‌های غیرداخلی را ببیند
        if obj.communication.user == request.user and not obj.is_internal:
            return True
        
        return False


class CanCreateCommunication(permissions.BasePermission):
    """
    اجازه ایجاد ارتباط جدید
    """
    def has_permission(self, request, view):
        # همه کاربران احراز هویت شده می‌توانند ارتباط ایجاد کنند
        return request.user.is_authenticated


class CanRateCommunication(permissions.BasePermission):
    """
    اجازه امتیازدهی به ارتباط
    """
    def has_object_permission(self, request, view, obj):
        # فقط صاحب ارتباط می‌تواند امتیاز دهد
        return obj.user == request.user