"""
Callback handlers برای درگاه‌های پرداخت
"""
from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.utils.decorators import method_decorator
from django.views import View
from django.conf import settings
from django.urls import reverse
import json
import logging

from .models import Payment
from .gateways import get_payment_gateway

logger = logging.getLogger(__name__)


class PaymentCallbackView(View):
    """View برای callback درگاه‌های پرداخت"""
    
    def get(self, request):
        """GET callback - برای زرین‌پال و سایر درگاه‌ها"""
        authority = request.GET.get('Authority')
        status = request.GET.get('Status')
        
        if not authority:
            return self._render_error('کد مرجع یافت نشد')
        
        try:
            payment = Payment.objects.get(authority=authority)
        except Payment.DoesNotExist:
            return self._render_error('پرداخت یافت نشد')
        
        # تأیید پرداخت
        gateway = get_payment_gateway(payment.gateway)
        result = gateway.verify_payment(
            authority=authority,
            amount=payment.amount
        )
        
        if result['success']:
            payment.status = 'success'
            payment.ref_id = result['ref_id']
            payment.transaction_id = result['transaction_id']
            payment.gateway_response = result
            payment.save()
            
            # بروزرسانی وضعیت سفارش
            payment.order.update_payment_status()
            
            return self._render_success(payment)
        else:
            payment.status = 'failed'
            payment.gateway_response = result
            payment.save()
            
            return self._render_error(result['message'])
    
    def post(self, request):
        """POST callback - برای نکست‌پی و آیدی‌پی"""
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON'}, status=400)
        
        authority = data.get('authority') or data.get('trans_id') or data.get('id')
        status = data.get('status')
        
        if not authority:
            return JsonResponse({'error': 'کد مرجع یافت نشد'}, status=400)
        
        try:
            payment = Payment.objects.get(authority=authority)
        except Payment.DoesNotExist:
            return JsonResponse({'error': 'پرداخت یافت نشد'}, status=404)
        
        # تأیید پرداخت
        gateway = get_payment_gateway(payment.gateway)
        result = gateway.verify_payment(
            authority=authority,
            amount=payment.amount
        )
        
        if result['success']:
            payment.status = 'success'
            payment.ref_id = result['ref_id']
            payment.transaction_id = result['transaction_id']
            payment.gateway_response = result
            payment.save()
            
            # بروزرسانی وضعیت سفارش
            payment.order.update_payment_status()
            
            return JsonResponse({
                'success': True,
                'message': 'پرداخت با موفقیت انجام شد',
                'payment_id': payment.id,
                'ref_id': result['ref_id']
            })
        else:
            payment.status = 'failed'
            payment.gateway_response = result
            payment.save()
            
            return JsonResponse({
                'success': False,
                'error': result['message']
            }, status=400)
    
    def _render_success(self, payment):
        """رندر صفحه موفقیت"""
        context = {
            'payment': payment,
            'order': payment.order,
            'success': True,
            'message': 'پرداخت با موفقیت انجام شد',
            'ref_id': payment.ref_id,
        }
        return render(request, 'payments/success.html', context)
    
    def _render_error(self, message):
        """رندر صفحه خطا"""
        context = {
            'success': False,
            'message': message,
        }
        return render(request, 'payments/error.html', context)


