from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db import models
from django.conf import settings
import hashlib

from .models import Tag, DesignCategory, Family, Design, DesignFamily
from .serializers import (
    TagSerializer, DesignCategorySerializer, FamilySerializer,
    DesignSerializer, DesignBatchUploadResponseSerializer
)
from .filters import DesignFilter
from .pagination import StandardResultsSetPagination
from .permissions import (
    CanViewCatalog, CanCreateDesign, CanUpdateDesign, CanDeleteDesign,
    CanBulkUploadDesigns, CanManageCategories, CanManageFamilies, CanManageTags
)


class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS: 
            return True
        return request.user and (request.user.is_staff or getattr(obj, 'created_by_id', None) == request.user.id)


class TagViewSet(viewsets.ModelViewSet):
    queryset = Tag.objects.all().order_by('name')
    serializer_class = TagSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageTags]


class DesignCategoryViewSet(viewsets.ModelViewSet):
    queryset = DesignCategory.objects.all().order_by('name')
    serializer_class = DesignCategorySerializer
    permission_classes = [permissions.IsAuthenticated, CanManageCategories]


class FamilyViewSet(viewsets.ModelViewSet):
    queryset = Family.objects.all().order_by('-created_at')
    serializer_class = FamilySerializer
    permission_classes = [permissions.IsAuthenticated, CanManageFamilies]


