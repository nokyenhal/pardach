"""
Serializer های احراز هویت و مدیریت کاربران
"""

from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from .models import CustomUser, Role, UserRole, BusinessPermission, AccessLog


class RoleNestedSerializer(serializers.ModelSerializer):
    """Serializer برای نمایش nested role"""
    permissions = serializers.SerializerMethodField()
    custom_permissions = serializers.SerializerMethodField()
    
    class Meta:
        model = Role
        fields = ['id', 'name', 'display_name', 'description', 'permissions', 'custom_permissions']
    
    def get_permissions(self, obj):
        """دریافت مجوزهای Django"""
        return [
            {
                'id': str(perm.id),
                'name': perm.codename,
                'display_name': perm.name,
                'description': ''
            }
            for perm in obj.permissions.all()
        ]
    
    def get_custom_permissions(self, obj):
        """دریافت مجوزهای custom برای Frontend"""
        from .permission_mapper import get_role_permissions
        return get_role_permissions(obj.name)


class BusinessNestedSerializer(serializers.ModelSerializer):
    """Serializer برای نمایش nested business"""
    
    class Meta:
        from apps.workshop.models import Workshop
        model = Workshop
        fields = ['id', 'name', 'code', 'description', 'is_active']


class UserSerializer(serializers.ModelSerializer):
    """Serializer برای کاربران"""
    
    current_role = RoleNestedSerializer(read_only=True)
    business = BusinessNestedSerializer(read_only=True)
    current_role_display = serializers.CharField(source='get_current_role_display', read_only=True)
    business_name = serializers.CharField(source='business.name', read_only=True)
    full_name = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'address', 'avatar', 'current_role', 'current_role_display',
            'business', 'business_name', 'is_active', 'is_staff', 'is_superuser',
            'is_verified', 'email_verified', 'phone_verified', 'last_login', 'last_activity',
            'created_at', 'updated_at', 'permissions'
        ]
        read_only_fields = [
            'id', 'last_login', 'last_activity', 'created_at', 'updated_at',
            'current_role_display', 'business_name', 'permissions', 'is_staff', 'is_superuser'
        ]
    
    def get_full_name(self, obj):
        """دریافت نام کامل"""
        return f"{obj.first_name} {obj.last_name}".strip()
    
    def get_permissions(self, obj):
        """دریافت مجوزهای کاربر"""
        permissions_data = {}
        
        if obj.current_role:
            # Boolean permissions (backward compatibility)
            permissions_data['boolean'] = {
                'can_create_orders': obj.current_role.can_create_orders,
                'can_assign_set_designers': obj.current_role.can_assign_set_designers,
                'can_approve_set_designs': obj.current_role.can_approve_set_designs,
                'can_manage_templates': obj.current_role.can_manage_templates,
                'can_view_all_orders': obj.current_role.can_view_all_orders,
                'can_manage_users': obj.current_role.can_manage_users,
            }
            
            # Custom permissions (Frontend format)
            from .permission_mapper import get_role_permissions
            permissions_data['custom'] = get_role_permissions(obj.current_role.name)
        
        return permissions_data
    
    def validate_email(self, value):
        """اعتبارسنجی ایمیل"""
        if CustomUser.objects.filter(email=value).exclude(id=self.instance.id if self.instance else None).exists():
            raise serializers.ValidationError("کاربری با این ایمیل قبلاً ثبت‌نام کرده است")
        return value
    
    def validate_username(self, value):
        """اعتبارسنجی نام کاربری"""
        if CustomUser.objects.filter(username=value).exclude(id=self.instance.id if self.instance else None).exists():
            raise serializers.ValidationError("کاربری با این نام کاربری قبلاً ثبت‌نام کرده است")
        return value


class RoleSerializer(serializers.ModelSerializer):
    """Serializer برای نقش‌ها"""
    
    permissions_count = serializers.SerializerMethodField()
    users_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Role
        fields = [
            'id', 'name', 'display_name', 'description', 'is_active',
            'can_create_orders', 'can_assign_set_designers', 'can_approve_set_designs',
            'can_manage_templates', 'can_view_all_orders', 'can_manage_users',
            'created_at', 'updated_at', 'permissions_count', 'users_count'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'permissions_count', 'users_count']
    
    def get_permissions_count(self, obj):
        """تعداد مجوزهای نقش"""
        return obj.permissions.count()
    
    def get_users_count(self, obj):
        """تعداد کاربران با این نقش"""
        return obj.users_with_role.count()


