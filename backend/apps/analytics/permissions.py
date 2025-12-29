"""
مجوزهای سیستم تحلیل‌ها
"""
from rest_framework import permissions


class IsOwnerOrStaff(permissions.BasePermission):
    """
    اجازه دسترسی به صاحب داشبورد یا کارمندان
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب داشبورد دسترسی دارد
        if hasattr(obj, 'created_by'):
            return obj.created_by == request.user
        
        return False


class CanManageAnalytics(permissions.BasePermission):
    """
    اجازه مدیریت تحلیل‌ها
    """
    def has_permission(self, request, view):
        # کارمندان می‌توانند تحلیل‌ها را مدیریت کنند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند تحلیل‌های خود را مدیریت کنند
        return request.user.is_authenticated


class CanViewAnalytics(permissions.BasePermission):
    """
    اجازه مشاهده تحلیل‌ها
    """
    def has_permission(self, request, view):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند تحلیل‌ها را ببینند
        return request.user.is_authenticated


class CanCreateMetrics(permissions.BasePermission):
    """
    اجازه ایجاد متریک‌ها
    """
    def has_permission(self, request, view):
        # فقط کارمندان می‌توانند متریک ایجاد کنند
        return request.user.is_staff


class CanManageDashboards(permissions.BasePermission):
    """
    اجازه مدیریت داشبوردها
    """
    def has_permission(self, request, view):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند داشبوردهای خود را مدیریت کنند
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب داشبورد دسترسی دارد
        if obj.created_by == request.user:
            return True
        
        # داشبوردهای عمومی قابل مشاهده هستند
        if obj.is_public and request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        
        return False


class CanManageWidgets(permissions.BasePermission):
    """
    اجازه مدیریت ویجت‌ها
    """
    def has_permission(self, request, view):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند ویجت‌های خود را مدیریت کنند
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب داشبورد دسترسی دارد
        if obj.dashboard.created_by == request.user:
            return True
        
        return False


class CanManageAlerts(permissions.BasePermission):
    """
    اجازه مدیریت هشدارها
    """
    def has_permission(self, request, view):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند هشدارهای خود را مدیریت کنند
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب هشدار دسترسی دارد
        if obj.created_by == request.user:
            return True
        
        return False


class CanTrackEvents(permissions.BasePermission):
    """
    اجازه ردیابی رویدادها
    """
    def has_permission(self, request, view):
        # همه کاربران احراز هویت شده می‌توانند رویداد ردیابی کنند
        return request.user.is_authenticated


class CanViewAnalyticsStats(permissions.BasePermission):
    """
    اجازه مشاهده آمار تحلیل‌ها
    """
    def has_permission(self, request, view):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند آمار کلی را ببینند
        return request.user.is_authenticated
