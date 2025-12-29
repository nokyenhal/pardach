# apps/authentication/advanced_serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import CustomUser, Role
from .advanced_models import (
    PermissionTemplate, BusinessRole, UserBusinessRole,
    WorkshopRole, UserWorkshopRole, UserContext, PermissionRule
)
from apps.workshop.models import Business, Workshop

User = get_user_model()


class PermissionTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PermissionTemplate
        fields = '__all__'


class BusinessRoleSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(source='business.name', read_only=True)
    all_permissions = serializers.SerializerMethodField()
    
    class Meta:
        model = BusinessRole
        fields = '__all__'
    
    def get_all_permissions(self, obj):
        return obj.get_all_permissions()


class UserBusinessRoleSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)
    business_name = serializers.CharField(source='business.name', read_only=True)
    role_name = serializers.CharField(source='business_role.name', read_only=True)
    role_permissions = serializers.SerializerMethodField()
    
    class Meta:
        model = UserBusinessRole
        fields = '__all__'
    
    def get_role_permissions(self, obj):
        return obj.business_role.get_all_permissions()


class WorkshopRoleSerializer(serializers.ModelSerializer):
    workshop_name = serializers.CharField(source='workshop.name', read_only=True)
    all_permissions = serializers.SerializerMethodField()
    
    class Meta:
        model = WorkshopRole
        fields = '__all__'
    
    def get_all_permissions(self, obj):
        return obj.get_all_permissions()


class UserWorkshopRoleSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)
    workshop_name = serializers.CharField(source='workshop.name', read_only=True)
    role_name = serializers.CharField(source='workshop_role.name', read_only=True)
    role_permissions = serializers.SerializerMethodField()
    
    class Meta:
        model = UserWorkshopRole
        fields = '__all__'
    
    def get_role_permissions(self, obj):
        return obj.workshop_role.get_all_permissions()


class UserContextSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)
    current_business_name = serializers.CharField(source='current_business.name', read_only=True)
    current_workshop_name = serializers.CharField(source='current_workshop.name', read_only=True)
    effective_permissions = serializers.SerializerMethodField()
    accessible_businesses = serializers.SerializerMethodField()
    accessible_workshops = serializers.SerializerMethodField()
    
    class Meta:
        model = UserContext
        fields = '__all__'
    
    def get_effective_permissions(self, obj):
        return obj.get_effective_permissions()
    
    def get_accessible_businesses(self, obj):
        return list(obj.get_accessible_businesses())
    
    def get_accessible_workshops(self, obj):
        return list(obj.get_accessible_workshops())


class PermissionRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = PermissionRule
        fields = '__all__'


class UserWithContextSerializer(serializers.ModelSerializer):
    """سریالایزر کاربر با زمینه کاری"""
    user_context = UserContextSerializer(read_only=True)
    all_business_roles = UserBusinessRoleSerializer(source='user_business_roles', many=True, read_only=True)
    all_workshop_roles = UserWorkshopRoleSerializer(source='user_workshop_roles', many=True, read_only=True)
    
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'phone_number',
            'is_active', 'is_verified', 'created_at', 'updated_at',
            'user_context', 'all_business_roles', 'all_workshop_roles'
        ]


class BusinessWithRolesSerializer(serializers.ModelSerializer):
    """سریالایزر کسب‌وکار با نقش‌ها"""
    business_roles = BusinessRoleSerializer(many=True, read_only=True)
    employees_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Business
        fields = '__all__'
    
    def get_employees_count(self, obj):
        return obj.user_business_roles.filter(is_active=True).count()


class WorkshopWithRolesSerializer(serializers.ModelSerializer):
    """سریالایزر کارگاه با نقش‌ها"""
    workshop_roles = WorkshopRoleSerializer(many=True, read_only=True)
    staff_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Workshop
        fields = '__all__'
    
    def get_staff_count(self, obj):
        return obj.user_workshop_roles.filter(is_active=True).count()


class AssignBusinessRoleSerializer(serializers.Serializer):
    """سریالایزر اختصاص نقش کسب‌وکار"""
    user_id = serializers.IntegerField()
    business_id = serializers.IntegerField()
    business_role_id = serializers.IntegerField()
    is_primary = serializers.BooleanField(default=False)
    
    def validate(self, data):
        # بررسی وجود کاربر
        try:
            user = User.objects.get(id=data['user_id'])
        except User.DoesNotExist:
            raise serializers.ValidationError("کاربر یافت نشد.")
        
        # بررسی وجود کسب‌وکار
        try:
            business = Business.objects.get(id=data['business_id'])
        except Business.DoesNotExist:
            raise serializers.ValidationError("کسب‌وکار یافت نشد.")
        
        # بررسی وجود نقش کسب‌وکار
        try:
            business_role = BusinessRole.objects.get(id=data['business_role_id'])
        except BusinessRole.DoesNotExist:
            raise serializers.ValidationError("نقش کسب‌وکار یافت نشد.")
        
        # بررسی مطابقت کسب‌وکار با نقش
        if business_role.business != business:
            raise serializers.ValidationError("نقش متعلق به این کسب‌وکار نیست.")
        
        return data


class AssignWorkshopRoleSerializer(serializers.Serializer):
    """سریالایزر اختصاص نقش کارگاه"""
    user_id = serializers.IntegerField()
    workshop_id = serializers.IntegerField()
    workshop_role_id = serializers.IntegerField()
    is_primary = serializers.BooleanField(default=False)
    
    def validate(self, data):
        # بررسی وجود کاربر
        try:
            user = User.objects.get(id=data['user_id'])
        except User.DoesNotExist:
            raise serializers.ValidationError("کاربر یافت نشد.")
        
        # بررسی وجود کارگاه
        try:
            workshop = Workshop.objects.get(id=data['workshop_id'])
        except Workshop.DoesNotExist:
            raise serializers.ValidationError("کارگاه یافت نشد.")
        
        # بررسی وجود نقش کارگاه
        try:
            workshop_role = WorkshopRole.objects.get(id=data['workshop_role_id'])
        except WorkshopRole.DoesNotExist:
            raise serializers.ValidationError("نقش کارگاه یافت نشد.")
        
        # بررسی مطابقت کارگاه با نقش
        if workshop_role.workshop != workshop:
            raise serializers.ValidationError("نقش متعلق به این کارگاه نیست.")
        
        return data


class SwitchContextSerializer(serializers.Serializer):
    """سریالایزر تغییر زمینه کاری"""
    business_id = serializers.IntegerField(required=False, allow_null=True)
    workshop_id = serializers.IntegerField(required=False, allow_null=True)
    
    def validate(self, data):
        user = self.context['request'].user
        
        # بررسی دسترسی به کسب‌وکار
        if data.get('business_id'):
            if not user.user_business_roles.filter(
                business_id=data['business_id'], 
                is_active=True
            ).exists():
                raise serializers.ValidationError("دسترسی به این کسب‌وکار ندارید.")
        
        # بررسی دسترسی به کارگاه
        if data.get('workshop_id'):
            if not user.user_workshop_roles.filter(
                workshop_id=data['workshop_id'], 
                is_active=True
            ).exists():
                raise serializers.ValidationError("دسترسی به این کارگاه ندارید.")
        
        return data
