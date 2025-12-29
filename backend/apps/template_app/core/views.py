from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Template, TemplateSize
from .serializers import TemplateSerializer, TemplateSizeSerializer


class TemplateViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet برای قالب‌ها (فقط خواندن)
    """
    queryset = Template.objects.filter(is_published=True)
    serializer_class = TemplateSerializer
    lookup_field = 'id'

    @action(detail=True, methods=['get'])
    def sizes(self, request, id=None):
        """دریافت سایزهای یک قالب"""
        template = self.get_object()
        sizes = template.sizes.all()
        serializer = TemplateSizeSerializer(sizes, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], url_path='published')
    def published(self, request):
        """دریافت قالب‌های منتشر شده"""
        queryset = self.get_queryset().filter(is_published=True)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class TemplateSizeViewSet(viewsets.ModelViewSet):
    """
    ViewSet برای مدیریت سایزهای قالب‌ها
    """
    serializer_class = TemplateSizeSerializer
    lookup_field = 'id'

    def get_queryset(self):
        template_id = self.kwargs.get('template_pk')
        if template_id:
            return TemplateSize.objects.filter(template_id=template_id)
        return TemplateSize.objects.none()

    def get_template(self):
        template_id = self.kwargs.get('template_pk')
        return get_object_or_404(Template, id=template_id)

    def perform_create(self, serializer):
        template = self.get_template()
        serializer.save(template=template)

    def list(self, request, template_pk=None):
        """لیست سایزهای یک قالب"""
        template = self.get_template()
        sizes = template.sizes.all()
        serializer = self.get_serializer(sizes, many=True)
        return Response(serializer.data)

    def create(self, request, template_pk=None):
        """ایجاد سایز جدید برای یک قالب"""
        template = self.get_template()
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save(template=template)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, template_pk=None, id=None):
        """دریافت یک سایز خاص"""
        size = get_object_or_404(TemplateSize, id=id, template_id=template_pk)
        serializer = self.get_serializer(size)
        return Response(serializer.data)

    def update(self, request, template_pk=None, id=None):
        """به‌روزرسانی یک سایز"""
        size = get_object_or_404(TemplateSize, id=id, template_id=template_pk)
        serializer = self.get_serializer(size, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, template_pk=None, id=None):
        """حذف یک سایز"""
        size = get_object_or_404(TemplateSize, id=id, template_id=template_pk)
        size.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)