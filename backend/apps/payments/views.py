"""
ویوهای سیستم پرداخت
"""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import datetime, timedelta
from decimal import Decimal

from .models import Payment, PaymentRefund, FinancialReport
from .serializers import (
    PaymentSerializer, PaymentCreateSerializer, PaymentVerifySerializer,
    PaymentRefundSerializer, FinancialReportSerializer, PaymentSummarySerializer,
    OrderPaymentSerializer
)
from .gateways import get_payment_gateway
from apps.orders.models import Order
from apps.authentication.permissions import IsBusinessOwner, CanManageUsers


class PaymentViewSet(viewsets.ModelViewSet):
    """ویوست پرداخت‌ها"""
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Payment.objects.all()
        return Payment.objects.filter(payer=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return PaymentCreateSerializer
        return PaymentSerializer
    
    @action(detail=False, methods=['post'], url_path='initiate')
    def initiate_payment(self, request):
        """شروع پرداخت آنلاین"""
        serializer = PaymentCreateSerializer(data=request.data)
        if serializer.is_valid():
            order = serializer.validated_data['order']
            amount = serializer.validated_data['amount']
            description = serializer.validated_data.get('description', f'پرداخت سفارش #{order.id}')
            
            # بررسی دسترسی به سفارش
            if order.customer != request.user and not request.user.is_staff:
                return Response(
                    {'error': 'شما دسترسی به این سفارش ندارید'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # بررسی مبلغ
            if amount > order.total_amount:
                return Response(
                    {'error': 'مبلغ پرداخت نمی‌تواند بیشتر از مبلغ سفارش باشد'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # ایجاد پرداخت
            payment = Payment.objects.create(
                order=order,
                payer=request.user,
                amount=amount,
                method='online',
                description=description
            )
            
            # ایجاد درخواست پرداخت از درگاه
            gateway = get_payment_gateway('zarinpal')  # پیش‌فرض زرین‌پال
            result = gateway.create_payment_request(
                amount=amount,
                description=description,
                callback_url=f"{request.build_absolute_uri('/')}api/payments/verify/"
            )
            
            if result['success']:
                payment.authority = result['authority']
                payment.gateway = 'zarinpal'
                payment.save()
                
                return Response({
                    'payment_id': payment.id,
                    'authority': result['authority'],
                    'payment_url': result['payment_url']
                })
            else:
                payment.status = 'failed'
                payment.gateway_response = result
                payment.save()
                
                return Response(
                    {'error': result['message']},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'], url_path='verify')
    def verify_payment(self, request):
        """تأیید پرداخت"""
        authority = request.query_params.get('authority')
        if not authority:
            return Response(
                {'error': 'کد مرجع الزامی است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            payment = Payment.objects.get(authority=authority)
        except Payment.DoesNotExist:
            return Response(
                {'error': 'پرداخت یافت نشد'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # تأیید پرداخت از درگاه
        gateway = get_payment_gateway(payment.gateway)
        result = gateway.verify_payment(
            authority=authority,
            amount=payment.amount
        )
        
        if result['success']:
            payment.status = 'success'
            payment.ref_id = result['ref_id']
            payment.transaction_id = result['transaction_id']
            payment.paid_at = timezone.now()
            payment.gateway_response = result
            payment.save()
            
            # بروزرسانی وضعیت پرداخت سفارش
            payment.order.update_payment_status()
            
            return Response({
                'success': True,
                'message': 'پرداخت با موفقیت انجام شد',
                'payment_id': payment.id,
                'ref_id': result['ref_id']
            })
        else:
            payment.status = 'failed'
            payment.gateway_response = result
            payment.save()
            
            return Response(
                {'error': result['message']},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['post'], url_path='cash')
    def create_cash_payment(self, request):
        """ثبت پرداخت نقدی"""
        serializer = PaymentCreateSerializer(data=request.data)
        if serializer.is_valid():
            order = serializer.validated_data['order']
            amount = serializer.validated_data['amount']
            description = serializer.validated_data.get('description', f'پرداخت نقدی سفارش #{order.id}')
            
            # بررسی دسترسی
            if not request.user.is_staff and not hasattr(request.user, 'business_memberships'):
                return Response(
                    {'error': 'شما مجاز به ثبت پرداخت نقدی نیستید'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # ایجاد پرداخت نقدی
            payment = Payment.objects.create(
                order=order,
                payer=request.user,
                amount=amount,
                method='cash',
                status='success',
                paid_at=timezone.now(),
                description=description
            )
            
            # بروزرسانی وضعیت پرداخت سفارش
            payment.order.update_payment_status()
            
            return Response({
                'success': True,
                'message': 'پرداخت نقدی با موفقیت ثبت شد',
                'payment_id': payment.id
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'], url_path='summary')
    def payment_summary(self, request):
        """خلاصه پرداخت‌ها"""
        # فیلترهای اختیاری
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        business_id = request.query_params.get('business_id')
        
        queryset = Payment.objects.all()
        
        if start_date:
            queryset = queryset.filter(created_at__date__gte=start_date)
        if end_date:
            queryset = queryset.filter(created_at__date__lte=end_date)
        if business_id:
            queryset = queryset.filter(order__business_id=business_id)
        
        # محاسبات
        total_revenue = queryset.filter(status='success').aggregate(
            total=Sum('amount')
        )['total'] or Decimal('0')
        
        total_payments = queryset.count()
        successful_payments = queryset.filter(status='success').count()
        failed_payments = queryset.filter(status='failed').count()
        
        success_rate = (successful_payments / total_payments * 100) if total_payments > 0 else 0
        average_payment = total_revenue / successful_payments if successful_payments > 0 else 0
        
        # درآمد بر اساس روش پرداخت
        revenue_by_method = {}
        for method, _ in Payment._meta.get_field('method').choices:
            amount = queryset.filter(method=method, status='success').aggregate(
                total=Sum('amount')
            )['total'] or Decimal('0')
            revenue_by_method[method] = float(amount)
        
        # درآمد بر اساس درگاه
        revenue_by_gateway = {}
        for gateway, _ in Payment._meta.get_field('gateway').choices:
            amount = queryset.filter(gateway=gateway, status='success').aggregate(
                total=Sum('amount')
            )['total'] or Decimal('0')
            revenue_by_gateway[gateway] = float(amount)
        
        # درآمد بر اساس دوره (آخرین 30 روز)
        revenue_by_period = []
        for i in range(30):
            date = timezone.now().date() - timedelta(days=i)
            amount = queryset.filter(
                created_at__date=date,
                status='success'
            ).aggregate(total=Sum('amount'))['total'] or Decimal('0')
            revenue_by_period.append({
                'date': date.isoformat(),
                'amount': float(amount)
            })
        
        data = {
            'total_revenue': float(total_revenue),
            'total_payments': total_payments,
            'successful_payments': successful_payments,
            'failed_payments': failed_payments,
            'success_rate': round(success_rate, 2),
            'average_payment': float(average_payment),
            'revenue_by_method': revenue_by_method,
            'revenue_by_gateway': revenue_by_gateway,
            'revenue_by_period': list(reversed(revenue_by_period))
        }
        
        serializer = PaymentSummarySerializer(data)
        return Response(serializer.data)


class PaymentRefundViewSet(viewsets.ModelViewSet):
    """ویوست برگشت پرداخت‌ها"""
    serializer_class = PaymentRefundSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageUsers]
    
    def get_queryset(self):
        return PaymentRefund.objects.all()
    
    def perform_create(self, serializer):
        serializer.save(processed_by=self.request.user)


class FinancialReportViewSet(viewsets.ModelViewSet):
    """ویوست گزارش‌های مالی"""
    serializer_class = FinancialReportSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageUsers]
    
    def get_queryset(self):
        return FinancialReport.objects.all()


class OrderPaymentViewSet(viewsets.ReadOnlyModelViewSet):
    """ویوست پرداخت‌های یک سفارش"""
    serializer_class = OrderPaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Order.objects.all()
        return Order.objects.filter(customer=user)
