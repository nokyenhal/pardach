"""
فیلترهای دیتاست بر اساس نقش و مجوزها
"""

from django.db import models
from rest_framework import filters
from .models import CustomUser, Role, BusinessPermission


class RoleBasedFilterBackend(filters.BaseFilterBackend):
    """
    فیلتر پایه برای محدود کردن دیتاست بر اساس نقش کاربر
    """
    
    def filter_queryset(self, request, queryset, view):
        user = request.user
        
        if not user.is_authenticated:
            return queryset.none()
        
        if user.is_superuser:
            return queryset
        
        # فیلتر بر اساس نقش
        return self.apply_role_filters(queryset, user)
    
    def apply_role_filters(self, queryset, user):
        """اعمال فیلترهای نقش"""
        if user.has_role('admin'):
            return queryset
        
        if user.has_role('business_owner'):
            return self.filter_for_business_owner(queryset, user)
        
        if user.has_role('set_designer'):
            return self.filter_for_set_designer(queryset, user)
        
        if user.has_role('customer'):
            return self.filter_for_customer(queryset, user)
        
        return queryset.none()
    
    def filter_for_business_owner(self, queryset, user):
        """فیلتر برای مدیر کارگاه"""
        if hasattr(queryset.model, 'business'):
            return queryset.filter(business=user.business)
        
        if hasattr(queryset.model, 'order') and hasattr(queryset.model.order.field.related_model, 'business'):
            return queryset.filter(order__business=user.business)
        
        return queryset
    
    def filter_for_set_designer(self, queryset, user):
        """فیلتر برای ست‌بند"""
        if hasattr(queryset.model, 'assigned_to'):
            return queryset.filter(assigned_to=user)
        
        if hasattr(queryset.model, 'order') and hasattr(queryset.model.order.field.related_model, 'assigned_to'):
            return queryset.filter(order__assigned_to=user)
        
        return queryset
    
    def filter_for_customer(self, queryset, user):
        """فیلتر برای مشتری"""
        if hasattr(queryset.model, 'customer'):
            return queryset.filter(customer=user)
        
        if hasattr(queryset.model, 'order') and hasattr(queryset.model.order.field.related_model, 'customer'):
            return queryset.filter(order__customer=user)
        
        return queryset


class OrderFilterBackend(RoleBasedFilterBackend):
    """
    فیلتر خاص برای سفارش‌ها
    """
    
    def filter_for_business_owner(self, queryset, user):
        """فیلتر سفارش‌ها برای مدیر کارگاه"""
        return queryset.filter(business=user.business)
    
    def filter_for_set_designer(self, queryset, user):
        """فیلتر سفارش‌ها برای ست‌بند"""
        return queryset.filter(assigned_to=user)
    
    def filter_for_customer(self, queryset, user):
        """فیلتر سفارش‌ها برای مشتری"""
        return queryset.filter(customer=user)


class SetDesignFilterBackend(RoleBasedFilterBackend):
    """
    فیلتر خاص برای ست‌بندی‌ها
    """
    
    def filter_for_business_owner(self, queryset, user):
        """فیلتر ست‌بندی‌ها برای مدیر کارگاه"""
        return queryset.filter(order__business=user.business)
    
    def filter_for_set_designer(self, queryset, user):
        """فیلتر ست‌بندی‌ها برای ست‌بند"""
        return queryset.filter(assigned_to=user)
    
    def filter_for_customer(self, queryset, user):
        """فیلتر ست‌بندی‌ها برای مشتری"""
        return queryset.filter(order__customer=user)


class TemplateFilterBackend(RoleBasedFilterBackend):
    """
    فیلتر خاص برای قالب‌ها
    """
    
    def filter_for_business_owner(self, queryset, user):
        """فیلتر قالب‌ها برای مدیر کارگاه"""
        # مدیر کارگاه فقط قالب‌های عمومی و قالب‌های کارگاهش را می‌بیند
        return queryset.filter(
            models.Q(is_public=True) | 
            models.Q(business=user.business)
        )
    
    def filter_for_customer(self, queryset, user):
        """فیلتر قالب‌ها برای مشتری"""
        # مشتری فقط قالب‌های عمومی را می‌بیند
        return queryset.filter(is_public=True)


class DesignFilterBackend(RoleBasedFilterBackend):
    """
    فیلتر خاص برای طرح‌ها
    """
    
    def filter_for_business_owner(self, queryset, user):
        """فیلتر طرح‌ها برای مدیر کارگاه"""
        # مدیر کارگاه همه طرح‌ها را می‌بیند
        return queryset
    
    def filter_for_customer(self, queryset, user):
        """فیلتر طرح‌ها برای مشتری"""
        # مشتری فقط طرح‌های عمومی را می‌بیند
        return queryset.filter(is_public=True)


class UserFilterBackend(RoleBasedFilterBackend):
    """
    فیلتر خاص برای کاربران
    """
    
    def filter_for_business_owner(self, queryset, user):
        """فیلتر کاربران برای مدیر کارگاه"""
        # مدیر کارگاه فقط کاربران کارگاهش را می‌بیند
        return queryset.filter(business=user.business)
    
    def filter_for_customer(self, queryset, user):
        """فیلتر کاربران برای مشتری"""
        # مشتری فقط خودش را می‌بیند
        return queryset.filter(id=user.id)


