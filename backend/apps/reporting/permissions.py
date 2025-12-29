"""
مجوزهای سیستم گزارش‌گیری
"""
from rest_framework import permissions


class IsOwnerOrStaff(permissions.BasePermission):
    """
    اجازه دسترسی به صاحب گزارش یا کارمندان
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب گزارش دسترسی دارد
        if hasattr(obj, 'created_by'):
            return obj.created_by == request.user
        
        return False


class CanManageReports(permissions.BasePermission):
    """
    اجازه مدیریت گزارش‌ها
    """
    def has_permission(self, request, view):
        # کارمندان می‌توانند گزارش‌ها را مدیریت کنند
        if request.user.is_staff:
            return True
        
        # کاربران عادی فقط می‌توانند گزارش‌های خود را مدیریت کنند
        return request.user.is_authenticated


class CanViewReport(permissions.BasePermission):
    """
    اجازه مشاهده گزارش
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب گزارش دسترسی دارد
        if obj.created_by == request.user:
            return True
        
        # کاربرانی که دسترسی دارند
        if hasattr(obj, 'accesses'):
            return obj.accesses.filter(
                user=request.user,
                can_view=True
            ).exists()
        
        # کاربرانی که اشتراک دارند
        if hasattr(obj, 'shares'):
            return obj.shares.filter(
                shared_with=request.user,
                is_active=True
            ).exists()
        
        return False


class CanDownloadReport(permissions.BasePermission):
    """
    اجازه دانلود گزارش
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب گزارش دسترسی دارد
        if obj.created_by == request.user:
            return True
        
        # کاربرانی که دسترسی دانلود دارند
        if hasattr(obj, 'accesses'):
            return obj.accesses.filter(
                user=request.user,
                can_download=True
            ).exists()
        
        # کاربرانی که اشتراک دانلود دارند
        if hasattr(obj, 'shares'):
            return obj.shares.filter(
                shared_with=request.user,
                can_download=True,
                is_active=True
            ).exists()
        
        return False


class CanShareReport(permissions.BasePermission):
    """
    اجازه اشتراک‌گذاری گزارش
    """
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب گزارش دسترسی دارد
        if obj.created_by == request.user:
            return True
        
        # کاربرانی که دسترسی اشتراک دارند
        if hasattr(obj, 'accesses'):
            return obj.accesses.filter(
                user=request.user,
                can_share=True
            ).exists()
        
        return False


class CanManageTemplates(permissions.BasePermission):
    """
    اجازه مدیریت الگوهای گزارش
    """
    def has_permission(self, request, view):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند الگوهای عمومی را ببینند
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب الگو دسترسی دارد
        if obj.created_by == request.user:
            return True
        
        # الگوهای عمومی قابل مشاهده هستند
        if obj.is_public and request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        
        return False


class CanManageSchedules(permissions.BasePermission):
    """
    اجازه مدیریت زمان‌بندی گزارش‌ها
    """
    def has_permission(self, request, view):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # کاربران احراز هویت شده می‌توانند زمان‌بندی‌های خود را مدیریت کنند
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # کارمندان دسترسی کامل دارند
        if request.user.is_staff:
            return True
        
        # صاحب زمان‌بندی دسترسی دارد
        if obj.created_by == request.user:
            return True
        
        return False
