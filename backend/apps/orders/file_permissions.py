"""
مجوزهای دسترسی به فایل‌ها
"""
from django.core.exceptions import PermissionDenied
from django.contrib.auth import get_user_model

User = get_user_model()


def user_has_access_to_order(user, order):
    """
    بررسی دسترسی کاربر به سفارش
    """
    # مدیران و اپراتورها دسترسی کامل دارند
    if user.is_staff:
        return True
    
    # مالک سفارش
    if order.customer == user:
        return True
    
    # طراح اختصاص‌یافته
    if order.assigned_designer == user:
        return True
    
    # اپراتور کارگاه مربوطه
    if hasattr(user, 'business_memberships') and order.business:
        return user.business_memberships.filter(
            business=order.business,
            role__in=['admin', 'operator']
        ).exists()
    
    return False


def user_has_access_to_file(user, file_path, access_type='view'):
    """
    بررسی دسترسی کاربر به فایل
    """
    # مدیران دسترسی کامل دارند
    if user.is_staff:
        return True
    
    # استخراج order_id از مسیر فایل
    if 'order_' in file_path:
        try:
            order_id = int(file_path.split('order_')[1].split('/')[0])
            from .models import Order
            order = Order.objects.get(id=order_id)
            return user_has_access_to_order(user, order)
        except (ValueError, Order.DoesNotExist):
            return False
    
    return False


def log_file_access(user, file_path, access_type, request=None):
    """
    ثبت لاگ دسترسی به فایل
    """
    from .models import FileAccessLog
    
    ip_address = '127.0.0.1'
    user_agent = ''
    
    if request:
        ip_address = get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')
    
    FileAccessLog.objects.create(
        file_path=file_path,
        user=user,
        access_type=access_type,
        ip_address=ip_address,
        user_agent=user_agent
    )


def get_client_ip(request):
    """
    دریافت IP واقعی کاربر
    """
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


class FileAccessPermission:
    """
    کلاس مجوز دسترسی به فایل
    """
    
    @staticmethod
    def has_permission(user, file_path, access_type='view'):
        return user_has_access_to_file(user, file_path, access_type)
    
    @staticmethod
    def check_permission(user, file_path, access_type='view'):
        if not user_has_access_to_file(user, file_path, access_type):
            raise PermissionDenied("شما دسترسی به این فایل ندارید")
