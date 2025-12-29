"""
درگاه‌های پرداخت
"""
import requests
import json
from django.conf import settings
from decimal import Decimal
from typing import Dict, Any


class BasePaymentGateway:
    """کلاس پایه برای درگاه‌های پرداخت"""
    
    def __init__(self, merchant_id: str, api_key: str = None):
        self.merchant_id = merchant_id
        self.api_key = api_key
    
    def create_payment_request(self, amount: Decimal, description: str, callback_url: str) -> Dict[str, Any]:
        """ایجاد درخواست پرداخت"""
        raise NotImplementedError
    
    def verify_payment(self, authority: str, amount: Decimal) -> Dict[str, Any]:
        """تأیید پرداخت"""
        raise NotImplementedError


class ZarinpalGateway(BasePaymentGateway):
    """درگاه زرین‌پال"""
    
    def __init__(self, merchant_id: str, sandbox: bool = True):
        super().__init__(merchant_id)
        self.sandbox = sandbox
        self.base_url = "https://sandbox.zarinpal.com" if sandbox else "https://api.zarinpal.com"
    
    def create_payment_request(self, amount: Decimal, description: str, callback_url: str) -> Dict[str, Any]:
        """ایجاد درخواست پرداخت زرین‌پال"""
        url = f"{self.base_url}/pg/v4/payment/request.json"
        
        data = {
            "merchant_id": self.merchant_id,
            "amount": int(amount * 10),  # تبدیل به ریال
            "description": description,
            "callback_url": callback_url,
            "currency": "IRR"
        }
        
        try:
            response = requests.post(url, json=data, timeout=30)
            result = response.json()
            
            if result.get("data", {}).get("code") == 100:
                return {
                    "success": True,
                    "authority": result["data"]["authority"],
                    "payment_url": f"{self.base_url}/pg/StartPay/{result['data']['authority']}"
                }
            else:
                return {
                    "success": False,
                    "message": result.get("errors", {}).get("message", "خطا در ایجاد درخواست پرداخت")
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"خطا در ارتباط با درگاه: {str(e)}"
            }
    
    def verify_payment(self, authority: str, amount: Decimal) -> Dict[str, Any]:
        """تأیید پرداخت زرین‌پال"""
        url = f"{self.base_url}/pg/v4/payment/verify.json"
        
        data = {
            "merchant_id": self.merchant_id,
            "amount": int(amount * 10),  # تبدیل به ریال
            "authority": authority
        }
        
        try:
            response = requests.post(url, json=data, timeout=30)
            result = response.json()
            
            if result.get("data", {}).get("code") == 100:
                return {
                    "success": True,
                    "ref_id": result["data"]["ref_id"],
                    "transaction_id": result["data"]["ref_id"]
                }
            else:
                return {
                    "success": False,
                    "message": result.get("errors", {}).get("message", "خطا در تأیید پرداخت")
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"خطا در ارتباط با درگاه: {str(e)}"
            }


class NextPayGateway(BasePaymentGateway):
    """درگاه نکست‌پی"""
    
    def __init__(self, merchant_id: str, api_key: str):
        super().__init__(merchant_id, api_key)
        self.base_url = "https://nextpay.org/nx/gateway"
    
    def create_payment_request(self, amount: Decimal, description: str, callback_url: str) -> Dict[str, Any]:
        """ایجاد درخواست پرداخت نکست‌پی"""
        url = f"{self.base_url}/token"
        
        data = {
            "api_key": self.api_key,
            "amount": int(amount * 10),  # تبدیل به ریال
            "order_id": f"order_{int(amount)}",
            "customer_phone": "09123456789",  # باید از سفارش دریافت شود
            "custom_json_fields": {
                "description": description
            },
            "callback_uri": callback_url
        }
        
        try:
            response = requests.post(url, json=data, timeout=30)
            result = response.json()
            
            if result.get("code") == -1:
                return {
                    "success": True,
                    "authority": result["trans_id"],
                    "payment_url": f"{self.base_url}/payment/{result['trans_id']}"
                }
            else:
                return {
                    "success": False,
                    "message": result.get("message", "خطا در ایجاد درخواست پرداخت")
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"خطا در ارتباط با درگاه: {str(e)}"
            }
    
    def verify_payment(self, authority: str, amount: Decimal) -> Dict[str, Any]:
        """تأیید پرداخت نکست‌پی"""
        url = f"{self.base_url}/verify"
        
        data = {
            "api_key": self.api_key,
            "trans_id": authority,
            "amount": int(amount * 10)  # تبدیل به ریال
        }
        
        try:
            response = requests.post(url, json=data, timeout=30)
            result = response.json()
            
            if result.get("code") == 0:
                return {
                    "success": True,
                    "ref_id": result.get("Shaparak_Ref_Id"),
                    "transaction_id": authority
                }
            else:
                return {
                    "success": False,
                    "message": result.get("message", "خطا در تأیید پرداخت")
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"خطا در ارتباط با درگاه: {str(e)}"
            }


