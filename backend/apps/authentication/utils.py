"""
ابزارهای کمکی برای احراز هویت و مجوزها
"""

from django.contrib.auth import get_user_model
from django.core.exceptions import PermissionDenied
from django.db.models import Q
from .models import Role, BusinessPermission, AccessLog
from .permissions import BusinessPermissionChecker

User = get_user_model()


class PermissionUtils:
    """ابزارهای کمکی برای مجوزها"""
    
    @staticmethod
    def check_user_permission(user, permission, resource=None):
        """بررسی مجوز کاربر"""
        if user.is_superuser:
            return True
        
        # بررسی مجوزهای نقش
        if user.current_role and hasattr(user.current_role, permission):
            return getattr(user.current_role, permission, False)
        
        # بررسی مجوزهای اختصاصی کسب‌وکار
        if resource and hasattr(resource, 'business'):
            return BusinessPermissionChecker.has_business_permission(
                user, resource.business, permission
            )
        
        return False
    
    @staticmethod
    def get_user_permissions(user):
        """دریافت تمام مجوزهای کاربر"""
        permissions = {
            'is_superuser': user.is_superuser,
            'is_staff': user.is_staff,
            'is_active': user.is_active,
            'current_role': user.current_role.name if user.current_role else None,
            'business_id': user.business.id if user.business else None,
        }
        
        if user.current_role:
            permissions.update({
                'can_create_orders': user.current_role.can_create_orders,
                'can_assign_set_designers': user.current_role.can_assign_set_designers,
                'can_approve_set_designs': user.current_role.can_approve_set_designs,
                'can_manage_templates': user.current_role.can_manage_templates,
                'can_view_all_orders': user.current_role.can_view_all_orders,
                'can_manage_users': user.current_role.can_manage_users,
            })
        
        return permissions
    
    @staticmethod
    def filter_queryset_by_permissions(queryset, user, model_class):
        """فیلتر QuerySet بر اساس مجوزهای کاربر"""
        if user.is_superuser:
            return queryset
        
        model_name = model_class.__name__.lower()
        
        if 'order' in model_name:
            return PermissionUtils.filter_orders_queryset(queryset, user)
        
        if 'setdesign' in model_name:
            return PermissionUtils.filter_setdesigns_queryset(queryset, user)
        
        if 'template' in model_name:
            return PermissionUtils.filter_templates_queryset(queryset, user)
        
        if 'design' in model_name:
            return PermissionUtils.filter_designs_queryset(queryset, user)
        
        if 'user' in model_name:
            return PermissionUtils.filter_users_queryset(queryset, user)
        
        return queryset.none()
    
    @staticmethod
    def filter_orders_queryset(queryset, user):
        """فیلتر سفارش‌ها بر اساس مجوزها"""
        if user.has_role('admin'):
            return queryset
        
        if user.has_role('business_owner'):
            return queryset.filter(business=user.business)
        
        if user.has_role('set_designer'):
            return queryset.filter(assigned_to=user)
        
        if user.has_role('customer'):
            return queryset.filter(customer=user)
        
        return queryset.none()
    
    @staticmethod
    def filter_setdesigns_queryset(queryset, user):
        """فیلتر ست‌بندی‌ها بر اساس مجوزها"""
        if user.has_role('admin'):
            return queryset
        
        if user.has_role('business_owner'):
            return queryset.filter(order__business=user.business)
        
        if user.has_role('set_designer'):
            return queryset.filter(assigned_to=user)
        
        if user.has_role('customer'):
            return queryset.filter(order__customer=user)
        
        return queryset.none()
    
    @staticmethod
    def filter_templates_queryset(queryset, user):
        """فیلتر قالب‌ها بر اساس مجوزها"""
        if user.has_role('admin'):
            return queryset
        
        if user.has_role('business_owner'):
            return queryset.filter(
                Q(is_public=True) | Q(business=user.business)
            )
        
        if user.has_role('customer'):
            return queryset.filter(is_public=True)
        
        return queryset.none()
    
    @staticmethod
    def filter_designs_queryset(queryset, user):
        """فیلتر طرح‌ها بر اساس مجوزها"""
        if user.has_role('admin'):
            return queryset
        
        if user.has_role('business_owner'):
            return queryset.filter(
                Q(is_public=True) | Q(business=user.business)
            )
        
        if user.has_role('customer'):
            return queryset.filter(is_public=True)
        
        return queryset.none()
    
    @staticmethod
    def filter_users_queryset(queryset, user):
        """فیلتر کاربران بر اساس مجوزها"""
        if user.has_role('admin'):
            return queryset
        
        if user.has_role('business_owner'):
            return queryset.filter(business=user.business)
        
        if user.has_role('customer'):
            return queryset.filter(id=user.id)
        
        return queryset.none()


