"""
سریالایزرهای سیستم پرداخت
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Payment, PaymentRefund, FinancialReport
from apps.orders.models import Order

User = get_user_model()


class PaymentSerializer(serializers.ModelSerializer):
    """سریالایزر پرداخت"""
    payer_name = serializers.CharField(source='payer.get_full_name', read_only=True)
    payer_username = serializers.CharField(source='payer.username', read_only=True)
    order_title = serializers.CharField(source='order.template.title', read_only=True)
    order_customer = serializers.CharField(source='order.customer.username', read_only=True)
    method_display = serializers.CharField(source='get_method_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    gateway_display = serializers.CharField(source='get_gateway_display', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'payer', 'amount', 'method', 'status', 'gateway',
            'authority', 'ref_id', 'transaction_id', 'paid_at', 'description',
            'gateway_response', 'created_at', 'updated_at',
            'payer_name', 'payer_username', 'order_title', 'order_customer',
            'method_display', 'status_display', 'gateway_display'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'paid_at']


class PaymentCreateSerializer(serializers.ModelSerializer):
    """سریالایزر ایجاد پرداخت"""
    
    class Meta:
        model = Payment
        fields = ['order', 'amount', 'method', 'description']
    
    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("مبلغ باید بیشتر از صفر باشد")
        return value
    
    def validate_order(self, value):
        if not value:
            raise serializers.ValidationError("سفارش الزامی است")
        return value


class PaymentVerifySerializer(serializers.Serializer):
    """سریالایزر تأیید پرداخت"""
    authority = serializers.CharField(max_length=100)
    status = serializers.CharField(max_length=20, required=False)


class PaymentRefundSerializer(serializers.ModelSerializer):
    """سریالایزر برگشت پرداخت"""
    payment_amount = serializers.DecimalField(source='payment.amount', max_digits=12, decimal_places=2, read_only=True)
    payment_status = serializers.CharField(source='payment.status', read_only=True)
    processed_by_name = serializers.CharField(source='processed_by.get_full_name', read_only=True)
    
    class Meta:
        model = PaymentRefund
        fields = [
            'id', 'payment', 'amount', 'reason', 'status', 'processed_by',
            'processed_at', 'created_at', 'payment_amount', 'payment_status',
            'processed_by_name'
        ]
        read_only_fields = ['id', 'processed_by', 'processed_at', 'created_at']
    
    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("مبلغ باید بیشتر از صفر باشد")
        return value


class FinancialReportSerializer(serializers.ModelSerializer):
    """سریالایزر گزارش مالی"""
    report_type_display = serializers.CharField(source='get_report_type_display', read_only=True)
    
    class Meta:
        model = FinancialReport
        fields = [
            'id', 'report_type', 'period_start', 'period_end', 'total_revenue',
            'total_payments', 'successful_payments', 'failed_payments', 'data',
            'created_at', 'report_type_display'
        ]
        read_only_fields = ['id', 'created_at']


class PaymentSummarySerializer(serializers.Serializer):
    """سریالایزر خلاصه پرداخت‌ها"""
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_payments = serializers.IntegerField()
    successful_payments = serializers.IntegerField()
    failed_payments = serializers.IntegerField()
    success_rate = serializers.DecimalField(max_digits=5, decimal_places=2)
    average_payment = serializers.DecimalField(max_digits=12, decimal_places=2)
    revenue_by_method = serializers.DictField()
    revenue_by_gateway = serializers.DictField()
    revenue_by_period = serializers.ListField()


class OrderPaymentSerializer(serializers.ModelSerializer):
    """سریالایزر پرداخت‌های یک سفارش"""
    payments = PaymentSerializer(many=True, read_only=True)
    total_paid = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    remaining_amount = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'total_amount', 'payment_status', 'payments',
            'total_paid', 'remaining_amount'
        ]
