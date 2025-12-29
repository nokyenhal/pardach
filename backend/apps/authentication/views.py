"""
ViewSet های احراز هویت و مدیریت کاربران
"""

import logging
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from django.contrib.auth.hashers import make_password
from django.core.exceptions import ValidationError
from django.utils import timezone
from .models import CustomUser, Role, UserRole, BusinessPermission, AccessLog
from .serializers import (
    UserSerializer, RoleSerializer, UserRoleSerializer, 
    BusinessPermissionSerializer, AccessLogSerializer,
    LoginSerializer, RegisterSerializer, ChangePasswordSerializer,
    TokenRefreshSerializer
)
from .jwt_auth import create_jwt_tokens, refresh_jwt_token, blacklist_jwt_token
from .permissions import (
    IsBusinessOwner, CanManageUsers, CanViewAllOrders,
    BusinessObjectPermission, RoleBasedPermission
)
from .filters import RoleBasedFilterBackend, DateRangeFilter


class LoginView(APIView):
    """
    View برای ورود کاربران
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        try:
            serializer = LoginSerializer(data=request.data)
            
            if serializer.is_valid():
                user = serializer.validated_data['user']
                
                # تولید JWT tokens
                tokens = create_jwt_tokens(user)
                
                # بروزرسانی آخرین ورود
                user.last_login = timezone.now()
                user.last_login_ip = self.get_client_ip(request)
                user.save()
                
                # ثبت لاگ ورود موفق
                try:
                    AccessLog.objects.create(
                        user=user,
                        action='login',
                        resource_type='authentication',
                        ip_address=self.get_client_ip(request),
                        user_agent=request.META.get('HTTP_USER_AGENT', ''),
                        success=True
                    )
                except Exception as log_error:
                    # خطا در ثبت لاگ نباید ورود را مختل کند
                    logging.getLogger(__name__).warning(f'Failed to create access log: {log_error}')
                
                return Response({
                    'access': tokens['access'],
                    'refresh': tokens['refresh'],
                    'user': UserSerializer(user).data,
                    'success': True,
                    'message': 'ورود موفقیت‌آمیز'
                }, status=status.HTTP_200_OK)
            else:
                # Validation errors - فیلدهای خالی یا فرمت اشتباه
                errors = serializer.errors
                error_messages = []
                
                # Log validation errors for debugging
                logger = logging.getLogger(__name__)
                logger.warning(f'Login validation failed: {errors}')
                logger.debug(f'Request data: {request.data}')
                
                # تبدیل errors به لیست پیام‌های قابل فهم
                if 'username' in errors:
                    if isinstance(errors['username'], list):
                        error_messages.extend(errors['username'])
                    else:
                        error_messages.append(str(errors['username']))
                
                if 'password' in errors:
                    if isinstance(errors['password'], list):
                        error_messages.extend(errors['password'])
                    else:
                        error_messages.append(str(errors['password']))
                
                if 'account' in errors:
                    if isinstance(errors['account'], list):
                        error_messages.extend(errors['account'])
                    else:
                        error_messages.append(str(errors['account']))
                
                # اگر error خاصی برای non_field_errors وجود داشت
                if 'non_field_errors' in errors:
                    if isinstance(errors['non_field_errors'], list):
                        error_messages.extend(errors['non_field_errors'])
                    else:
                        error_messages.append(str(errors['non_field_errors']))
                
                # تعیین کد HTTP مناسب
                http_status = status.HTTP_400_BAD_REQUEST
                if 'username' in errors and 'یافت نشد' in str(errors.get('username', [])):
                    http_status = status.HTTP_404_NOT_FOUND  # کاربر یافت نشد
                elif 'password' in errors:
                    http_status = status.HTTP_401_UNAUTHORIZED  # رمز عبور اشتباه
                elif 'account' in errors:
                    http_status = status.HTTP_403_FORBIDDEN  # حساب غیرفعال
                
                # ثبت لاگ ورود ناموفق
                try:
                    AccessLog.objects.create(
                        user=None,
                        action='login_failed',
                        resource_type='authentication',
                        ip_address=self.get_client_ip(request),
                        user_agent=request.META.get('HTTP_USER_AGENT', ''),
                        success=False,
                        error_message='; '.join(error_messages) if error_messages else 'خطا در ورود'
                    )
                except Exception as log_error:
                    logging.getLogger(__name__).warning(f'Failed to create access log: {log_error}')
                
                return Response({
                    'success': False,
                    'message': error_messages[0] if error_messages else 'خطا در ورود به سیستم',
                    'errors': errors,
                    'error_type': self._get_error_type(errors)
                                }, status=http_status)
                
        except Exception as e:
            # خطاهای غیرمنتظره (مشکلات دیتابیس، شبکه، ...)
            error_message = str(e)
            logging.getLogger(__name__).error(f'Login error: {error_message}', exc_info=True)
            
            return Response({
                'success': False,
                'message': 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید',
                'error': 'خطای سرور',
                'error_type': 'server_error'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def _get_error_type(self, errors):
        """تعیین نوع خطا برای استفاده در frontend"""
        if 'username' in errors and 'یافت نشد' in str(errors.get('username', [])):
            return 'username_not_found'
        elif 'password' in errors:
            return 'invalid_password'
        elif 'account' in errors:
            return 'account_inactive'
        elif 'username' in errors or 'password' in errors:
            return 'validation_error'
        else:
            return 'unknown_error'

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class LogoutView(APIView):
    """
    View برای خروج کاربران
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        # دریافت token از header
        auth_header = request.META.get('HTTP_AUTHORIZATION')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            # اضافه کردن token به blacklist
            blacklist_jwt_token(token)
        
        # ثبت لاگ خروج
        AccessLog.objects.create(
            user=request.user,
            action='logout',
            resource_type='authentication',
            ip_address=self.get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            success=True
        )
        
        return Response({
            'success': True,
            'message': 'خروج موفقیت‌آمیز'
        })
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class TokenRefreshView(APIView):
    """
    View برای تازه‌سازی JWT token
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = TokenRefreshSerializer(data=request.data)
        if serializer.is_valid():
            refresh_token = serializer.validated_data['refresh_token']
            
            try:
                new_access_token = refresh_jwt_token(refresh_token)
                return Response({
                    'access': new_access_token,
                    'success': True,
                    'access_token': new_access_token  # Keep for backward compatibility
                })
            except Exception as e:
                return Response({
                    'success': False,
                    'message': str(e)
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RegisterView(APIView):
    """
    View برای ثبت‌نام کاربران
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        try:
            serializer = RegisterSerializer(data=request.data)
            if serializer.is_valid():
                # ایجاد کاربر جدید
                user_data = serializer.validated_data.copy()
                
                # Remove fields that aren't on CustomUser model
                role_name = user_data.pop('role', None)
                user_data.pop('password_confirm', None)
                
                # Filter to only include fields that exist on CustomUser model
                # AbstractUser fields: username, email, password, first_name, last_name
                # CustomUser additional fields: phone, address, avatar, current_role, business,
                #   is_verified, email_verified, phone_verified, last_login_ip, last_activity
                allowed_fields = {
                    'username', 'email', 'password', 'first_name', 'last_name',
                    'phone', 'address', 'avatar', 'current_role', 'business',
                    'is_verified', 'email_verified', 'phone_verified',
                    'last_login_ip', 'last_activity'
                }
                user_data = {k: v for k, v in user_data.items() if k in allowed_fields}
                
                # Hash password
                user_data['password'] = make_password(user_data['password'])
                
                # تعیین نقش - ensure roles exist first
                from .models import create_default_roles
                
                # Create default roles if they don't exist
                if not Role.objects.exists():
                    create_default_roles()
                
                # تعیین نقش
                if role_name:
                    # If role is provided, try to get it
                    try:
                        role = Role.objects.get(name=role_name)
                        user_data['current_role'] = role
                    except Role.DoesNotExist:
                        # Role doesn't exist, default to customer
                        customer_role, _ = Role.objects.get_or_create(
                            name='customer',
                            defaults={
                                'display_name': 'مشتری',
                                'description': 'ایجاد و مدیریت سفارشات شخصی',
                                'can_create_orders': True,
                            }
                        )
                        user_data['current_role'] = customer_role
                else:
                    # Default to customer role
                    customer_role, _ = Role.objects.get_or_create(
                        name='customer',
                        defaults={
                            'display_name': 'مشتری',
                            'description': 'ایجاد و مدیریت سفارشات شخصی',
                            'can_create_orders': True,
                        }
                    )
                    user_data['current_role'] = customer_role
                
                # Create user
                user = CustomUser.objects.create(**user_data)
                
                # تولید JWT tokens (لاگین خودکار بعد از ثبت‌نام)
                tokens = create_jwt_tokens(user)
                
                # بروزرسانی آخرین ورود
                ip_address = self.get_client_ip(request)
                user.last_login = timezone.now()
                if ip_address:
                    user.last_login_ip = ip_address
                user.save()
                
                # ثبت لاگ ثبت‌نام
                try:
                    if not ip_address:
                        ip_address = '127.0.0.1'  # Default fallback
                    
                    AccessLog.objects.create(
                        user=user,
                        action='create',
                        resource_type='user',
                        resource_id=user.id,
                        ip_address=ip_address,
                        user_agent=request.META.get('HTTP_USER_AGENT', ''),
                        success=True
                    )
                except Exception as log_error:
                    # Log the error but don't fail registration
                    logger = logging.getLogger(__name__)
                    logger.error(f'Failed to create access log: {log_error}')
                
                return Response({
                    'access': tokens['access'],
                    'refresh': tokens['refresh'],
                    'user': UserSerializer(user).data,
                    'success': True,
                    'message': 'ثبت‌نام موفقیت‌آمیز'
                }, status=status.HTTP_201_CREATED)
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        except Exception as e:
            logger = logging.getLogger(__name__)
            logger.error(f'Registration error: {str(e)}', exc_info=True)
            
            # Return more detailed error message for debugging
            error_message = str(e)
            import traceback
            error_message += f'\n{traceback.format_exc()}'
            
            return Response({
                'success': False,
                'message': f'خطا در ثبت‌نام: {error_message}',
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get_client_ip(self, request):
        """Get client IP address from request"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0].strip()
            if ip:
                return ip
        
        ip = request.META.get('REMOTE_ADDR')
        if ip:
            return ip
        
        # Fallback to localhost if no IP found
        return '127.0.0.1'


class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet برای مدیریت کاربران
    """
    queryset = CustomUser.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageUsers]
    filter_backends = [RoleBasedFilterBackend, DateRangeFilter]
    search_fields = ['username', 'first_name', 'last_name', 'email']
    ordering_fields = ['username', 'first_name', 'last_name', 'created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """فیلتر QuerySet بر اساس نقش کاربر"""
        queryset = super().get_queryset()
        
        if self.request.user.is_superuser:
            return queryset
        
        if self.request.user.has_role('business_owner'):
            return queryset.filter(business=self.request.user.business)
        
        if self.request.user.has_role('customer'):
            return queryset.filter(id=self.request.user.id)
        
        return queryset.none()
    
    @action(detail=True, methods=['post'])
    def change_password(self, request, pk=None):
        """تغییر رمز عبور"""
        user = self.get_object()
        serializer = ChangePasswordSerializer(data=request.data)
        
        if serializer.is_valid():
            old_password = serializer.validated_data['old_password']
            new_password = serializer.validated_data['new_password']
            
            # بررسی رمز عبور قدیمی
            if not user.check_password(old_password):
                return Response({
                    'success': False,
                    'message': 'رمز عبور قدیمی اشتباه است'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # تغییر رمز عبور
            user.set_password(new_password)
            user.save()
            
            # ثبت لاگ
            AccessLog.objects.create(
                user=request.user,
                action='update',
                resource_type='user',
                resource_id=user.id,
                ip_address=self.get_client_ip(request),
                success=True
            )
            
            return Response({
                'success': True,
                'message': 'رمز عبور با موفقیت تغییر یافت'
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def assign_role(self, request, pk=None):
        """تخصیص نقش به کاربر"""
        user = self.get_object()
        role_id = request.data.get('role_id')
        business_id = request.data.get('business_id')
        
        if not role_id:
            return Response({
                'success': False,
                'message': 'شناسه نقش الزامی است'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            role = Role.objects.get(id=role_id)
            
            # ایجاد یا بروزرسانی نقش کاربر
            user_role, created = UserRole.objects.get_or_create(
                user=user,
                role=role,
                business=None,
                defaults={
                    'assigned_by': request.user,
                    'is_active': True
                }
            )
            
            if not created:
                user_role.is_active = True
                user_role.assigned_by = request.user
                user_role.save()
            
            # بروزرسانی نقش فعلی
            user.current_role = role
            user.save()
            
            return Response({
                'success': True,
                'message': f'نقش {role.display_name} با موفقیت تخصیص یافت'
            })
            
        except Role.DoesNotExist:
            return Response({
                'success': False,
                'message': 'نقش یافت نشد'
            }, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def deactivate(self, request, pk=None):
        """غیرفعال کردن کاربر"""
        user = self.get_object()
        user.is_active = False
        user.save()
        
        return Response({
            'success': True,
            'message': 'کاربر با موفقیت غیرفعال شد'
        })
    
    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        """فعال کردن کاربر"""
        user = self.get_object()
        user.is_active = True
        user.save()
        
        return Response({
            'success': True,
            'message': 'کاربر با موفقیت فعال شد'
        })
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class RoleViewSet(viewsets.ModelViewSet):
    """
    ViewSet برای مدیریت نقش‌ها
    """
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageUsers]
    filter_backends = [DateRangeFilter]
    search_fields = ['name', 'display_name', 'description']
    ordering_fields = ['name', 'display_name', 'created_at']
    ordering = ['name']
    
    @action(detail=True, methods=['post'])
    def assign_permission(self, request, pk=None):
        """تخصیص مجوز به نقش"""
        role = self.get_object()
        permission_id = request.data.get('permission_id')
        
        if not permission_id:
            return Response({
                'success': False,
                'message': 'شناسه مجوز الزامی است'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            from django.contrib.auth.models import Permission
            permission = Permission.objects.get(id=permission_id)
            role.permissions.add(permission)
            
            return Response({
                'success': True,
                'message': f'مجوز {permission.name} با موفقیت تخصیص یافت'
            })
            
        except Permission.DoesNotExist:
            return Response({
                'success': False,
                'message': 'مجوز یافت نشد'
            }, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def remove_permission(self, request, pk=None):
        """حذف مجوز از نقش"""
        role = self.get_object()
        permission_id = request.data.get('permission_id')
        
        if not permission_id:
            return Response({
                'success': False,
                'message': 'شناسه مجوز الزامی است'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            from django.contrib.auth.models import Permission
            permission = Permission.objects.get(id=permission_id)
            role.permissions.remove(permission)
            
            return Response({
                'success': True,
                'message': f'مجوز {permission.name} با موفقیت حذف شد'
            })
            
        except Permission.DoesNotExist:
            return Response({
                'success': False,
                'message': 'مجوز یافت نشد'
            }, status=status.HTTP_404_NOT_FOUND)


class AccessLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet برای مشاهده لاگ‌های دسترسی
    """
    queryset = AccessLog.objects.all()
    serializer_class = AccessLogSerializer
    permission_classes = [permissions.IsAuthenticated, CanViewAllOrders]
    filter_backends = [DateRangeFilter]
    search_fields = ['user__username', 'action', 'resource_type']
    ordering_fields = ['created_at', 'action', 'success']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """فیلتر QuerySet بر اساس نقش کاربر"""
        queryset = super().get_queryset()
        
        if self.request.user.is_superuser:
            return queryset
        
        if self.request.user.has_role('business_owner'):
            return queryset.filter(
                user__business=self.request.user.business
            )
        
        if self.request.user.has_role('customer'):
            return queryset.filter(user=self.request.user)
        
        return queryset.none()


class ProfileView(APIView):
    """
    View برای مدیریت پروفایل کاربر
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """دریافت اطلاعات پروفایل"""
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    def put(self, request):
        """بروزرسانی پروفایل"""
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'message': 'پروفایل با موفقیت بروزرسانی شد',
                'user': serializer.data
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def patch(self, request):
        """بروزرسانی جزئی پروفایل"""
        return self.put(request)


class MyBusinessesView(APIView):
    """
    View برای دریافت کسب‌وکارهای کاربر
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """دریافت لیست کسب‌وکارهای کاربر"""
        try:
            from apps.workshop.models import Business, BusinessUser
            
            # اگر کاربر superuser است، همه کسب‌وکارها را برگردان
            if request.user.is_superuser:
                businesses = Business.objects.filter(is_active=True)
            else:
                businesses = []
                
                # دریافت کسب‌وکارهای کاربر از طریق BusinessUser
                try:
                    business_users = BusinessUser.objects.filter(
                        user=request.user,
                        is_active=True
                    ).select_related('business')
                    
                    businesses = [bu.business for bu in business_users if bu.business and bu.business.is_active]
                except Exception as e:
                    logging.getLogger(__name__).warning(f'Error fetching business_users: {str(e)}')
                    businesses = []
                
                # همچنین اگر کاربر یک business دارد (از طریق Workshop model)، آن را اضافه کن
                # توجه: CustomUser.business به Workshop اشاره می‌کند، نه Business
                # پس این را بررسی نمی‌کنیم
            
            # Serialize businesses
            from apps.workshop.serializers import BusinessSerializer
            serializer = BusinessSerializer(businesses, many=True)
            
            return Response({
                'success': True,
                'businesses': serializer.data,
                'count': len(serializer.data)
            })
        except Exception as e:
            logging.getLogger(__name__).error(f'Error fetching businesses: {str(e)}', exc_info=True)
            return Response({
                'success': False,
                'message': f'خطا در دریافت کسب‌وکارها: {str(e)}',
                'businesses': [],
                'count': 0
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet برای مدیریت نقش‌ها
    """
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def available_roles(self, request):
        """دریافت نقش‌های موجود"""
        roles = Role.objects.filter(is_active=True)
        serializer = self.get_serializer(roles, many=True)
        return Response(serializer.data)