class RoleUtils:
    """ابزارهای کمکی برای نقش‌ها"""
    
    @staticmethod
    def create_default_roles():
        """ایجاد نقش‌های پیش‌فرض"""
        from .models import create_default_roles
        create_default_roles()
    
    @staticmethod
    def assign_role_to_user(user, role_name, business=None):
        """تخصیص نقش به کاربر"""
        try:
            role = Role.objects.get(name=role_name)
            
            # ایجاد یا بروزرسانی نقش کاربر
            user_role, created = UserRole.objects.get_or_create(
                user=user,
                role=role,
                business=business,
                defaults={'is_active': True}
            )
            
            if not created:
                user_role.is_active = True
                user_role.save()
            
            # بروزرسانی نقش فعلی
            user.current_role = role
            user.business = business
            user.save()
            
            return True
            
        except Role.DoesNotExist:
            return False
    
    @staticmethod
    def remove_role_from_user(user, role_name, business=None):
        """حذف نقش از کاربر"""
        try:
            role = Role.objects.get(name=role_name)
            user_role = UserRole.objects.get(
                user=user,
                role=role,
                business=business
            )
            user_role.is_active = False
            user_role.save()
            
            # اگر نقش فعلی کاربر همین نقش است، آن را حذف کن
            if user.current_role == role:
                user.current_role = None
                user.save()
            
            return True
            
        except (Role.DoesNotExist, UserRole.DoesNotExist):
            return False
    
    @staticmethod
    def get_user_roles(user):
        """دریافت نقش‌های کاربر"""
        return UserRole.objects.filter(user=user, is_active=True)
    
    @staticmethod
    def has_role(user, role_name, business=None):
        """بررسی داشتن نقش خاص"""
        if user.is_superuser:
            return True
        
        if user.current_role and user.current_role.name == role_name:
            if business is None or user.business == business:
                return True
        
        return UserRole.objects.filter(
            user=user,
            role__name=role_name,
            business=business,
            is_active=True
        ).exists()


class BusinessPermissionUtils:
    """ابزارهای کمکی برای مجوزهای کسب‌وکار"""
    
    @staticmethod
    def grant_permission(user, business, permission, granted_by=None, expires_at=None):
        """اعطای مجوز به کاربر"""
        business_permission, created = BusinessPermission.objects.get_or_create(
            user=user,
            business=business,
            permission=permission,
            defaults={
                'granted_by': granted_by,
                'expires_at': expires_at,
                'is_active': True
            }
        )
        
        if not created:
            business_permission.is_active = True
            business_permission.granted_by = granted_by
            business_permission.expires_at = expires_at
            business_permission.save()
        
        return business_permission
    
    @staticmethod
    def revoke_permission(user, business, permission):
        """لغو مجوز از کاربر"""
        try:
            business_permission = BusinessPermission.objects.get(
                user=user,
                business=business,
                permission=permission
            )
            business_permission.is_active = False
            business_permission.save()
            return True
        except BusinessPermission.DoesNotExist:
            return False
    
    @staticmethod
    def has_permission(user, business, permission):
        """بررسی داشتن مجوز خاص"""
        if user.is_superuser:
            return True
        
        try:
            business_permission = BusinessPermission.objects.get(
                user=user,
                business=business,
                permission=permission,
                is_active=True
            )
            return business_permission.is_valid()
        except BusinessPermission.DoesNotExist:
            return False
    
    @staticmethod
    def get_user_permissions(user, business):
        """دریافت مجوزهای کاربر در کسب‌وکار"""
        return BusinessPermission.objects.filter(
            user=user,
            business=business,
            is_active=True
        )


