"""
سرویس‌های امنیت فایل و مدیریت دسترسی
"""
import os
import hashlib
import hmac
import time
from datetime import datetime, timedelta
from django.conf import settings
from django.core.files.storage import default_storage
from django.http import HttpResponse, Http404
from django.utils.encoding import force_bytes
from django.core.exceptions import PermissionDenied
import logging

logger = logging.getLogger(__name__)


class FileSecurityService:
    """سرویس امنیت فایل و مدیریت دسترسی"""
    
    SECRET_KEY = getattr(settings, 'FILE_SECRET_KEY', settings.SECRET_KEY)
    URL_EXPIRY_HOURS = 24  # مدت اعتبار URL بر حسب ساعت
    
    @staticmethod
    def generate_presigned_url(file_path, user, action='download', expiry_hours=None):
        """
        تولید URL امضاشده برای دسترسی امن به فایل
        
        Args:
            file_path: مسیر فایل
            user: کاربر درخواست‌کننده
            action: نوع عمل (download, view, upload)
            expiry_hours: مدت اعتبار بر حسب ساعت
        
        Returns:
            str: URL امضاشده
        """
        try:
            # بررسی دسترسی کاربر به فایل
            if not FileSecurityService._check_file_access(file_path, user, action):
                raise PermissionDenied("شما دسترسی به این فایل ندارید")
            
            # تنظیم مدت اعتبار
            if expiry_hours is None:
                expiry_hours = FileSecurityService.URL_EXPIRY_HOURS
            
            # محاسبه زمان انقضا
            expiry_timestamp = int(time.time()) + (expiry_hours * 3600)
            
            # تولید امضا
            signature = FileSecurityService._generate_signature(
                file_path, user.id, action, expiry_timestamp
            )
            
            # ساخت URL
            base_url = settings.BASE_URL or 'http://localhost:8000'
            presigned_url = (
                f"{base_url}/api/files/secure-access/"
                f"?file_path={file_path}"
                f"&user_id={user.id}"
                f"&action={action}"
                f"&expires={expiry_timestamp}"
                f"&signature={signature}"
            )
            
            # ثبت لاگ دسترسی
            FileSecurityService._log_file_access(file_path, user, action, 'url_generated')
            
            return presigned_url
            
        except Exception as e:
            logger.error(f"خطا در تولید URL امضاشده: {str(e)}")
            raise
    
    @staticmethod
    def verify_presigned_url(file_path, user_id, action, expires, signature):
        """
        تأیید اعتبار URL امضاشده
        
        Args:
            file_path: مسیر فایل
            user_id: شناسه کاربر
            action: نوع عمل
            expires: زمان انقضا
            signature: امضا
        
        Returns:
            bool: اعتبار URL
        """
        try:
            # بررسی انقضای URL
            if int(time.time()) > int(expires):
                logger.warning(f"URL منقضی شده برای فایل {file_path}")
                return False
            
            # تأیید امضا
            expected_signature = FileSecurityService._generate_signature(
                file_path, user_id, action, expires
            )
            
            if not hmac.compare_digest(signature, expected_signature):
                logger.warning(f"امضای نامعتبر برای فایل {file_path}")
                return False
            
            return True
            
        except Exception as e:
            logger.error(f"خطا در تأیید URL امضاشده: {str(e)}")
            return False
    
    @staticmethod
    def _generate_signature(file_path, user_id, action, expires):
        """تولید امضا برای URL"""
        try:
            message = f"{file_path}:{user_id}:{action}:{expires}"
            signature = hmac.new(
                force_bytes(FileSecurityService.SECRET_KEY),
                force_bytes(message),
                hashlib.sha256
            ).hexdigest()
            
            return signature
            
        except Exception as e:
            logger.error(f"خطا در تولید امضا: {str(e)}")
            return ""
    
    @staticmethod
    def _check_file_access(file_path, user, action):
        """
        بررسی دسترسی کاربر به فایل
        
        Args:
            file_path: مسیر فایل
            user: کاربر
            action: نوع عمل
        
        Returns:
            bool: دسترسی مجاز
        """
        try:
            # بررسی وجود فایل
            if not default_storage.exists(file_path):
                return False
            
            # بررسی دسترسی بر اساس نوع فایل
            if 'customer_uploads' in file_path:
                return FileSecurityService._check_customer_upload_access(file_path, user)
            elif 'designer_outputs' in file_path:
                return FileSecurityService._check_designer_output_access(file_path, user)
            elif 'workshop' in file_path:
                return FileSecurityService._check_workshop_file_access(file_path, user)
            elif 'setdesign' in file_path:
                return FileSecurityService._check_setdesign_access(file_path, user)
            else:
                # برای فایل‌های عمومی، همه کاربران دسترسی دارند
                return True
                
        except Exception as e:
            logger.error(f"خطا در بررسی دسترسی فایل: {str(e)}")
            return False
    
    @staticmethod
    def _check_customer_upload_access(file_path, user):
        """بررسی دسترسی به فایل‌های آپلود مشتری"""
        try:
            # استخراج شناسه سفارش از مسیر فایل
            parts = file_path.split('/')
            if len(parts) >= 3 and parts[1].startswith('order_'):
                order_id = parts[1].replace('order_', '')
                
                from apps.orders.models import Order
                order = Order.objects.get(id=order_id)
                
                # مشتری فقط فایل‌های سفارش خودش را ببیند
                if user == order.customer:
                    return True
                
                # مدیران و اپراتورها دسترسی دارند
                if user.has_role('admin') or user.has_role('business_owner'):
                    return True
                
                # ست‌بند تخصیص‌یافته دسترسی دارد
                if user == order.assigned_designer:
                    return True
            
            return False
            
        except Exception as e:
            logger.error(f"خطا در بررسی دسترسی فایل مشتری: {str(e)}")
            return False
    
    @staticmethod
    def _check_designer_output_access(file_path, user):
        """بررسی دسترسی به فایل‌های خروجی طراح"""
        try:
            # استخراج شناسه سفارش از مسیر فایل
            parts = file_path.split('/')
            if len(parts) >= 3 and parts[1].startswith('order_'):
                order_id = parts[1].replace('order_', '')
                
                from apps.orders.models import Order
                order = Order.objects.get(id=order_id)
                
                # مشتری فایل‌های تأیید شده را ببیند
                if user == order.customer and order.customer_approval_status == 'approved':
                    return True
                
                # مدیران و اپراتورها دسترسی دارند
                if user.has_role('admin') or user.has_role('business_owner'):
                    return True
                
                # ست‌بند تخصیص‌یافته دسترسی دارد
                if user == order.assigned_designer:
                    return True
            
            return False
            
        except Exception as e:
            logger.error(f"خطا در بررسی دسترسی فایل طراح: {str(e)}")
            return False
    
    @staticmethod
    def _check_workshop_file_access(file_path, user):
        """بررسی دسترسی به فایل‌های کارگاه"""
        try:
            # استخراج شناسه WorkOrder از مسیر فایل
            parts = file_path.split('/')
            if len(parts) >= 3 and parts[1].startswith('wo_'):
                work_order_id = parts[1].replace('wo_', '')
                
                from apps.workshop.models import WorkOrder, WorkshopStaff
                work_order = WorkOrder.objects.get(id=work_order_id)
                
                # مدیران دسترسی دارند
                if user.has_role('admin'):
                    return True
                
                # اعضای کارگاه دسترسی دارند
                if WorkshopStaff.objects.filter(
                    user=user,
                    workshop=work_order.workshop,
                    is_active=True
                ).exists():
                    return True
            
            return False
            
        except Exception as e:
            logger.error(f"خطا در بررسی دسترسی فایل کارگاه: {str(e)}")
            return False
    
    @staticmethod
    def _check_setdesign_access(file_path, user):
        """بررسی دسترسی به فایل‌های ست‌بندی"""
        try:
            # استخراج شناسه SetDesign از مسیر فایل
            parts = file_path.split('/')
            if len(parts) >= 3 and parts[1].startswith('design_'):
                set_design_id = parts[1].replace('design_', '')
                
                from apps.template_app.setdesign.models import SetDesign
                set_design = SetDesign.objects.get(id=set_design_id)
                
                # مدیران دسترسی دارند
                if user.has_role('admin'):
                    return True
                
                # ست‌بند تخصیص‌یافته دسترسی دارد
                if user == set_design.assigned_to:
                    return True
                
                # مشتری فایل‌های تأیید شده را ببیند
                if (user == set_design.user_template.user and 
                    set_design.status == 'approved'):
                    return True
            
            return False
            
        except Exception as e:
            logger.error(f"خطا در بررسی دسترسی فایل ست‌بندی: {str(e)}")
            return False
    
    @staticmethod
    def _log_file_access(file_path, user, action, result):
        """ثبت لاگ دسترسی به فایل"""
        try:
            from apps.orders.models import FileAccessLog
            
            FileAccessLog.objects.create(
                file_path=file_path,
                user=user,
                access_type=action,
                ip_address='127.0.0.1',  # باید از request دریافت شود
                user_agent='FileSecurityService'
            )
            
        except Exception as e:
            logger.error(f"خطا در ثبت لاگ دسترسی فایل: {str(e)}")
    
    @staticmethod
    def serve_secure_file(file_path, user_id, action, expires, signature):
        """
        سرو کردن فایل با تأیید امنیتی
        
        Args:
            file_path: مسیر فایل
            user_id: شناسه کاربر
            action: نوع عمل
            expires: زمان انقضا
            signature: امضا
        
        Returns:
            HttpResponse یا Http404
        """
        try:
            # تأیید اعتبار URL
            if not FileSecurityService.verify_presigned_url(
                file_path, user_id, action, expires, signature
            ):
                raise Http404("فایل یافت نشد یا دسترسی غیرمجاز")
            
            # دریافت کاربر
            from apps.authentication.models import CustomUser
            user = CustomUser.objects.get(id=user_id)
            
            # بررسی دسترسی نهایی
            if not FileSecurityService._check_file_access(file_path, user, action):
                raise Http404("دسترسی غیرمجاز")
            
            # سرو کردن فایل
            if default_storage.exists(file_path):
                file_obj = default_storage.open(file_path)
                response = HttpResponse(
                    file_obj.read(),
                    content_type='application/octet-stream'
                )
                response['Content-Disposition'] = f'attachment; filename="{os.path.basename(file_path)}"'
                
                # ثبت لاگ دسترسی موفق
                FileSecurityService._log_file_access(file_path, user, action, 'success')
                
                return response
            else:
                raise Http404("فایل یافت نشد")
                
        except Exception as e:
            logger.error(f"خطا در سرو کردن فایل امن: {str(e)}")
            raise Http404("خطا در دسترسی به فایل")
    
    @staticmethod
    def cleanup_expired_files():
        """پاکسازی فایل‌های منقضی"""
        try:
            from apps.orders.models import FileAccessLog
            from django.utils import timezone
            
            # فایل‌هایی که بیش از 30 روز دسترسی نداشته‌اند
            cutoff_date = timezone.now() - timedelta(days=30)
            
            # دریافت فایل‌های منقضی
            expired_files = FileAccessLog.objects.filter(
                created_at__lt=cutoff_date
            ).values_list('file_path', flat=True).distinct()
            
            # حذف فایل‌های منقضی
            deleted_count = 0
            for file_path in expired_files:
                if default_storage.exists(file_path):
                    default_storage.delete(file_path)
                    deleted_count += 1
            
            logger.info(f"{deleted_count} فایل منقضی حذف شد")
            return deleted_count
            
        except Exception as e:
            logger.error(f"خطا در پاکسازی فایل‌های منقضی: {str(e)}")
            return 0
