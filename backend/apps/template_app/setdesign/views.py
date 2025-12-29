from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Q
from .models import SetDesign, SetDesignRevision, SetDesignFileBundle, SetAssignment
from .serializers import SetDesignSerializer, SetDesignRevisionSerializer, SetDesignFileBundleSerializer, SetAssignmentSerializer


class SetDesignViewSet(viewsets.ModelViewSet):
    queryset = SetDesign.objects.all()
    serializer_class = SetDesignSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # فیلتر بر اساس نقش کاربر
        if user.has_role('admin'):
            return SetDesign.objects.all()
        elif user.has_role('set_designer'):
            return SetDesign.objects.filter(assigned_to=user)
        elif user.has_role('business_owner'):
            return SetDesign.objects.filter(
                user_template__user__business=user.business
            )
        else:
            return SetDesign.objects.filter(
                user_template__user=user
            )
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def stats(self, request):
        """آمار ست‌بندی‌ها"""
        queryset = self.get_queryset()
        
        stats = {
            'total_set_designs': queryset.count(),
            'pending_set_designs': queryset.filter(status='pending').count(),
            'in_progress_set_designs': queryset.filter(status='in_progress').count(),
            'review_set_designs': queryset.filter(status='review').count(),
            'approved_set_designs': queryset.filter(status='approved').count(),
            'done_set_designs': queryset.filter(status='done').count(),
            'needs_revision_set_designs': queryset.filter(status='needs_revision').count(),
            'set_designs_by_status': list(
                queryset.values('status').annotate(count=Count('id'))
            ),
            'recent_set_designs': SetDesignSerializer(
                queryset.order_by('-created_at')[:5], 
                many=True
            ).data
        }
        
        return Response(stats)
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def search(self, request):
        """جستجوی ست‌بندی‌ها"""
        query = request.query_params.get('q', '')
        queryset = self.get_queryset()
        
        if query:
            queryset = queryset.filter(
                Q(user_template__template__name__icontains=query) |
                Q(notes__icontains=query) |
                Q(user_template__user__username__icontains=query)
            )
        
        # فیلترهای اضافی
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        assigned_to = request.query_params.get('assigned_to')
        if assigned_to:
            queryset = queryset.filter(assigned_to_id=assigned_to)
        
        # صفحه‌بندی
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 20))
        start = (page - 1) * page_size
        end = start + page_size
        
        results = queryset[start:end]
        total_count = queryset.count()
        
        return Response({
            'results': SetDesignSerializer(results, many=True).data,
            'count': total_count,
            'page': page,
            'page_size': page_size,
            'total_pages': (total_count + page_size - 1) // page_size
        })
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bulk_update(self, request):
        """به‌روزرسانی دسته‌ای ست‌بندی‌ها"""
        set_design_ids = request.data.get('set_design_ids', [])
        update_data = request.data.get('data', {})
        
        if not set_design_ids:
            return Response(
                {'error': 'set_design_ids الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role('admin') or user.has_role('business_owner')):
            return Response(
                {'error': 'شما مجاز به تغییر ست‌بندی‌ها نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # به‌روزرسانی
        updated_count = SetDesign.objects.filter(
            id__in=set_design_ids
        ).update(**update_data)
        
        return Response({
            'message': f'{updated_count} ست‌بندی به‌روزرسانی شد',
            'updated_count': updated_count
        })
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bulk_delete(self, request):
        """حذف دسته‌ای ست‌بندی‌ها"""
        set_design_ids = request.data.get('set_design_ids', [])
        
        if not set_design_ids:
            return Response(
                {'error': 'set_design_ids الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role('admin') or user.has_role('business_owner')):
            return Response(
                {'error': 'شما مجاز به حذف ست‌بندی‌ها نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # حذف
        deleted_count, _ = SetDesign.objects.filter(
            id__in=set_design_ids
        ).delete()
        
        return Response({
            'message': f'{deleted_count} ست‌بندی حذف شد',
            'deleted_count': deleted_count
        })


class SetDesignRevisionViewSet(viewsets.ModelViewSet):
    queryset = SetDesignRevision.objects.all()
    serializer_class = SetDesignRevisionSerializer
    permission_classes = [permissions.IsAuthenticated]


class SetDesignFileBundleViewSet(viewsets.ModelViewSet):
    queryset = SetDesignFileBundle.objects.all()
    serializer_class = SetDesignFileBundleSerializer
    permission_classes = [permissions.IsAuthenticated]


class SetAssignmentViewSet(viewsets.ModelViewSet):
    queryset = SetAssignment.objects.all()
    serializer_class = SetAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]
