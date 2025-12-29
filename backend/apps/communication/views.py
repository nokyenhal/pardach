"""
ویوهای سیستم ارتباطات
"""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count, Avg, F
from django.utils import timezone
from datetime import timedelta

from .models import (
    Communication, Message, CommunicationTemplate, 
    CommunicationNote, CommunicationRating
)
from .serializers import (
    CommunicationSerializer, CommunicationCreateSerializer,
    MessageSerializer, MessageCreateSerializer,
    CommunicationTemplateSerializer, CommunicationNoteSerializer,
    CommunicationRatingSerializer, CommunicationStatsSerializer
)
from .permissions import IsOwnerOrStaff, IsStaffOrReadOnly


class CommunicationViewSet(viewsets.ModelViewSet):
    """ویوست ارتباطات"""
    serializer_class = CommunicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Communication.objects.all()
        return Communication.objects.filter(user=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CommunicationCreateSerializer
        return CommunicationSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        """آمار ارتباطات"""
        queryset = self.get_queryset()
        
        # آمار کلی
        total = queryset.count()
        open_count = queryset.filter(status='open').count()
        in_progress_count = queryset.filter(status='in_progress').count()
        resolved_count = queryset.filter(status='resolved').count()
        closed_count = queryset.filter(status='closed').count()
        
        # میانگین زمان حل
        resolved_communications = queryset.filter(
            status='resolved',
            resolved_at__isnull=False
        )
        if resolved_communications.exists():
            avg_resolution_time = resolved_communications.aggregate(
                avg_time=Avg(F('resolved_at') - F('created_at'))
            )['avg_time']
        else:
            avg_resolution_time = timedelta(0)
        
        # میانگین امتیاز
        avg_rating = CommunicationRating.objects.filter(
            communication__in=queryset
        ).aggregate(avg_rating=Avg('rating'))['avg_rating'] or 0
        
        # آمار بر اساس نوع
        by_type = queryset.values('type').annotate(count=Count('id'))
        communications_by_type = {item['type']: item['count'] for item in by_type}
        
        # آمار بر اساس کانال
        by_channel = queryset.values('channel').annotate(count=Count('id'))
        communications_by_channel = {item['channel']: item['count'] for item in by_channel}
        
        # آمار بر اساس اولویت
        by_priority = queryset.values('priority').annotate(count=Count('id'))
        communications_by_priority = {item['priority']: item['count'] for item in by_priority}
        
        # آمار بر اساس وضعیت
        by_status = queryset.values('status').annotate(count=Count('id'))
        communications_by_status = {item['status']: item['count'] for item in by_status}
        
        # ارتباطات اخیر
        recent = queryset.order_by('-created_at')[:10]
        recent_serializer = CommunicationSerializer(recent, many=True)
        
        # ارتباطات با بالاترین امتیاز
        top_rated = queryset.filter(
            rating__isnull=False
        ).order_by('-rating__rating')[:10]
        top_rated_serializer = CommunicationSerializer(top_rated, many=True)
        
        stats_data = {
            'total_communications': total,
            'open_communications': open_count,
            'in_progress_communications': in_progress_count,
            'resolved_communications': resolved_count,
            'closed_communications': closed_count,
            'average_resolution_time': avg_resolution_time,
            'average_rating': round(avg_rating, 2),
            'communications_by_type': communications_by_type,
            'communications_by_channel': communications_by_channel,
            'communications_by_priority': communications_by_priority,
            'communications_by_status': communications_by_status,
            'recent_communications': recent_serializer.data,
            'top_rated_communications': top_rated_serializer.data,
        }
        
        serializer = CommunicationStatsSerializer(stats_data)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], url_path='assign')
    def assign(self, request, pk=None):
        """اختصاص ارتباط به کاربر"""
        communication = self.get_object()
        assigned_to_id = request.data.get('assigned_to')
        
        if not assigned_to_id:
            return Response(
                {'error': 'شناسه کاربر الزامی است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            assigned_user = User.objects.get(id=assigned_to_id)
            communication.assigned_to = assigned_user
            communication.status = 'in_progress'
            communication.save()
            
            return Response({
                'message': 'ارتباط با موفقیت اختصاص یافت',
                'assigned_to': assigned_user.username
            })
        except User.DoesNotExist:
            return Response(
                {'error': 'کاربر یافت نشد'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'], url_path='resolve')
    def resolve(self, request, pk=None):
        """حل کردن ارتباط"""
        communication = self.get_object()
        communication.status = 'resolved'
        communication.resolved_at = timezone.now()
        communication.save()
        
        return Response({'message': 'ارتباط با موفقیت حل شد'})
    
    @action(detail=True, methods=['post'], url_path='close')
    def close(self, request, pk=None):
        """بستن ارتباط"""
        communication = self.get_object()
        communication.status = 'closed'
        communication.closed_at = timezone.now()
        communication.save()
        
        return Response({'message': 'ارتباط با موفقیت بسته شد'})
    
    @action(detail=True, methods=['post'], url_path='reopen')
    def reopen(self, request, pk=None):
        """باز کردن مجدد ارتباط"""
        communication = self.get_object()
        communication.status = 'open'
        communication.resolved_at = None
        communication.closed_at = None
        communication.save()
        
        return Response({'message': 'ارتباط با موفقیت باز شد'})


class MessageViewSet(viewsets.ModelViewSet):
    """ویوست پیام‌ها"""
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        communication_id = self.request.query_params.get('communication')
        if communication_id:
            return Message.objects.filter(communication_id=communication_id)
        return Message.objects.none()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MessageCreateSerializer
        return MessageSerializer
    
    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)
    
    @action(detail=True, methods=['post'], url_path='mark-read')
    def mark_read(self, request, pk=None):
        """علامت‌گذاری پیام به عنوان خوانده شده"""
        message = self.get_object()
        message.is_read = True
        message.read_at = timezone.now()
        message.save()
        
        return Response({'message': 'پیام به عنوان خوانده شده علامت‌گذاری شد'})
    
    @action(detail=False, methods=['post'], url_path='mark-all-read')
    def mark_all_read(self, request):
        """علامت‌گذاری همه پیام‌ها به عنوان خوانده شده"""
        communication_id = request.data.get('communication')
        if not communication_id:
            return Response(
                {'error': 'شناسه ارتباط الزامی است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        updated = Message.objects.filter(
            communication_id=communication_id,
            is_read=False
        ).update(
            is_read=True,
            read_at=timezone.now()
        )
        
        return Response({'updated': updated})


class CommunicationTemplateViewSet(viewsets.ModelViewSet):
    """ویوست الگوهای ارتباط"""
    queryset = CommunicationTemplate.objects.all()
    serializer_class = CommunicationTemplateSerializer
    permission_classes = [permissions.IsAuthenticated, IsStaffOrReadOnly]
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'], url_path='use')
    def use_template(self, request, pk=None):
        """استفاده از الگو"""
        template = self.get_object()
        communication_id = request.data.get('communication_id')
        
        if not communication_id:
            return Response(
                {'error': 'شناسه ارتباط الزامی است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            communication = Communication.objects.get(id=communication_id)
            
            # ایجاد پیام با استفاده از الگو
            content = template.content_template
            subject = template.subject_template
            
            # جایگزینی متغیرها (در صورت وجود)
            # اینجا می‌توانید منطق جایگزینی متغیرها را پیاده‌سازی کنید
            
            return Response({
                'subject': subject,
                'content': content,
                'template_name': template.name
            })
        except Communication.DoesNotExist:
            return Response(
                {'error': 'ارتباط یافت نشد'},
                status=status.HTTP_404_NOT_FOUND
            )


class CommunicationNoteViewSet(viewsets.ModelViewSet):
    """ویوست یادداشت‌های ارتباط"""
    serializer_class = CommunicationNoteSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        communication_id = self.request.query_params.get('communication')
        if communication_id:
            return CommunicationNote.objects.filter(communication_id=communication_id)
        return CommunicationNote.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class CommunicationRatingViewSet(viewsets.ModelViewSet):
    """ویوست امتیازدهی ارتباطات"""
    serializer_class = CommunicationRatingSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return CommunicationRating.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)