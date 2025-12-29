"""
URLهای سیستم پرداخت
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PaymentViewSet, PaymentRefundViewSet, FinancialReportViewSet, OrderPaymentViewSet
from .callbacks import (
    PaymentCallbackView, 
    zarinpal_callback, 
    nextpay_callback, 
    idpay_callback
)

router = DefaultRouter()
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'refunds', PaymentRefundViewSet, basename='payment-refund')
router.register(r'reports', FinancialReportViewSet, basename='financial-report')
router.register(r'order-payments', OrderPaymentViewSet, basename='order-payment')

urlpatterns = [
    path('', include(router.urls)),
    # Callback URLs
    path('callback/', PaymentCallbackView.as_view(), name='payment-callback'),
    path('callback/zarinpal/', zarinpal_callback, name='zarinpal-callback'),
    path('callback/nextpay/', nextpay_callback, name='nextpay-callback'),
    path('callback/idpay/', idpay_callback, name='idpay-callback'),
]
