"""
مجوزهای سیستم پرداخت
"""
from rest_framework import permissions


class IsPaymentOwner(permissions.BasePermission):
    """بررسی مالکیت پرداخت"""
    
    def has_object_permission(self, request, view, obj):
        return obj.payer == request.user


class CanCreateCashPayment(permissions.BasePermission):
    """بررسی مجوز ثبت پرداخت نقدی"""
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and
            (request.user.is_staff or hasattr(request.user, 'business_memberships'))
        )