@csrf_exempt
@require_http_methods(["POST"])
def zarinpal_callback(request):
    """Callback مخصوص زرین‌پال"""
    try:
        data = json.loads(request.body)
        authority = data.get('Authority')
        status = data.get('Status')
        
        if not authority:
            return JsonResponse({'error': 'کد مرجع یافت نشد'}, status=400)
        
        try:
            payment = Payment.objects.get(authority=authority)
        except Payment.DoesNotExist:
            return JsonResponse({'error': 'پرداخت یافت نشد'}, status=404)
        
        if status == 'OK':
            # تأیید پرداخت
            gateway = get_payment_gateway('zarinpal')
            result = gateway.verify_payment(
                authority=authority,
                amount=payment.amount
            )
            
            if result['success']:
                payment.status = 'success'
                payment.ref_id = result['ref_id']
                payment.transaction_id = result['transaction_id']
                payment.gateway_response = result
                payment.save()
                
                # بروزرسانی وضعیت سفارش
                payment.order.update_payment_status()
                
                return JsonResponse({
                    'success': True,
                    'message': 'پرداخت با موفقیت انجام شد',
                    'payment_id': payment.id,
                    'ref_id': result['ref_id']
                })
            else:
                payment.status = 'failed'
                payment.gateway_response = result
                payment.save()
                
                return JsonResponse({
                    'success': False,
                    'error': result['message']
                }, status=400)
        else:
            payment.status = 'cancelled'
            payment.gateway_response = data
            payment.save()
            
            return JsonResponse({
                'success': False,
                'error': 'پرداخت لغو شد'
            }, status=400)
            
    except Exception as e:
        logger.error(f"Zarinpal callback error: {str(e)}")
        return JsonResponse({'error': 'خطا در پردازش callback'}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def nextpay_callback(request):
    """Callback مخصوص نکست‌پی"""
    try:
        data = json.loads(request.body)
        trans_id = data.get('trans_id')
        order_id = data.get('order_id')
        
        if not trans_id:
            return JsonResponse({'error': 'کد تراکنش یافت نشد'}, status=400)
        
        try:
            payment = Payment.objects.get(authority=trans_id)
        except Payment.DoesNotExist:
            return JsonResponse({'error': 'پرداخت یافت نشد'}, status=404)
        
        # تأیید پرداخت
        gateway = get_payment_gateway('nextpay')
        result = gateway.verify_payment(
            authority=trans_id,
            amount=payment.amount
        )
        
        if result['success']:
            payment.status = 'success'
            payment.ref_id = result['ref_id']
            payment.transaction_id = result['transaction_id']
            payment.gateway_response = result
            payment.save()
            
            # بروزرسانی وضعیت سفارش
            payment.order.update_payment_status()
            
            return JsonResponse({
                'success': True,
                'message': 'پرداخت با موفقیت انجام شد',
                'payment_id': payment.id,
                'ref_id': result['ref_id']
            })
        else:
            payment.status = 'failed'
            payment.gateway_response = result
            payment.save()
            
            return JsonResponse({
                'success': False,
                'error': result['message']
            }, status=400)
            
    except Exception as e:
        logger.error(f"NextPay callback error: {str(e)}")
        return JsonResponse({'error': 'خطا در پردازش callback'}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def idpay_callback(request):
    """Callback مخصوص آیدی‌پی"""
    try:
        data = json.loads(request.body)
        id = data.get('id')
        order_id = data.get('order_id')
        status = data.get('status')
        
        if not id:
            return JsonResponse({'error': 'شناسه پرداخت یافت نشد'}, status=400)
        
        try:
            payment = Payment.objects.get(authority=id)
        except Payment.DoesNotExist:
            return JsonResponse({'error': 'پرداخت یافت نشد'}, status=404)
        
        if status == 100:
            # تأیید پرداخت
            gateway = get_payment_gateway('idpay')
            result = gateway.verify_payment(
                authority=id,
                amount=payment.amount
            )
            
            if result['success']:
                payment.status = 'success'
                payment.ref_id = result['ref_id']
                payment.transaction_id = result['transaction_id']
                payment.gateway_response = result
                payment.save()
                
                # بروزرسانی وضعیت سفارش
                payment.order.update_payment_status()
                
                return JsonResponse({
                    'success': True,
                    'message': 'پرداخت با موفقیت انجام شد',
                    'payment_id': payment.id,
                    'ref_id': result['ref_id']
                })
            else:
                payment.status = 'failed'
                payment.gateway_response = result
                payment.save()
                
                return JsonResponse({
                    'success': False,
                    'error': result['message']
                }, status=400)
        else:
            payment.status = 'failed'
            payment.gateway_response = data
            payment.save()
            
            return JsonResponse({
                'success': False,
                'error': 'پرداخت ناموفق'
            }, status=400)
            
    except Exception as e:
        logger.error(f"IDPay callback error: {str(e)}")
        return JsonResponse({'error': 'خطا در پردازش callback'}, status=500)
