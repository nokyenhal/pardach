"""
ویوهای دسترسی امن به فایل‌ها
"""
from django.http import Http404
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
import logging

from .file_security_service import FileSecurityService

logger = logging.getLogger(__name__)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def secure_file_access(request):
    """
    دسترسی امن به فایل‌ها با URL امضاشده
    """
    try:
        # دریافت پارامترها
        file_path = request.query_params.get('file_path')
        user_id = request.query_params.get('user_id')
        action = request.query_params.get('action', 'download')
        expires = request.query_params.get('expires')
        signature = request.query_params.get('signature')
        
        if not all([file_path, user_id, expires, signature]):
            return Response(
                {'error': 'پارامترهای الزامی ارسال نشده‌اند'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # سرو کردن فایل
        response = FileSecurityService.serve_secure_file(
            file_path, user_id, action, expires, signature
        )
        
        return response
        
    except Http404:
        return Response(
            {'error': 'فایل یافت نشد یا دسترسی غیرمجاز'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        logger.error(f"خطا در دسترسی امن به فایل: {str(e)}")
        return Response(
            {'error': 'خطا در دسترسی به فایل'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_file_url(request):
    """
    تولید URL امضاشده برای دسترسی به فایل
    """
    try:
        file_path = request.data.get('file_path')
        action = request.data.get('action', 'download')
        expiry_hours = request.data.get('expiry_hours', 24)
        
        if not file_path:
            return Response(
                {'error': 'مسیر فایل الزامی است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # تولید URL امضاشده
        presigned_url = FileSecurityService.generate_presigned_url(
            file_path, request.user, action, expiry_hours
        )
        
        return Response({
            'presigned_url': presigned_url,
            'expires_in_hours': expiry_hours,
            'action': action
        })
        
    except PermissionDenied:
        return Response(
            {'error': 'شما دسترسی به این فایل ندارید'},
            status=status.HTTP_403_FORBIDDEN
        )
    except Exception as e:
        logger.error(f"خطا در تولید URL فایل: {str(e)}")
        return Response(
            {'error': 'خطا در تولید URL فایل'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def file_preview(request, file_path):
    """
    پیش‌نمایش فایل (برای تصاویر و PDF)
    """
    try:
        # بررسی نوع فایل
        if not file_path.lower().endswith(('.jpg', '.jpeg', '.png', '.gif', '.pdf')):
            return Response(
                {'error': 'این نوع فایل قابل پیش‌نمایش نیست'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # تولید URL امضاشده برای پیش‌نمایش
        presigned_url = FileSecurityService.generate_presigned_url(
            file_path, request.user, 'view', 1  # 1 ساعت اعتبار
        )
        
        return Response({
            'preview_url': presigned_url,
            'file_type': file_path.split('.')[-1].lower()
        })
        
    except PermissionDenied:
        return Response(
            {'error': 'شما دسترسی به این فایل ندارید'},
            status=status.HTTP_403_FORBIDDEN
        )
    except Exception as e:
        logger.error(f"خطا در پیش‌نمایش فایل: {str(e)}")
        return Response(
            {'error': 'خطا در پیش‌نمایش فایل'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cleanup_expired_files(request):
    """
    پاکسازی فایل‌های منقضی (فقط برای مدیران)
    """
    try:
        # بررسی دسترسی مدیر
        if not request.user.has_role('admin'):
            return Response(
                {'error': 'شما مجاز به انجام این عملیات نیستید'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # پاکسازی فایل‌های منقضی
        deleted_count = FileSecurityService.cleanup_expired_files()
        
        return Response({
            'message': f'{deleted_count} فایل منقضی حذف شد',
            'deleted_count': deleted_count
        })
        
    except Exception as e:
        logger.error(f"خطا در پاکسازی فایل‌های منقضی: {str(e)}")
        return Response(
            {'error': 'خطا در پاکسازی فایل‌ها'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