class UserRoleSerializer(serializers.ModelSerializer):
    """Serializer برای نقش‌های کاربران"""
    
    user_name = serializers.CharField(source='user.username', read_only=True)
    role_name = serializers.CharField(source='role.display_name', read_only=True)
    business_name = serializers.CharField(source='business.name', read_only=True)
    assigned_by_name = serializers.CharField(source='assigned_by.username', read_only=True)
    
    class Meta:
        model = UserRole
        fields = [
            'id', 'user', 'user_name', 'role', 'role_name', 'business', 'business_name',
            'is_active', 'assigned_by', 'assigned_by_name', 'assigned_at'
        ]
        read_only_fields = ['id', 'assigned_at']


class BusinessPermissionSerializer(serializers.ModelSerializer):
    """Serializer برای مجوزهای کسب‌وکار"""
    
    user_name = serializers.CharField(source='user.username', read_only=True)
    business_name = serializers.CharField(source='business.name', read_only=True)
    granted_by_name = serializers.CharField(source='granted_by.username', read_only=True)
    is_valid = serializers.SerializerMethodField()
    
    class Meta:
        model = BusinessPermission
        fields = [
            'id', 'user', 'user_name', 'business', 'business_name',
            'permission', 'granted_by', 'granted_by_name', 'granted_at',
            'expires_at', 'is_active', 'is_valid'
        ]
        read_only_fields = ['id', 'granted_at']
    
    def get_is_valid(self, obj):
        """بررسی اعتبار مجوز"""
        return obj.is_valid()


class AccessLogSerializer(serializers.ModelSerializer):
    """Serializer برای لاگ‌های دسترسی"""
    
    user_name = serializers.CharField(source='user.username', read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    
    class Meta:
        model = AccessLog
        fields = [
            'id', 'user', 'user_name', 'action', 'action_display',
            'resource_type', 'resource_id', 'ip_address', 'user_agent',
            'success', 'error_message', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class LoginSerializer(serializers.Serializer):
    """Serializer برای ورود"""
    
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True)
    
    def validate(self, attrs):
        """اعتبارسنجی اطلاعات ورود"""
        import logging
        logger = logging.getLogger(__name__)
        
        username = attrs.get('username')
        password = attrs.get('password')
        
        # Log original values (without password for security)
        logger.debug(f'Login attempt - username: {username}, password_length: {len(password) if password else 0}')
        
        # Trim whitespace from username and password
        if username:
            username = username.strip()
            attrs['username'] = username
            logger.debug(f'Username after trim: "{username}"')
        if password:
            password = password.strip()
            attrs['password'] = password
            logger.debug(f'Password length after trim: {len(password)}')
        
        if not username or not password:
            logger.warning(f'Missing credentials - username: {bool(username)}, password: {bool(password)}')
            raise serializers.ValidationError('نام کاربری و رمز عبور الزامی است')
        
        if username and password:
            logger.debug(f'Attempting authentication for username: {username}')
            user = authenticate(username=username, password=password)
            if not user:
                logger.warning(f'Authentication failed for username: {username}')
                raise serializers.ValidationError({'non_field_errors': ['نام کاربری یا رمز عبور اشتباه است']})
            if not user.is_active:
                logger.warning(f'Inactive account attempt: {username}')
                raise serializers.ValidationError({'account': ['حساب کاربری شما غیرفعال است']})
            logger.info(f'Successful authentication for user: {username}')
            attrs['user'] = user
        
        return attrs


class RegisterSerializer(serializers.Serializer):
    """Serializer برای ثبت‌نام"""
    
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    first_name = serializers.CharField(max_length=30, required=False)
    last_name = serializers.CharField(max_length=30, required=False)
    phone = serializers.CharField(max_length=20, required=False)
    address = serializers.CharField(required=False)
    role = serializers.CharField(required=False)
    
    def validate_username(self, value):
        """اعتبارسنجی نام کاربری"""
        if CustomUser.objects.filter(username=value).exists():
            raise serializers.ValidationError('کاربری با این نام کاربری قبلاً ثبت‌نام کرده است')
        return value
    
    def validate_email(self, value):
        """اعتبارسنجی ایمیل"""
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError('کاربری با این ایمیل قبلاً ثبت‌نام کرده است')
        return value
    
    def validate(self, attrs):
        """اعتبارسنجی کلی"""
        password = attrs.get('password')
        password_confirm = attrs.get('password_confirm')
        
        if password != password_confirm:
            raise serializers.ValidationError('رمز عبور و تأیید رمز عبور مطابقت ندارند')
        
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer برای تغییر رمز عبور"""
    
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True)
    
    def validate_old_password(self, value):
        """اعتبارسنجی رمز عبور قدیمی"""
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('رمز عبور قدیمی اشتباه است')
        return value
    
    def validate(self, attrs):
        """اعتبارسنجی کلی"""
        new_password = attrs.get('new_password')
        new_password_confirm = attrs.get('new_password_confirm')
        
        if new_password != new_password_confirm:
            raise serializers.ValidationError('رمز عبور جدید و تأیید رمز عبور مطابقت ندارند')
        
        return attrs


class TokenRefreshSerializer(serializers.Serializer):
    """Serializer برای تازه‌سازی token"""
    
    refresh_token = serializers.CharField()
    
    def validate_refresh_token(self, value):
        """اعتبارسنجی refresh token"""
        if not value:
            raise serializers.ValidationError('Refresh token الزامی است')
        return value


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer برای پروفایل کاربر"""
    
    current_role_display = serializers.CharField(source='get_current_role_display', read_only=True)
    business_name = serializers.CharField(source='business.name', read_only=True)
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'address', 'avatar', 'current_role', 'current_role_display',
            'business', 'business_name', 'is_verified', 'email_verified',
            'phone_verified', 'last_login', 'created_at'
        ]
        read_only_fields = [
            'id', 'username', 'current_role', 'current_role_display',
            'business_name', 'is_verified', 'email_verified', 'phone_verified',
            'last_login', 'created_at'
        ]
    
    def get_full_name(self, obj):
        """دریافت نام کامل"""
        return f"{obj.first_name} {obj.last_name}".strip()