class BusinessPermissionFilterBackend(filters.BaseFilterBackend):
    """
    فیلتر بر اساس مجوزهای کسب‌وکار
    """
    
    def filter_queryset(self, request, queryset, view):
        user = request.user
        
        if not user.is_authenticated:
            return queryset.none()
        
        if user.is_superuser:
            return queryset
        
        # فیلتر بر اساس مجوزهای کسب‌وکار
        return self.apply_business_permissions(queryset, user)
    
    def apply_business_permissions(self, queryset, user):
        """اعمال مجوزهای کسب‌وکار"""
        if not user.business:
            return queryset.none()
        
        # بررسی مجوزهای فعال
        active_permissions = BusinessPermission.objects.filter(
            user=user,
            business=user.business,
            is_active=True
        ).values_list('permission', flat=True)
        
        # اعمال فیلتر بر اساس مجوزها
        if 'view_all_orders' in active_permissions:
            return queryset.filter(business=user.business)
        
        if 'view_own_orders' in active_permissions:
            return queryset.filter(customer=user)
        
        return queryset.none()


class DateRangeFilter(filters.BaseFilterBackend):
    """
    فیلتر بازه تاریخ
    """
    
    def filter_queryset(self, request, queryset, view):
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        
        if start_date:
            queryset = queryset.filter(created_at__date__gte=start_date)
        
        if end_date:
            queryset = queryset.filter(created_at__date__lte=end_date)
        
        return queryset


class StatusFilter(filters.BaseFilterBackend):
    """
    فیلتر وضعیت
    """
    
    def filter_queryset(self, request, queryset, view):
        status = request.query_params.get('status')
        
        if status:
            queryset = queryset.filter(status=status)
        
        return queryset


class BusinessFilter(filters.BaseFilterBackend):
    """
    فیلتر کسب‌وکار
    """
    
    def filter_queryset(self, request, queryset, view):
        business_id = request.query_params.get('business')
        
        if business_id:
            queryset = queryset.filter(business_id=business_id)
        
        return queryset


class AssignedToFilter(filters.BaseFilterBackend):
    """
    فیلتر تخصیص‌یافته به
    """
    
    def filter_queryset(self, request, queryset, view):
        assigned_to = request.query_params.get('assigned_to')
        
        if assigned_to:
            queryset = queryset.filter(assigned_to_id=assigned_to)
        
        return queryset


class CustomerFilter(filters.BaseFilterBackend):
    """
    فیلتر مشتری
    """
    
    def filter_queryset(self, request, queryset, view):
        customer_id = request.query_params.get('customer')
        
        if customer_id:
            queryset = queryset.filter(customer_id=customer_id)
        
        return queryset


class FileTypeFilter(filters.BaseFilterBackend):
    """
    فیلتر نوع فایل
    """
    
    def filter_queryset(self, request, queryset, view):
        file_type = request.query_params.get('file_type')
        
        if file_type:
            queryset = queryset.filter(file_type=file_type)
        
        return queryset


class QualityScoreFilter(filters.BaseFilterBackend):
    """
    فیلتر امتیاز کیفیت
    """
    
    def filter_queryset(self, request, queryset, view):
        min_quality = request.query_params.get('min_quality')
        max_quality = request.query_params.get('max_quality')
        
        if min_quality:
            queryset = queryset.filter(quality_score__gte=min_quality)
        
        if max_quality:
            queryset = queryset.filter(quality_score__lte=max_quality)
        
        return queryset


class CombinedFilterBackend(filters.BaseFilterBackend):
    """
    فیلتر ترکیبی که چندین فیلتر را اعمال می‌کند
    """
    
    def __init__(self, filter_backends=None):
        self.filter_backends = filter_backends or []
    
    def filter_queryset(self, request, queryset, view):
        for filter_backend in self.filter_backends:
            queryset = filter_backend().filter_queryset(request, queryset, view)
        return queryset


def get_filter_backends_for_model(model_class):
    """
    دریافت فیلترهای مناسب برای هر مدل
    """
    model_name = model_class.__name__.lower()
    
    if 'order' in model_name:
        return [OrderFilterBackend, DateRangeFilter, StatusFilter, BusinessFilter, CustomerFilter]
    
    if 'setdesign' in model_name:
        return [SetDesignFilterBackend, DateRangeFilter, FileTypeFilter, QualityScoreFilter, AssignedToFilter]
    
    if 'template' in model_name:
        return [TemplateFilterBackend, BusinessFilter]
    
    if 'design' in model_name:
        return [DesignFilterBackend, BusinessFilter]
    
    if 'user' in model_name:
        return [UserFilterBackend, BusinessFilter]
    
    return [RoleBasedFilterBackend, DateRangeFilter]


class PermissionQuerySet(models.QuerySet):
    """
    QuerySet سفارشی با پشتیبانی از مجوزها
    """
    
    def for_user(self, user):
        """فیلتر QuerySet بر اساس کاربر"""
        if user.is_superuser:
            return self
        
        if user.has_role('admin'):
            return self
        
        if user.has_role('business_owner'):
            return self.filter(business=user.business)
        
        if user.has_role('set_designer'):
            return self.filter(assigned_to=user)
        
        if user.has_role('customer'):
            return self.filter(customer=user)
        
        return self.none()
    
    def accessible_by(self, user):
        """QuerySet قابل دسترسی توسط کاربر"""
        return self.for_user(user)
    
    def with_permission(self, user, permission):
        """QuerySet با مجوز خاص"""
        if not check_permission(user, permission):
            return self.none()
        
        return self.for_user(user)


# اضافه کردن متدهای سفارشی به QuerySet
models.QuerySet.for_user = PermissionQuerySet.for_user
models.QuerySet.accessible_by = PermissionQuerySet.accessible_by
models.QuerySet.with_permission = PermissionQuerySet.with_permission
