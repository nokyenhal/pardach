"""
سیستم حفاظت فایل‌های مدیا
"""

import os
import hashlib
import hmac
import time
from django.conf import settings
from django.http import HttpResponse, Http404, HttpResponseForbidden
from django.shortcuts import get_object_or_404
from django.utils.encoding import force_bytes
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods
from django.core.files.storage import default_storage
from django.core.exceptions import PermissionDenied
from .models import CustomUser, AccessLog
from .permissions import BusinessPermissionChecker


class MediaSecurityManager:
    """مدیریت امنیت فایل‌های مدیا"""
    
    def __init__(self):
        self.secret_key = getattr(settings, 'MEDIA_SECRET_KEY', settings.SECRET_KEY)
        self.token_expiry = getattr(settings, 'MEDIA_TOKEN_EXPIRY', 3600)  # 1 ساعت
    
    def generate_secure_url(self, file_path, user, expires_in=None):
        """تولید URL امن برای فایل"""
        if not user.is_authenticated:
            raise PermissionDenied("کاربر احراز هویت نشده")
        
        expires_in = expires_in or self.token_expiry
        expires_at = int(time.time()) + expires_in
        
        # ایجاد توکن
        token_data = f"{file_path}:{user.id}:{expires_at}"
        token = hmac.new(
            force_bytes(self.secret_key),
            force_bytes(token_data),
            hashlib.sha256
        ).hexdigest()
        
        return f"/secure-media/{file_path}?token={token}&expires={expires_at}&user={user.id}"
    
    def verify_token(self, file_path, token, user_id, expires_at):
        """بررسی اعتبار توکن"""
        try:
            expires_at = int(expires_at)
            user_id = int(user_id)
        except (ValueError, TypeError):
            return False
        
        # بررسی انقضای توکن
        if time.time() > expires_at:
            return False
        
        # بررسی توکن
        token_data = f"{file_path}:{user_id}:{expires_at}"
        expected_token = hmac.new(
            force_bytes(self.secret_key),
            force_bytes(token_data),
            hashlib.sha256
        ).hexdigest()
        
        return hmac.compare_digest(token, expected_token)
    
    def check_file_access(self, file_path, user):
        """بررسی دسترسی به فایل"""
        if not user.is_authenticated:
            return False
        
        if user.is_superuser:
            return True
        
        # بررسی بر اساس مسیر فایل
        if file_path.startswith('avatars/'):
            return self.check_avatar_access(file_path, user)
        
        if file_path.startswith('setdesigns/'):
            return self.check_setdesign_access(file_path, user)
        
        if file_path.startswith('previews/'):
            return self.check_preview_access(file_path, user)
        
        if file_path.startswith('thumbnails/'):
            return self.check_thumbnail_access(file_path, user)
        
        if file_path.startswith('designs/'):
            return self.check_design_access(file_path, user)
        
        if file_path.startswith('templates/'):
            return self.check_template_access(file_path, user)
        
        return False
    
    def check_avatar_access(self, file_path, user):
        """بررسی دسترسی به تصاویر پروفایل"""
        # کاربران می‌توانند تصاویر پروفایل خودشان را ببینند
        if file_path == f"avatars/{user.id}/":
            return True
        
        # مدیران می‌توانند همه تصاویر را ببینند
        if user.has_role('admin') or user.has_role('business_owner'):
            return True
        
        return False
    
    def check_setdesign_access(self, file_path, user):
        """بررسی دسترسی به فایل‌های ست‌بندی"""
        try:
            # استخراج ID ست‌بندی از مسیر فایل
            # مسیر: setdesigns/order_123/setdesign_456/file.ai
            path_parts = file_path.split('/')
            if len(path_parts) >= 3:
                order_id = path_parts[1].replace('order_', '')
                setdesign_id = path_parts[2].replace('setdesign_', '').split('_')[0]
                
                # بررسی دسترسی به ست‌بندی
                from apps.orders.models import SetDesign
                set_design = SetDesign.objects.get(id=setdesign_id)
                
                return user.can_access_order(set_design.order)
        except (ValueError, SetDesign.DoesNotExist):
            pass
        
        return False
    
    def check_preview_access(self, file_path, user):
        """بررسی دسترسی به فایل‌های پیش‌نمایش"""
        try:
            # استخراج ID سفارش از مسیر فایل
            # مسیر: previews/order_123/preview.pdf
            path_parts = file_path.split('/')
            if len(path_parts) >= 3:
                order_id = path_parts[1].replace('order_', '')
                
                # بررسی دسترسی به سفارش
                from apps.orders.models import Order
                order = Order.objects.get(id=order_id)
                
                return user.can_access_order(order)
        except (ValueError, Order.DoesNotExist):
            pass
        
        return False
    
    def check_thumbnail_access(self, file_path, user):
        """بررسی دسترسی به thumbnail ها"""
        # thumbnail ها معمولاً عمومی هستند
        return True
    
    def check_design_access(self, file_path, user):
        """بررسی دسترسی به فایل‌های طرح"""
        try:
            # استخراج ID طرح از مسیر فایل
            # مسیر: designs/design_123/file.jpg
            path_parts = file_path.split('/')
            if len(path_parts) >= 3:
                design_id = path_parts[1].replace('design_', '')
                
                # بررسی دسترسی به طرح
                from apps.designs.models import Design
                design = Design.objects.get(id=design_id)
                
                # طرح‌های عمومی یا طرح‌های کارگاه کاربر
                if design.is_public:
                    return True
                
                if user.business and design.business == user.business:
                    return True
        except (ValueError, Design.DoesNotExist):
            pass
        
        return False
    
    def check_template_access(self, file_path, user):
        """بررسی دسترسی به فایل‌های قالب"""
        try:
            # استخراج ID قالب از مسیر فایل
            # مسیر: templates/template_123/file.pdf
            path_parts = file_path.split('/')
            if len(path_parts) >= 3:
                template_id = path_parts[1].replace('template_', '')
                
                # بررسی دسترسی به قالب
                from apps.designs.models import Template
                template = Template.objects.get(id=template_id)
                
                # قالب‌های عمومی یا قالب‌های کارگاه کاربر
                if template.is_public:
                    return True
                
                if user.business and template.business == user.business:
                    return True
        except (ValueError, Template.DoesNotExist):
            pass
        
        return False