class DesignViewSet(viewsets.ModelViewSet):
    queryset = (Design.objects.all()
        .select_related('created_by', 'designer')
        .prefetch_related('tags', 'categories', 'design_families__family', 'suitable_locations'))
    serializer_class = DesignSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = DesignFilter
    search_fields = ['title', 'description', 'tags__name', 'categories__name']
    ordering_fields = ['created_at', 'updated_at', 'title', 'views_count', 'downloads_count', 'design_type']
    ordering = ['-created_at']
    pagination_class = StandardResultsSetPagination

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(created_by=user, designer=user)

    def retrieve(self, request, *args, **kwargs):
        obj = self.get_object()
        obj.views_count = models.F('views_count') + 1
        obj.save(update_fields=['views_count'])
        obj.refresh_from_db()
        return super().retrieve(request, *args, **kwargs)

    @action(detail=True, methods=['post'], url_path='download', permission_classes=[permissions.IsAuthenticated])
    def download(self, request, pk=None):
        obj = self.get_object()
        obj.downloads_count = models.F('downloads_count') + 1
        obj.save(update_fields=['downloads_count'])
        obj.refresh_from_db()
        return Response({
            'message': 'دانلود ثبت شد',
            'downloads_count': obj.downloads_count
        }, status=200)

    def get_permissions(self):
        """
        Override برای اختصاص permission class مناسب به هر action
        """
        if self.action in ['list', 'retrieve']:
            permission_classes = [permissions.IsAuthenticated, CanViewCatalog]
        elif self.action == 'create':
            permission_classes = [permissions.IsAuthenticated, CanCreateDesign]
        elif self.action in ['update', 'partial_update']:
            permission_classes = [permissions.IsAuthenticated, CanUpdateDesign]
        elif self.action == 'destroy':
            permission_classes = [permissions.IsAuthenticated, CanDeleteDesign]
        else:
            permission_classes = [permissions.IsAuthenticated]
        
        return [permission() for permission in permission_classes]

    @action(detail=False, methods=['post'], url_path='check-duplicate', permission_classes=[permissions.IsAuthenticated])
    def check_duplicate(self, request, *args, **kwargs):
        """بررسی تکراری بودن فایل بر اساس hash"""
        if 'file' not in request.FILES:
            return Response({"detail": "فایل ارسال نشده."}, status=400)
        
        uploaded_file = request.FILES['file']
        
        # محاسبه hash فایل
        try:
            file_content = uploaded_file.read()
            file_hash = hashlib.sha256(file_content).hexdigest()
            uploaded_file.seek(0)  # بازگشت به ابتدای فایل
            
            # بررسی وجود فایل با همین hash
            existing_design = Design.objects.filter(file_hash=file_hash).first()
            
            if existing_design:
                return Response({
                    'is_duplicate': True,
                    'existing_design': {
                        'id': existing_design.id,
                        'title': existing_design.title,
                        'design_kind': existing_design.get_design_kind_display() if existing_design.design_kind else None,
                        'created_at': existing_design.created_at
                    },
                    'file_hash': file_hash
                }, status=200)
            else:
                return Response({
                    'is_duplicate': False,
                    'file_hash': file_hash
                }, status=200)
                
        except Exception as e:
            return Response({"detail": f"خطا در بررسی فایل: {str(e)}"}, status=500)

    @action(detail=False, methods=['post'], url_path='batch-upload', permission_classes=[CanBulkUploadDesigns])
    def batch_upload(self, request, *args, **kwargs):
        """
        فرم درخواست (multipart/form-data):
        files[]: چندین فایل یا یک فایل .zip
        design_kind: (اختیاری) نوع طرح: benook, flower, half_flower, tool, tek, darzi
        family_id: (اختیاری)
        category_ids: 1,2,3  (اختیاری - CSV یا تکراری)
        tag_ids: 4,5,6      (اختیاری - CSV یا تکراری)
        default_status: draft/pending/approved/rejected  (اختیاری)
        """
        user = request.user
        files = request.FILES.getlist('files')
        if not files:
            return Response({"detail": "هیچ فایلی ارسال نشده."}, status=400)

        # پارامترها
        design_kind = request.data.get('design_kind')
        # Validate design_kind if provided
        if design_kind:
            valid_kinds = ['benook', 'flower', 'half_flower', 'tool', 'tek', 'darzi']
            if design_kind not in valid_kinds:
                return Response({"detail": f"نوع طرح نامعتبر است. مقادیر معتبر: {', '.join(valid_kinds)}"}, status=400)
        
        family_id = request.data.get('family_id')
        default_status = request.data.get('default_status') or 'pending'
        category_ids = request.data.getlist('category_ids') or (request.data.get('category_ids') or '').split(',')
        tag_ids = request.data.getlist('tag_ids') or (request.data.get('tag_ids') or '').split(',')
        category_ids = [int(x) for x in category_ids if str(x).strip().isdigit()]
        tag_ids = [int(x) for x in tag_ids if str(x).strip().isdigit()]

        family = None
        if family_id:
            try:
                family = Family.objects.get(pk=int(family_id))
            except Family.DoesNotExist:
                return Response({"detail": "خانواده یافت نشد."}, status=400)

        try:
            import logging
            logger = logging.getLogger(__name__)
            logger.info(f"Batch upload started: {len(files)} files, design_kind={design_kind}, tag_ids={tag_ids}, family_id={family_id}")
            
            created, errors = Design.bulk_create_from_files(
                files,
                created_by=user, designer=user,
                family=family, category_ids=category_ids, tag_ids=tag_ids,
                default_status=default_status, design_kind=design_kind
            )
            
            logger.info(f"Batch upload completed: {len(created)} designs created, {len(errors)} errors")
            
            if len(created) == 0:
                logger.warning("No designs were created from the uploaded files!")
                # Log all errors
                for file_name, error_info in errors.items():
                    logger.error(f"Error for {file_name}: {error_info.get('error', 'Unknown error')}")
                
                return Response({
                    "detail": "هیچ طرحی از فایل‌های ارسالی ایجاد نشد. لطفاً فایل‌ها را بررسی کنید.",
                    "created_ids": [],
                    "skipped": [f.name for f in files],
                    "errors": errors,  # Include errors in response
                    "family": family.id if family else None,
                    "categories": category_ids,
                    "tags": tag_ids
                }, status=200)
            
        except Exception as e:
            import traceback
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Batch upload error: {str(e)}", exc_info=True)
            return Response({
                "detail": f"خطا در آپلود فایل‌ها: {str(e)}",
                "traceback": traceback.format_exc() if settings.DEBUG else None
            }, status=500)
        skipped = [f.name for f in files if f.name in errors]
        data = {
            "created_ids": [d.id for d in created],
            "skipped": skipped,
            "errors": errors if errors else {},
            "family": family.id if family else None,
            "categories": category_ids,
            "tags": tag_ids
        }
        return Response(data, status=201)
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bulk_update(self, request):
        """به‌روزرسانی دسته‌ای طراحی‌ها"""
        design_ids = request.data.get('design_ids', [])
        update_data = request.data.get('data', {})
        
        if not design_ids:
            return Response(
                {'error': 'design_ids الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role('admin') or user.has_role('business_owner')):
            return Response(
                {'error': 'شما مجاز به تغییر طراحی‌ها نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # به‌روزرسانی
        updated_count = Design.objects.filter(
            id__in=design_ids
        ).update(**update_data)
        
        return Response({
            'message': f'{updated_count} طراحی به‌روزرسانی شد',
            'updated_count': updated_count
        })
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bulk_delete(self, request):
        """حذف دسته‌ای طراحی‌ها"""
        design_ids = request.data.get('design_ids', [])
        
        if not design_ids:
            return Response(
                {'error': 'design_ids الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role('admin') or user.has_role('business_owner')):
            return Response(
                {'error': 'شما مجاز به حذف طراحی‌ها نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # حذف
        deleted_count, _ = Design.objects.filter(
            id__in=design_ids
        ).delete()
        
        return Response({
            'message': f'{deleted_count} طراحی حذف شد',
            'deleted_count': deleted_count
        })
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bulk_archive(self, request):
        """آرشیو دسته‌ای طراحی‌ها"""
        design_ids = request.data.get('design_ids', [])
        
        if not design_ids:
            return Response(
                {'error': 'design_ids الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role('admin') or user.has_role('business_owner')):
            return Response(
                {'error': 'شما مجاز به آرشیو طراحی‌ها نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # آرشیو
        updated_count = Design.objects.filter(
            id__in=design_ids
        ).update(is_archived=True)
        
        return Response({
            'message': f'{updated_count} طراحی آرشیو شد',
            'updated_count': updated_count
        })
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bulk_unarchive(self, request):
        """خروج از آرشیو دسته‌ای طراحی‌ها"""
        design_ids = request.data.get('design_ids', [])
        
        if not design_ids:
            return Response(
                {'error': 'design_ids الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role('admin') or user.has_role('business_owner')):
            return Response(
                {'error': 'شما مجاز به خروج از آرشیو طراحی‌ها نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # خروج از آرشیو
        updated_count = Design.objects.filter(
            id__in=design_ids
        ).update(is_archived=False)
        
        return Response({
            'message': f'{updated_count} طراحی از آرشیو خارج شد',
            'updated_count': updated_count
        })
    
    @action(detail=False, methods=['get'], url_path='featured', permission_classes=[permissions.IsAuthenticated])
    def featured(self, request):
        """دریافت طرح‌های ویژه"""
        queryset = self.get_queryset().filter(is_featured=True, is_archived=False)
        
        # اعمال فیلترها
        queryset = self.filter_queryset(queryset)
        
        # صفحه‌بندی
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'results': serializer.data,
            'count': queryset.count()
        })
    
    @action(detail=False, methods=['get'], url_path='archived', permission_classes=[permissions.IsAuthenticated])
    def archived(self, request):
        """دریافت طرح‌های آرشیو شده"""
        queryset = self.get_queryset().filter(is_archived=True)
        
        # اعمال فیلترها
        queryset = self.filter_queryset(queryset)
        
        # صفحه‌بندی
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'results': serializer.data,
            'count': queryset.count()
        })
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def tasks(self, request):
        """دریافت وظایف طراحی"""
        user = request.user
        
        # فیلتر بر اساس نقش کاربر
        if user.has_role('admin'):
            queryset = Design.objects.all()
        elif user.has_role('set_designer'):
            queryset = Design.objects.filter(designer=user)
        else:
            queryset = Design.objects.none()
        
        # فیلترهای اضافی
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        priority = request.query_params.get('priority')
        if priority:
            queryset = queryset.filter(priority=priority)
        
        # صفحه‌بندی
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 20))
        start = (page - 1) * page_size
        end = start + page_size
        
        results = queryset[start:end]
        total_count = queryset.count()
        
        return Response({
            'results': DesignSerializer(results, many=True).data,
            'count': total_count,
            'page': page,
            'page_size': page_size,
            'total_pages': (total_count + page_size - 1) // page_size
        })