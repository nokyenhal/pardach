# apps/template_app/sizes/views.py
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q, Count
from .models import SizeTemplate, SizeMeasurement, SizeCategory, SizePreset, SizeValidationRule
from .serializers import (
    SizeTemplateSerializer, SizeMeasurementSerializer, SizeCategorySerializer,
    SizePresetSerializer, SizeValidationRuleSerializer, SizeMeasurementCreateSerializer,
    SizeTemplateWithMeasurementsSerializer, SizeBulkCreateSerializer
)


class SizeCategoryViewSet(viewsets.ModelViewSet):
    """مدیریت دسته‌بندی‌های اندازه"""
    queryset = SizeCategory.objects.all()
    serializer_class = SizeCategorySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """فیلتر کردن دسته‌بندی‌های فعال"""
        queryset = SizeCategory.objects.all()
        if self.request.query_params.get('active_only') == 'true':
            queryset = queryset.filter(is_active=True)
        return queryset.order_by('name')


class SizeValidationRuleViewSet(viewsets.ModelViewSet):
    """مدیریت قوانین اعتبارسنجی اندازه"""
    queryset = SizeValidationRule.objects.all()
    serializer_class = SizeValidationRuleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """فیلتر کردن قوانین فعال"""
        queryset = SizeValidationRule.objects.all()
        if self.request.query_params.get('active_only') == 'true':
            queryset = queryset.filter(is_active=True)
        return queryset.order_by('field_name', 'name')


class SizePresetViewSet(viewsets.ModelViewSet):
    """مدیریت پیش‌تنظیمات اندازه"""
    queryset = SizePreset.objects.all()
    serializer_class = SizePresetSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """فیلتر کردن پیش‌تنظیمات فعال"""
        queryset = SizePreset.objects.select_related('category', 'created_by').all()
        if self.request.query_params.get('active_only') == 'true':
            queryset = queryset.filter(is_active=True)
        
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category_id=category)
        
        return queryset.order_by('category__name', 'name')