# نمونه سراسری
media_security = MediaSecurityManager()


@never_cache
@require_http_methods(["GET"])
def secure_media_view(request, file_path):
    """View برای دسترسی امن به فایل‌های مدیا"""
    token = request.GET.get('token')
    expires_at = request.GET.get('expires')
    user_id = request.GET.get('user')
    
    if not all([token, expires_at, user_id]):
        return HttpResponseForbidden("پارامترهای لازم موجود نیست")
    
    try:
        user = CustomUser.objects.get(id=user_id)
    except CustomUser.DoesNotExist:
        return HttpResponseForbidden("کاربر یافت نشد")
    
    # بررسی اعتبار توکن
    if not media_security.verify_token(file_path, token, user_id, expires_at):
        return HttpResponseForbidden("توکن نامعتبر یا منقضی شده")
    
    # بررسی دسترسی به فایل
    if not media_security.check_file_access(file_path, user):
        return HttpResponseForbidden("شما مجوز دسترسی به این فایل را ندارید")
    
    # ثبت لاگ دسترسی
    AccessLog.objects.create(
        user=user,
        action='download',
        resource_type='media_file',
        resource_id=None,
        ip_address=request.META.get('REMOTE_ADDR'),
        user_agent=request.META.get('HTTP_USER_AGENT', ''),
        success=True
    )
    
    # بررسی وجود فایل
    if not default_storage.exists(file_path):
        raise Http404("فایل یافت نشد")
    
    # خواندن فایل
    try:
        file_obj = default_storage.open(file_path, 'rb')
        file_content = file_obj.read()
        file_obj.close()
        
        # تعیین نوع محتوا
        content_type = get_content_type(file_path)
        
        response = HttpResponse(file_content, content_type=content_type)
        response['Content-Disposition'] = f'inline; filename="{os.path.basename(file_path)}"'
        response['Content-Length'] = len(file_content)
        
        return response
        
    except Exception as e:
        return HttpResponseForbidden(f"خطا در خواندن فایل: {str(e)}")


def get_content_type(file_path):
    """تعیین نوع محتوا بر اساس پسوند فایل"""
    extension = os.path.splitext(file_path)[1].lower()
    
    content_types = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.ai': 'application/postscript',
        '.eps': 'application/postscript',
        '.psd': 'image/vnd.adobe.photoshop',
        '.cdr': 'application/x-coreldraw',
        '.zip': 'application/zip',
        '.rar': 'application/x-rar-compressed',
    }
    
    return content_types.get(extension, 'application/octet-stream')


class MediaFileManager:
    """مدیریت فایل‌های مدیا"""
    
    @staticmethod
    def get_secure_url(file_path, user, expires_in=None):
        """دریافت URL امن برای فایل"""
        return media_security.generate_secure_url(file_path, user, expires_in)
    
    @staticmethod
    def check_access(file_path, user):
        """بررسی دسترسی به فایل"""
        return media_security.check_file_access(file_path, user)
    
    @staticmethod
    def log_access(user, file_path, action='view', success=True, error_message=''):
        """ثبت لاگ دسترسی"""
        AccessLog.objects.create(
            user=user,
            action=action,
            resource_type='media_file',
            resource_id=None,
            ip_address='127.0.0.1',  # باید از request دریافت شود
            success=success,
            error_message=error_message
        )


def create_secure_media_url(file_path, user, expires_in=None):
    """تابع کمکی برای ایجاد URL امن"""
    return MediaFileManager.get_secure_url(file_path, user, expires_in)


def check_media_access(file_path, user):
    """تابع کمکی برای بررسی دسترسی"""
    return MediaFileManager.check_access(file_path, user)