class AccessLogUtils:
    """ابزارهای کمکی برای لاگ دسترسی"""
    
    @staticmethod
    def log_access(user, action, resource_type, resource_id=None, 
                   ip_address=None, user_agent=None, success=True, error_message=''):
        """ثبت لاگ دسترسی"""
        return AccessLog.objects.create(
            user=user,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            ip_address=ip_address,
            user_agent=user_agent,
            success=success,
            error_message=error_message
        )
    
    @staticmethod
    def get_user_access_logs(user, limit=100):
        """دریافت لاگ‌های دسترسی کاربر"""
        return AccessLog.objects.filter(user=user).order_by('-created_at')[:limit]
    
    @staticmethod
    def get_failed_logins(limit=100):
        """دریافت ورودهای ناموفق"""
        return AccessLog.objects.filter(
            action='login_failed',
            success=False
        ).order_by('-created_at')[:limit]
    
    @staticmethod
    def get_suspicious_activity(limit=100):
        """دریافت فعالیت‌های مشکوک"""
        return AccessLog.objects.filter(
            success=False
        ).order_by('-created_at')[:limit]


class SecurityUtils:
    """ابزارهای امنیتی"""
    
    @staticmethod
    def check_brute_force_attempts(ip_address, time_window=300, max_attempts=5):
        """بررسی تلاش‌های brute force"""
        from datetime import datetime, timedelta
        
        time_threshold = datetime.now() - timedelta(seconds=time_window)
        
        failed_attempts = AccessLog.objects.filter(
            ip_address=ip_address,
            action='login_failed',
            success=False,
            created_at__gte=time_threshold
        ).count()
        
        return failed_attempts >= max_attempts
    
    @staticmethod
    def block_ip_address(ip_address, reason='Brute force attack'):
        """مسدود کردن IP"""
        # اینجا می‌توانید IP را به لیست سیاه اضافه کنید
        # یا در cache ذخیره کنید
        pass
    
    @staticmethod
    def is_ip_blocked(ip_address):
        """بررسی مسدود بودن IP"""
        # بررسی لیست سیاه IP ها
        return False
    
    @staticmethod
    def generate_secure_filename(original_filename):
        """تولید نام فایل امن"""
        import uuid
        import os
        
        # استخراج پسوند
        _, ext = os.path.splitext(original_filename)
        
        # تولید نام امن
        secure_name = f"{uuid.uuid4().hex}{ext}"
        
        return secure_name


def require_permission(permission_name, resource_field=None):
    """
    دکوراتور برای بررسی مجوز
    """
    def decorator(view_func):
        def wrapper(request, *args, **kwargs):
            user = request.user
            
            if not user.is_authenticated:
                raise PermissionDenied("احراز هویت الزامی است")
            
            # بررسی مجوز
            resource = None
            if resource_field and resource_field in kwargs:
                resource_id = kwargs[resource_field]
                # اینجا باید resource را از دیتابیس دریافت کنید
                # resource = Model.objects.get(id=resource_id)
            
            if not PermissionUtils.check_user_permission(user, permission_name, resource):
                raise PermissionDenied(f"شما مجوز {permission_name} را ندارید")
            
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


def require_role(role_name, business_field=None):
    """
    دکوراتور برای بررسی نقش
    """
    def decorator(view_func):
        def wrapper(request, *args, **kwargs):
            user = request.user
            
            if not user.is_authenticated:
                raise PermissionDenied("احراز هویت الزامی است")
            
            # بررسی نقش
            business = None
            if business_field and business_field in kwargs:
                business_id = kwargs[business_field]
                # اینجا باید business را از دیتابیس دریافت کنید
                # business = Business.objects.get(id=business_id)
            
            if not RoleUtils.has_role(user, role_name, business):
                raise PermissionDenied(f"شما نقش {role_name} را ندارید")
            
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator
