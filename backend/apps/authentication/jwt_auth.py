"""
سیستم احراز هویت JWT
"""

import jwt
from datetime import datetime, timedelta
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import authentication, exceptions
from rest_framework.authentication import BaseAuthentication
from .models import CustomUser, AccessLog

User = get_user_model()


class JWTAuthentication(BaseAuthentication):
    """
    احراز هویت JWT سفارشی
    """
    
    def authenticate(self, request):
        """
        احراز هویت کاربر بر اساس JWT token
        """
        token = self.get_token_from_request(request)
        
        if not token:
            return None  # Return None to allow AnonymousUser and let permission classes decide
        
        try:
            payload = self.decode_token(token)
            user = self.get_user_from_payload(payload)
            
            # ثبت لاگ ورود
            self.log_authentication(request, user, success=True)
            
            return (user, token)
            
        except jwt.ExpiredSignatureError:
            self.log_authentication(request, None, success=False, error="Token منقضی شده")
            raise exceptions.AuthenticationFailed('Token منقضی شده')
        
        except jwt.InvalidTokenError:
            self.log_authentication(request, None, success=False, error="Token نامعتبر")
            raise exceptions.AuthenticationFailed('Token نامعتبر')
        
        except User.DoesNotExist:
            self.log_authentication(request, None, success=False, error="کاربر یافت نشد")
            raise exceptions.AuthenticationFailed('کاربر یافت نشد')
    
    def authenticate_header(self, request):
        """
        Return a string to be used as the value of the `WWW-Authenticate`
        header in a `401 Unauthenticated` response, or `None` if the
        authentication scheme should return `403 Permission Denied` responses.
        """
        return 'Bearer'
    
    def get_token_from_request(self, request):
        """
        استخراج token از درخواست
        """
        # بررسی header Authorization
        auth_header = request.META.get('HTTP_AUTHORIZATION')
        if auth_header and auth_header.startswith('Bearer '):
            return auth_header.split(' ')[1]
        
        # بررسی query parameter
        return request.GET.get('token')
    
    def decode_token(self, token):
        """
        رمزگشایی JWT token
        """
        secret_key = getattr(settings, 'JWT_SECRET_KEY', settings.SECRET_KEY)
        algorithm = getattr(settings, 'JWT_ALGORITHM', 'HS256')
        
        try:
            payload = jwt.decode(token, secret_key, algorithms=[algorithm])
            return payload
        except jwt.ExpiredSignatureError:
            raise jwt.ExpiredSignatureError("Token منقضی شده")
        except jwt.InvalidTokenError:
            raise jwt.InvalidTokenError("Token نامعتبر")
    
    def get_user_from_payload(self, payload):
        """
        دریافت کاربر از payload
        """
        user_id = payload.get('user_id')
        if not user_id:
            raise exceptions.AuthenticationFailed('Token نامعتبر')
        
        try:
            user = User.objects.get(id=user_id, is_active=True)
            return user
        except User.DoesNotExist:
            raise exceptions.AuthenticationFailed('کاربر یافت نشد')
    
    def log_authentication(self, request, user, success=True, error=''):
        """
        ثبت لاگ احراز هویت
        """
        try:
            AccessLog.objects.create(
                user=user,
                action='login' if success else 'login_failed',
                resource_type='authentication',
                resource_id=None,
                ip_address=self.get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                success=success,
                error_message=error
            )
        except Exception:
            pass  # در صورت خطا در ثبت لاگ، ادامه بده
    
    def get_client_ip(self, request):
        """
        دریافت IP کلاینت
        """
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class JWTTokenManager:
    """
    مدیریت JWT tokens
    """
    
    def __init__(self):
        self.secret_key = getattr(settings, 'JWT_SECRET_KEY', settings.SECRET_KEY)
        self.algorithm = getattr(settings, 'JWT_ALGORITHM', 'HS256')
        self.access_token_lifetime = getattr(settings, 'JWT_ACCESS_TOKEN_LIFETIME', 3600)  # 1 ساعت
        self.refresh_token_lifetime = getattr(settings, 'JWT_REFRESH_TOKEN_LIFETIME', 7 * 24 * 3600)  # 7 روز
    
    def generate_access_token(self, user):
        """
        تولید access token
        """
        now = datetime.utcnow()
        payload = {
            'user_id': user.id,
            'username': user.username,
            'role': user.current_role.name if user.current_role else None,
            'business_id': user.business.id if user.business else None,
            'iat': now,
            'exp': now + timedelta(seconds=self.access_token_lifetime),
            'type': 'access'
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        return token
    
    def generate_refresh_token(self, user):
        """
        تولید refresh token
        """
        now = datetime.utcnow()
        payload = {
            'user_id': user.id,
            'iat': now,
            'exp': now + timedelta(seconds=self.refresh_token_lifetime),
            'type': 'refresh'
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        return token
    
    def generate_token_pair(self, user):
        """
        تولید جفت access و refresh token
        """
        access_token = self.generate_access_token(user)
        refresh_token = self.generate_refresh_token(user)
        
        return {
            'access': access_token,
            'refresh': refresh_token,
            'access_expires_in': self.access_token_lifetime,
            'refresh_expires_in': self.refresh_token_lifetime
        }
    
    def refresh_access_token(self, refresh_token):
        """
        تازه‌سازی access token با refresh token
        """
        try:
            payload = jwt.decode(refresh_token, self.secret_key, algorithms=[self.algorithm])
            
            if payload.get('type') != 'refresh':
                raise jwt.InvalidTokenError('Token نوع نامعتبر')
            
            user_id = payload.get('user_id')
            user = User.objects.get(id=user_id, is_active=True)
            
            return self.generate_access_token(user)
            
        except jwt.ExpiredSignatureError:
            raise jwt.ExpiredSignatureError('Refresh token منقضی شده')
        except jwt.InvalidTokenError:
            raise jwt.InvalidTokenError('Refresh token نامعتبر')
        except User.DoesNotExist:
            raise exceptions.AuthenticationFailed('کاربر یافت نشد')
    
    def decode_token(self, token):
        """
        رمزگشایی token
        """
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except jwt.ExpiredSignatureError:
            raise jwt.ExpiredSignatureError('Token منقضی شده')
        except jwt.InvalidTokenError:
            raise jwt.InvalidTokenError('Token نامعتبر')
    
    def get_user_from_token(self, token):
        """
        دریافت کاربر از token
        """
        payload = self.decode_token(token)
        user_id = payload.get('user_id')
        
        if not user_id:
            raise exceptions.AuthenticationFailed('Token نامعتبر')
        
        try:
            user = User.objects.get(id=user_id, is_active=True)
            return user
        except User.DoesNotExist:
            raise exceptions.AuthenticationFailed('کاربر یافت نشد')


class JWTBlacklistManager:
    """
    مدیریت blacklist برای JWT tokens
    """
    
    def __init__(self):
        self.blacklist_key = 'jwt_blacklist'
    
    def add_to_blacklist(self, token):
        """
        اضافه کردن token به blacklist
        """
        try:
            from django.core.cache import cache
            from datetime import datetime, timedelta
            
            # رمزگشایی token برای دریافت زمان انقضا
            jwt_manager = JWTTokenManager()
            payload = jwt_manager.decode_token(token)
            exp = payload.get('exp')
            
            if exp:
                # محاسبه زمان باقی‌مانده تا انقضا
                now = datetime.utcnow().timestamp()
                ttl = int(exp - now)
                
                if ttl > 0:
                    # ذخیره در cache تا زمان انقضا
                    cache.set(f"{self.blacklist_key}:{token}", True, ttl)
                    return True
            
            return False
            
        except Exception:
            return False
    
    def is_blacklisted(self, token):
        """
        بررسی blacklist بودن token
        """
        try:
            from django.core.cache import cache
            return cache.get(f"{self.blacklist_key}:{token}", False)
        except Exception:
            return False
    
    def remove_from_blacklist(self, token):
        """
        حذف token از blacklist
        """
        try:
            from django.core.cache import cache
            cache.delete(f"{self.blacklist_key}:{token}")
            return True
        except Exception:
            return False


# نمونه‌های سراسری
jwt_manager = JWTTokenManager()
jwt_blacklist = JWTBlacklistManager()


def create_jwt_tokens(user):
    """
    تابع کمکی برای ایجاد JWT tokens
    """
    return jwt_manager.generate_token_pair(user)


def refresh_jwt_token(refresh_token):
    """
    تابع کمکی برای تازه‌سازی JWT token
    """
    return jwt_manager.refresh_access_token(refresh_token)


def blacklist_jwt_token(token):
    """
    تابع کمکی برای blacklist کردن JWT token
    """
    return jwt_blacklist.add_to_blacklist(token)


def is_jwt_token_blacklisted(token):
    """
    تابع کمکی برای بررسی blacklist بودن JWT token
    """
    return jwt_blacklist.is_blacklisted(token)