class RolePermissionSerializer(serializers.Serializer):
    """Serializer برای مجوزهای نقش"""
    
    permission_id = serializers.IntegerField()
    permission_name = serializers.CharField(read_only=True)
    permission_codename = serializers.CharField(read_only=True)
    is_assigned = serializers.BooleanField(read_only=True)


class UserRoleAssignmentSerializer(serializers.Serializer):
    """Serializer برای تخصیص نقش به کاربر"""
    
    user_id = serializers.IntegerField()
    role_id = serializers.IntegerField()
    business_id = serializers.IntegerField(required=False)
    
    def validate_user_id(self, value):
        """اعتبارسنجی شناسه کاربر"""
        try:
            CustomUser.objects.get(id=value)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError('کاربر یافت نشد')
        return value
    
    def validate_role_id(self, value):
        """اعتبارسنجی شناسه نقش"""
        try:
            Role.objects.get(id=value)
        except Role.DoesNotExist:
            raise serializers.ValidationError('نقش یافت نشد')
        return value
    
    def validate_business_id(self, value):
        """اعتبارسنجی شناسه کسب‌وکار"""
        if value:
            try:
                from apps.workshop.models import Workshop
                Workshop.objects.get(id=value)
            except Workshop.DoesNotExist:
                raise serializers.ValidationError('کسب‌وکار یافت نشد')
        return value


class BusinessPermissionAssignmentSerializer(serializers.Serializer):
    """Serializer برای تخصیص مجوز کسب‌وکار"""
    
    user_id = serializers.IntegerField()
    business_id = serializers.IntegerField()
    permission = serializers.CharField(max_length=100)
    expires_at = serializers.DateTimeField(required=False)
    
    def validate_user_id(self, value):
        """اعتبارسنجی شناسه کاربر"""
        try:
            CustomUser.objects.get(id=value)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError('کاربر یافت نشد')
        return value
    
    def validate_business_id(self, value):
        """اعتبارسنجی شناسه کسب‌وکار"""
        try:
            from apps.workshop.models import Workshop
            Workshop.objects.get(id=value)
        except Workshop.DoesNotExist:
            raise serializers.ValidationError('کسب‌وکار یافت نشد')
        return value


class UserStatsSerializer(serializers.Serializer):
    """Serializer برای آمار کاربران"""
    
    total_users = serializers.IntegerField()
    active_users = serializers.IntegerField()
    users_by_role = serializers.DictField()
    recent_logins = serializers.IntegerField()
    users_by_business = serializers.DictField()


class PermissionMatrixSerializer(serializers.Serializer):
    """Serializer برای ماتریس مجوزها"""
    
    roles = serializers.ListField()
    permissions = serializers.ListField()
    matrix = serializers.DictField()

