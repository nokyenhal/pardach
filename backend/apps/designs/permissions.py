"""
Permission Classes برای سیستم کاتالوگ و طرح‌ها

این ماژول permission classes را برای کنترل دسترسی به
صفحات و عملیات کاتالوگ پیاده‌سازی می‌کند.
"""

from rest_framework import permissions


class IsSuperUser(permissions.BasePermission):
    """
    مجوز برای superuser ها (دسترسی کامل)
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_superuser


class CanViewCatalog(permissions.BasePermission):
    """
    مجوز برای مشاهده کاتالوگ
    همه کاربران احراز هویت شده می‌توانند کاتالوگ را ببینند
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        # Superuser always allowed
        if request.user.is_superuser:
            return True
        
        # Check custom permissions
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            return has_permission(
                request.user.current_role.name,
                'catalog:read'
            ) or has_permission(
                request.user.current_role.name,
                'catalog:*'
            )
        
        return False


class CanCreateDesign(permissions.BasePermission):
    """
    مجوز برای ایجاد طرح جدید
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            return has_permission(
                request.user.current_role.name,
                'designs:create'
            ) or has_permission(
                request.user.current_role.name,
                'designs:*'
            )
        
        return False


class CanUpdateDesign(permissions.BasePermission):
    """
    مجوز برای ویرایش طرح
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            return has_permission(
                request.user.current_role.name,
                'designs:update'
            ) or has_permission(
                request.user.current_role.name,
                'designs:*'
            )
        
        return False
    
    def has_object_permission(self, request, view, obj):
        # Allow if can update in general
        if self.has_permission(request, view):
            return True
        
        # Allow if user created the design
        if hasattr(obj, 'created_by') and obj.created_by == request.user:
            return True
        
        return False


class CanDeleteDesign(permissions.BasePermission):
    """
    مجوز برای حذف طرح
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            return has_permission(
                request.user.current_role.name,
                'designs:delete'
            ) or has_permission(
                request.user.current_role.name,
                'designs:*'
            )
        
        return False
    
    def has_object_permission(self, request, view, obj):
        # Allow if can delete in general
        if self.has_permission(request, view):
            return True
        
        # Allow if user created the design (optional - can be removed)
        if hasattr(obj, 'created_by') and obj.created_by == request.user:
            return True
        
        return False


class CanBulkUploadDesigns(permissions.BasePermission):
    """
    مجوز برای آپلود انبوه طرح‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            return has_permission(
                request.user.current_role.name,
                'designs:bulk_upload'
            ) or has_permission(
                request.user.current_role.name,
                'designs:*'
            )
        
        return False


class CanManageCategories(permissions.BasePermission):
    """
    مجوز برای مدیریت دسته‌بندی‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            # Check for write permissions (create, update, delete)
            if request.method in permissions.SAFE_METHODS:
                return has_permission(
                    request.user.current_role.name,
                    'categories:read'
                ) or has_permission(
                    request.user.current_role.name,
                    'categories:*'
                )
            else:
                return has_permission(
                    request.user.current_role.name,
                    'categories:write'
                ) or has_permission(
                    request.user.current_role.name,
                    'categories:*'
                )
        
        return False


class CanManageFamilies(permissions.BasePermission):
    """
    مجوز برای مدیریت خانواده‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            if request.method in permissions.SAFE_METHODS:
                return has_permission(
                    request.user.current_role.name,
                    'families:read'
                ) or has_permission(
                    request.user.current_role.name,
                    'families:*'
                )
            else:
                return has_permission(
                    request.user.current_role.name,
                    'families:write'
                ) or has_permission(
                    request.user.current_role.name,
                    'families:*'
                )
        
        return False


class CanManageTags(permissions.BasePermission):
    """
    مجوز برای مدیریت تگ‌ها
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            if request.method in permissions.SAFE_METHODS:
                return has_permission(
                    request.user.current_role.name,
                    'tags:read'
                ) or has_permission(
                    request.user.current_role.name,
                    'tags:*'
                )
            else:
                return has_permission(
                    request.user.current_role.name,
                    'tags:write'
                ) or has_permission(
                    request.user.current_role.name,
                    'tags:*'
                )
        
        return False


class CanManageCatalog(permissions.BasePermission):
    """
    مجوز جامع برای مدیریت کاتالوگ
    ترکیبی از تمام مجوزهای کاتالوگ
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.is_superuser:
            return True
        
        from apps.authentication.permission_mapper import has_permission
        if request.user.current_role:
            # Admin and Business Owner have full catalog access
            return has_permission(
                request.user.current_role.name,
                'catalog:*'
            )
        
        return False