class SizeTemplateViewSet(viewsets.ModelViewSet):
    """مدیریت قالب‌های اندازه"""
    queryset = SizeTemplate.objects.all()
    serializer_class = SizeTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """فیلتر کردن قالب‌های فعال"""
        queryset = SizeTemplate.objects.select_related('created_by').prefetch_related('measurements').all()
        if self.request.query_params.get('active_only') == 'true':
            queryset = queryset.filter(is_active=True)
        
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | 
                Q(description__icontains=search)
            )
        
        return queryset.order_by('name')
    
    def get_serializer_class(self):
        """انتخاب سریالایزر مناسب"""
        if self.action == 'retrieve':
            return SizeTemplateWithMeasurementsSerializer
        return SizeTemplateSerializer
    
    @action(detail=True, methods=['get'])
    def measurements(self, request, pk=None):
        """دریافت اندازه‌گیری‌های یک قالب"""
        template = self.get_object()
        measurements = template.measurements.filter(is_active=True)
        serializer = SizeMeasurementSerializer(measurements, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def bulk_create_measurements(self, request, pk=None):
        """ایجاد دسته‌ای اندازه‌گیری‌ها"""
        template = self.get_object()
        data = request.data.copy()
        data['template'] = template.id
        
        serializer = SizeBulkCreateSerializer(data=data)
        if serializer.is_valid():
            measurements = serializer.save()
            response_serializer = SizeMeasurementSerializer(measurements, many=True)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def stats(self, request, pk=None):
        """آمار قالب اندازه"""
        template = self.get_object()
        measurements = template.measurements.filter(is_active=True)
        
        stats = {
            'total_measurements': measurements.count(),
            'filled_measurements': measurements.exclude(
                dress_length__isnull=True,
                dress_width__isnull=True,
                pendulum_length__isnull=True,
                pendulum_width__isnull=True,
                sleeve_size__isnull=True,
                panel_size__isnull=True,
                collar_width__isnull=True,
                collar_length__isnull=True,
                skirt_distance__isnull=True,
                pendulum_cuff_distance__isnull=True,
                fabric_side_distance__isnull=True,
                fabric_top_distance__isnull=True
            ).count(),
            'recent_measurements': measurements.order_by('-created_at')[:5].count()
        }
        
        return Response(stats)


class SizeMeasurementViewSet(viewsets.ModelViewSet):
    """مدیریت اندازه‌گیری‌ها"""
    queryset = SizeMeasurement.objects.all()
    serializer_class = SizeMeasurementSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """فیلتر کردن اندازه‌گیری‌ها"""
        queryset = SizeMeasurement.objects.select_related('template', 'created_by').all()
        
        if self.request.query_params.get('active_only') == 'true':
            queryset = queryset.filter(is_active=True)
        
        template = self.request.query_params.get('template')
        if template:
            queryset = queryset.filter(template_id=template)
        
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(size_name__icontains=search) | 
                Q(size_notes__icontains=search) |
                Q(template__name__icontains=search)
            )
        
        return queryset.order_by('template__name', 'size_name')
    
    def get_serializer_class(self):
        """انتخاب سریالایزر مناسب"""
        if self.action == 'create':
            return SizeMeasurementCreateSerializer
        return SizeMeasurementSerializer
    
    def perform_create(self, serializer):
        """تعیین کاربر ایجادکننده"""
        serializer.save(created_by=self.request.user)
    
    @action(detail=False, methods=['get'])
    def by_template(self, request):
        """دریافت اندازه‌گیری‌ها بر اساس قالب"""
        template_id = request.query_params.get('template_id')
        if not template_id:
            return Response(
                {'error': 'template_id parameter is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        template = get_object_or_404(SizeTemplate, id=template_id)
        measurements = template.measurements.filter(is_active=True)
        serializer = SizeMeasurementSerializer(measurements, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        """جستجوی پیشرفته اندازه‌گیری‌ها"""
        query = request.query_params.get('q', '')
        template_id = request.query_params.get('template_id')
        
        queryset = self.get_queryset()
        
        if query:
            queryset = queryset.filter(
                Q(size_name__icontains=query) | 
                Q(size_notes__icontains=query) |
                Q(template__name__icontains=query)
            )
        
        if template_id:
            queryset = queryset.filter(template_id=template_id)
        
        serializer = SizeMeasurementSerializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def duplicate(self, request, pk=None):
        """کپی کردن اندازه‌گیری"""
        original = self.get_object()
        new_name = request.data.get('new_name', f"{original.size_name} (کپی)")
        
        # بررسی تکراری نبودن نام
        if SizeMeasurement.objects.filter(
            template=original.template, 
            size_name=new_name
        ).exists():
            return Response(
                {'error': f'اندازه "{new_name}" قبلاً وجود دارد'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # ایجاد کپی
        new_measurement = SizeMeasurement.objects.create(
            template=original.template,
            size_name=new_name,
            size_notes=original.size_notes,
            dress_length=original.dress_length,
            dress_width=original.dress_width,
            pendulum_length=original.pendulum_length,
            pendulum_width=original.pendulum_width,
            sleeve_size=original.sleeve_size,
            panel_size=original.panel_size,
            collar_width=original.collar_width,
            collar_length=original.collar_length,
            skirt_distance=original.skirt_distance,
            pendulum_cuff_distance=original.pendulum_cuff_distance,
            fabric_side_distance=original.fabric_side_distance,
            fabric_top_distance=original.fabric_top_distance,
            created_by=request.user
        )
        
        serializer = SizeMeasurementSerializer(new_measurement)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """آمار کلی اندازه‌گیری‌ها"""
        queryset = self.get_queryset()
        
        stats = {
            'total_measurements': queryset.count(),
            'active_measurements': queryset.filter(is_active=True).count(),
            'templates_count': queryset.values('template').distinct().count(),
            'recent_measurements': queryset.order_by('-created_at')[:10].count()
        }
        
        return Response(stats)
