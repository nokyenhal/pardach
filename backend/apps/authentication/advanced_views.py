# apps/authentication/advanced_views.py
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.shortcuts import get_object_or_404

from .models import CustomUser
from .advanced_models import (
    PermissionTemplate, BusinessRole, UserBusinessRole,
    WorkshopRole, UserWorkshopRole, UserContext, PermissionRule
)
from .advanced_serializers import (
    PermissionTemplateSerializer, BusinessRoleSerializer, UserBusinessRoleSerializer,
    WorkshopRoleSerializer, UserWorkshopRoleSerializer, UserContextSerializer,
    PermissionRuleSerializer, UserWithContextSerializer, BusinessWithRolesSerializer,
    WorkshopWithRolesSerializer, AssignBusinessRoleSerializer, AssignWorkshopRoleSerializer,
    SwitchContextSerializer
)
from apps.workshop.models import Business, Workshop


class PermissionTemplateViewSet(viewsets.ModelViewSet):
    """مدیریت قالب‌های مجوز"""
    queryset = PermissionTemplate.objects.all()
    serializer_class = PermissionTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return PermissionTemplate.objects.filter(is_active=True)


class BusinessRoleViewSet(viewsets.ModelViewSet):
    """مدیریت نقش‌های کسب‌وکار"""
    queryset = BusinessRole.objects.all()
    serializer_class = BusinessRoleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        business_id = self.request.query_params.get('business_id')
        if business_id:
            return BusinessRole.objects.filter(business_id=business_id, is_active=True)
        return BusinessRole.objects.filter(is_active=True)
    
    @action(detail=True, methods=['post'])
    def assign_to_user(self, request, pk=None):
        """اختصاص نقش به کاربر"""
        business_role = self.get_object()
        serializer = AssignBusinessRoleSerializer(data=request.data)
        
        if serializer.is_valid():
            data = serializer.validated_data
            
            # ایجاد یا به‌روزرسانی نقش کاربر
            user_business_role, created = UserBusinessRole.objects.get_or_create(
                user_id=data['user_id'],
                business=business_role.business,
                business_role=business_role,
                defaults={
                    'is_primary': data['is_primary'],
                    'assigned_by': request.user
                }
            )
            
            if not created:
                user_business_role.is_primary = data['is_primary']
                user_business_role.assigned_by = request.user
                user_business_role.save()
            
            return Response({
                'message': 'نقش با موفقیت اختصاص داده شد.',
                'user_business_role': UserBusinessRoleSerializer(user_business_role).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserBusinessRoleViewSet(viewsets.ModelViewSet):
    """مدیریت نقش‌های کاربران در کسب‌وکار"""
    queryset = UserBusinessRole.objects.all()
    serializer_class = UserBusinessRoleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user_id = self.request.query_params.get('user_id')
        business_id = self.request.query_params.get('business_id')
        
        queryset = UserBusinessRole.objects.filter(is_active=True)
        
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if business_id:
            queryset = queryset.filter(business_id=business_id)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def set_primary(self, request, pk=None):
        """تنظیم نقش به عنوان نقش اصلی"""
        user_business_role = self.get_object()
        
        # حذف نقش اصلی قبلی
        UserBusinessRole.objects.filter(
            user=user_business_role.user,
            business=user_business_role.business,
            is_primary=True
        ).update(is_primary=False)
        
        # تنظیم نقش جدید به عنوان اصلی
        user_business_role.is_primary = True
        user_business_role.save()
        
        return Response({
            'message': 'نقش اصلی با موفقیت تغییر کرد.'
        }, status=status.HTTP_200_OK)


class WorkshopRoleViewSet(viewsets.ModelViewSet):
    """مدیریت نقش‌های کارگاه"""
    queryset = WorkshopRole.objects.all()
    serializer_class = WorkshopRoleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        workshop_id = self.request.query_params.get('workshop_id')
        if workshop_id:
            return WorkshopRole.objects.filter(workshop_id=workshop_id, is_active=True)
        return WorkshopRole.objects.filter(is_active=True)
    
    @action(detail=True, methods=['post'])
    def assign_to_user(self, request, pk=None):
        """اختصاص نقش به کاربر"""
        workshop_role = self.get_object()
        serializer = AssignWorkshopRoleSerializer(data=request.data)
        
        if serializer.is_valid():
            data = serializer.validated_data
            
            # ایجاد یا به‌روزرسانی نقش کاربر
            user_workshop_role, created = UserWorkshopRole.objects.get_or_create(
                user_id=data['user_id'],
                workshop=workshop_role.workshop,
                workshop_role=workshop_role,
                defaults={
                    'is_primary': data['is_primary'],
                    'assigned_by': request.user
                }
            )
            
            if not created:
                user_workshop_role.is_primary = data['is_primary']
                user_workshop_role.assigned_by = request.user
                user_workshop_role.save()
            
            return Response({
                'message': 'نقش با موفقیت اختصاص داده شد.',
                'user_workshop_role': UserWorkshopRoleSerializer(user_workshop_role).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserWorkshopRoleViewSet(viewsets.ModelViewSet):
    """مدیریت نقش‌های کاربران در کارگاه"""
    queryset = UserWorkshopRole.objects.all()
    serializer_class = UserWorkshopRoleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user_id = self.request.query_params.get('user_id')
        workshop_id = self.request.query_params.get('workshop_id')
        
        queryset = UserWorkshopRole.objects.filter(is_active=True)
        
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if workshop_id:
            queryset = queryset.filter(workshop_id=workshop_id)
        
        return queryset


class UserContextViewSet(viewsets.ModelViewSet):
    """مدیریت زمینه کاری کاربران"""
    queryset = UserContext.objects.all()
    serializer_class = UserContextSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def my_context(self, request):
        """دریافت زمینه کاری کاربر فعلی"""
        try:
            user_context = request.user.user_context
            serializer = self.get_serializer(user_context)
            return Response(serializer.data)
        except UserContext.DoesNotExist:
            return Response({
                'message': 'زمینه کاری یافت نشد.'
            }, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def switch_context(self, request):
        """تغییر زمینه کاری"""
        serializer = SwitchContextSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            data = serializer.validated_data
            
            # دریافت یا ایجاد زمینه کاری
            user_context, created = UserContext.objects.get_or_create(
                user=request.user,
                defaults={}
            )
            
            # به‌روزرسانی زمینه کاری
            if data.get('business_id'):
                business = get_object_or_404(Business, id=data['business_id'])
                user_context.current_business = business
                
                # تنظیم نقش اصلی کسب‌وکار
                primary_business_role = UserBusinessRole.objects.filter(
                    user=request.user,
                    business=business,
                    is_primary=True,
                    is_active=True
                ).first()
                user_context.current_business_role = primary_business_role
            else:
                user_context.current_business = None
                user_context.current_business_role = None
            
            if data.get('workshop_id'):
                workshop = get_object_or_404(Workshop, id=data['workshop_id'])
                user_context.current_workshop = workshop
                
                # تنظیم نقش اصلی کارگاه
                primary_workshop_role = UserWorkshopRole.objects.filter(
                    user=request.user,
                    workshop=workshop,
                    is_primary=True,
                    is_active=True
                ).first()
                user_context.current_workshop_role = primary_workshop_role
            else:
                user_context.current_workshop = None
                user_context.current_workshop_role = None
            
            user_context.save()
            
            return Response({
                'message': 'زمینه کاری با موفقیت تغییر کرد.',
                'user_context': UserContextSerializer(user_context).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserWithContextViewSet(viewsets.ReadOnlyModelViewSet):
    """نمایش کاربران با زمینه کاری"""
    queryset = CustomUser.objects.all()
    serializer_class = UserWithContextSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        business_id = self.request.query_params.get('business_id')
        workshop_id = self.request.query_params.get('workshop_id')
        
        queryset = CustomUser.objects.filter(is_active=True)
        
        if business_id:
            queryset = queryset.filter(user_business_roles__business_id=business_id, user_business_roles__is_active=True)
        
        if workshop_id:
            queryset = queryset.filter(user_workshop_roles__workshop_id=workshop_id, user_workshop_roles__is_active=True)
        
        return queryset.distinct()


class BusinessWithRolesViewSet(viewsets.ReadOnlyModelViewSet):
    """نمایش کسب‌وکارها با نقش‌ها"""
    queryset = Business.objects.all()
    serializer_class = BusinessWithRolesSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Business.objects.filter(is_active=True)


class WorkshopWithRolesViewSet(viewsets.ReadOnlyModelViewSet):
    """نمایش کارگاه‌ها با نقش‌ها"""
    queryset = Workshop.objects.all()
    serializer_class = WorkshopWithRolesSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Workshop.objects.filter(is_active=True)


class PermissionRuleViewSet(viewsets.ModelViewSet):
    """مدیریت قوانین مجوز"""
    queryset = PermissionRule.objects.all()
    serializer_class = PermissionRuleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return PermissionRule.objects.filter(is_active=True)
