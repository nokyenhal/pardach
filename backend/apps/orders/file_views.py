"""
ویوهای مدیریت فایل‌ها
"""
import os
import mimetypes
from django.http import FileResponse, HttpResponse, Http404
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from rest_framework.viewsets import ModelViewSet
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from django.conf import settings

from .models import Order, OrderSection, FileAccessLog
from .file_permissions import user_has_access_to_file, log_file_access, FileAccessPermission
from .serializers import OrderSerializer


class SecureFileView(View):
    """
    ویو امن برای دانلود فایل‌ها
    """
    
    def get(self, request, file_path):
        # بررسی دسترسی
        if not user_has_access_to_file(request.user, file_path, 'download'):
            return HttpResponse('دسترسی غیرمجاز', status=403)
        
        # ثبت لاگ
        log_file_access(request.user, file_path, 'download', request)
        
        # بررسی وجود فایل
        full_path = os.path.join(settings.MEDIA_ROOT, file_path)
        if not os.path.exists(full_path):
            raise Http404('فایل یافت نشد')
        
        # تعیین نوع MIME
        content_type, _ = mimetypes.guess_type(full_path)
        if content_type is None:
            content_type = 'application/octet-stream'
        
        # ارسال فایل
        response = FileResponse(
            open(full_path, 'rb'),
            content_type=content_type
        )
        response['Content-Disposition'] = f'attachment; filename="{os.path.basename(file_path)}"'
        return response


class FileUploadView(View):
    """
    ویو آپلود فایل‌ها
    """
    
    def post(self, request, order_id, file_type):
        """
        آپلود فایل برای سفارش
        file_type: 'customer_reference' یا 'final_design'
        """
        try:
            order = get_object_or_404(Order, id=order_id)
            
            # بررسی دسترسی
            if not user_has_access_to_file(request.user, f"order_{order_id}", 'upload'):
                return HttpResponse('دسترسی غیرمجاز', status=403)
            
            # دریافت فایل
            if 'file' not in request.FILES:
                return HttpResponse('فایل ارسال نشده', status=400)
            
            file = request.FILES['file']
            
            # بررسی نوع فایل
            allowed_types = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
            if file.content_type not in allowed_types:
                return HttpResponse('نوع فایل مجاز نیست', status=400)
            
            # بررسی حجم فایل (حداکثر 10MB)
            if file.size > 10 * 1024 * 1024:
                return HttpResponse('حجم فایل بیش از حد مجاز است', status=400)
            
            # ذخیره فایل
            if file_type == 'customer_reference':
                # آپلود تصویر مرجع مشتری
                section_id = request.POST.get('section_id')
                if not section_id:
                    return HttpResponse('شناسه بخش الزامی است', status=400)
                
                section = get_object_or_404(OrderSection, id=section_id, order=order)
                section.customer_reference_image = file
                section.save()
                
                file_path = section.customer_reference_image.path
                
            elif file_type == 'final_design':
                # آپلود فایل نهایی طراح
                section_id = request.POST.get('section_id')
                if not section_id:
                    return HttpResponse('شناسه بخش الزامی است', status=400)
                
                section = get_object_or_404(OrderSection, id=section_id, order=order)
                section.final_design_file = file
                section.save()
                
                file_path = section.final_design_file.path
                
            else:
                return HttpResponse('نوع فایل نامعتبر است', status=400)
            
            # ثبت لاگ
            log_file_access(request.user, file_path, 'upload', request)
            
            return HttpResponse('فایل با موفقیت آپلود شد', status=200)
            
        except Exception as e:
            return HttpResponse(f'خطا در آپلود فایل: {str(e)}', status=500)


class FilePreviewView(View):
    """
    ویو پیش‌نمایش فایل‌ها
    """
    
    def get(self, request, file_path):
        # بررسی دسترسی
        if not user_has_access_to_file(request.user, file_path, 'view'):
            return HttpResponse('دسترسی غیرمجاز', status=403)
        
        # ثبت لاگ
        log_file_access(request.user, file_path, 'view', request)
        
        # بررسی وجود فایل
        full_path = os.path.join(settings.MEDIA_ROOT, file_path)
        if not os.path.exists(full_path):
            raise Http404('فایل یافت نشد')
        
        # تعیین نوع MIME
        content_type, _ = mimetypes.guess_type(full_path)
        if content_type is None:
            content_type = 'application/octet-stream'
        
        # بررسی نوع فایل برای پیش‌نمایش
        if content_type.startswith('image/'):
            # تصاویر
            response = FileResponse(
                open(full_path, 'rb'),
                content_type=content_type
            )
            response['Content-Disposition'] = 'inline'
            return response
        elif content_type == 'application/pdf':
            # PDF
            response = FileResponse(
                open(full_path, 'rb'),
                content_type=content_type
            )
            response['Content-Disposition'] = 'inline'
            return response
        else:
            # سایر فایل‌ها - فقط دانلود
            response = FileResponse(
                open(full_path, 'rb'),
                content_type=content_type
            )
            response['Content-Disposition'] = f'attachment; filename="{os.path.basename(file_path)}"'
            return response


# Decorator برای CSRF exemption
@method_decorator(csrf_exempt, name='dispatch')
class FileUploadAPIView(FileUploadView):
    pass


# Decorator برای CSRF exemption
@method_decorator(csrf_exempt, name='dispatch')
class FilePreviewAPIView(FilePreviewView):
    pass


# Decorator برای CSRF exemption
@method_decorator(csrf_exempt, name='dispatch')
class SecureFileAPIView(SecureFileView):
    pass