class IDPayGateway(BasePaymentGateway):
    """درگاه آیدی‌پی"""
    
    def __init__(self, merchant_id: str, api_key: str, sandbox: bool = True):
        super().__init__(merchant_id, api_key)
        self.sandbox = sandbox
        self.base_url = "https://api.idpay.ir/v1.1" if not sandbox else "https://api.idpay.ir/v1.1"
    
    def create_payment_request(self, amount: Decimal, description: str, callback_url: str) -> Dict[str, Any]:
        """ایجاد درخواست پرداخت آیدی‌پی"""
        url = f"{self.base_url}/payment"
        
        headers = {
            "X-API-KEY": self.api_key,
            "X-SANDBOX": "1" if self.sandbox else "0",
            "Content-Type": "application/json"
        }
        
        data = {
            "order_id": f"order_{int(amount)}",
            "amount": int(amount * 10),  # تبدیل به ریال
            "name": "مشتری",
            "phone": "09123456789",
            "mail": "customer@example.com",
            "desc": description,
            "callback": callback_url
        }
        
        try:
            response = requests.post(url, json=data, headers=headers, timeout=30)
            result = response.json()
            
            if result.get("id"):
                return {
                    "success": True,
                    "authority": result["id"],
                    "payment_url": result["link"]
                }
            else:
                return {
                    "success": False,
                    "message": result.get("error_message", "خطا در ایجاد درخواست پرداخت")
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"خطا در ارتباط با درگاه: {str(e)}"
            }
    
    def verify_payment(self, authority: str, amount: Decimal) -> Dict[str, Any]:
        """تأیید پرداخت آیدی‌پی"""
        url = f"{self.base_url}/payment/verify"
        
        headers = {
            "X-API-KEY": self.api_key,
            "X-SANDBOX": "1" if self.sandbox else "0",
            "Content-Type": "application/json"
        }
        
        data = {
            "id": authority,
            "order_id": f"order_{int(amount)}"
        }
        
        try:
            response = requests.post(url, json=data, headers=headers, timeout=30)
            result = response.json()
            
            if result.get("status") == 100:
                return {
                    "success": True,
                    "ref_id": result.get("track_id"),
                    "transaction_id": authority
                }
            else:
                return {
                    "success": False,
                    "message": result.get("error_message", "خطا در تأیید پرداخت")
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"خطا در ارتباط با درگاه: {str(e)}"
            }


def get_payment_gateway(gateway_name: str) -> BasePaymentGateway:
    """دریافت درگاه پرداخت بر اساس نام"""
    gateway_config = getattr(settings, 'PAYMENT_GATEWAYS', {})
    
    if gateway_name == 'zarinpal':
        config = gateway_config.get('zarinpal', {})
        return ZarinpalGateway(
            merchant_id=config.get('merchant_id', ''),
            sandbox=config.get('sandbox', True)
        )
    
    elif gateway_name == 'nextpay':
        config = gateway_config.get('nextpay', {})
        return NextPayGateway(
            merchant_id=config.get('merchant_id', ''),
            api_key=config.get('api_key', '')
        )
    
    elif gateway_name == 'idpay':
        config = gateway_config.get('idpay', {})
        return IDPayGateway(
            merchant_id=config.get('merchant_id', ''),
            api_key=config.get('api_key', ''),
            sandbox=config.get('sandbox', True)
        )
    
    else:
        raise ValueError(f"درگاه پرداخت {gateway_name} پشتیبانی نمی‌شود")