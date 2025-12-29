from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.db import transaction
from .models import Order, OrderSection, OrderSectionSize, PrintLocation
from .serializers import (
    OrderSerializer, OrderCreateSerializer, OrderSectionSerializer,
    OrderSectionCreateSerializer, OrderSectionSizeSerializer,
    OrderAssignDesignerSerializer, OrderCustomerApprovalSerializer,
    OrderUploadFinalFileSerializer, PrintLocationSerializer
)
from .permissions import IsOrderOwner, IsAssignedDesigner, IsWorkshopOperator
from apps.shared.constants import SystemRoles, OrderStatuses, SetDesignStatuses


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Filter based on user role
        if user.has_role(SystemRoles.ADMIN):
            return Order.objects.all()
        elif user.has_role(SystemRoles.SET_DESIGNER):
            return Order.objects.filter(assigned_designer=user)
        elif user.has_role(SystemRoles.WORKSHOP_OPERATOR):
            return Order.objects.filter(business__users=user)
        else:
            # Customer can only see their own orders
            return Order.objects.filter(customer=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return OrderCreateSerializer
        return OrderSerializer
    
    def perform_create(self, serializer):
        # Set customer to current user if not specified
        if not serializer.validated_data.get('customer'):
            serializer.save(customer=self.request.user)
        else:
            serializer.save()
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def assign_designer(self, request, pk=None):
        """اختصاص سفارش به طراح"""
        order = self.get_object()
        
        # Check permissions
        if not (request.user.has_role(SystemRoles.ADMIN) or request.user.has_role(SystemRoles.WORKSHOP_OPERATOR)):
            return Response(
                {'error': 'شما مجاز به اختصاص سفارش نیستید.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = OrderAssignDesignerSerializer(data=request.data)
        if serializer.is_valid():
            designer_id = serializer.validated_data['designer_id']
            order.assigned_designer_id = designer_id
            order.status = OrderStatuses.DESIGNER_ASSIGNED
            order.save()
            
            return Response({'message': 'سفارش با موفقیت به طراح اختصاص یافت.'})
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'], permission_classes=[IsOrderOwner])
    def customer_approval(self, request, pk=None):
        """تأیید یا رد طرح توسط مشتری"""
        order = self.get_object()
        
        if order.status not in [OrderStatuses.READY_FOR_REVIEW]:
            return Response(
                {'error': 'سفارش در وضعیت مناسب برای تأیید نیست.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = OrderCustomerApprovalSerializer(data=request.data)
        if serializer.is_valid():
            approval_status = serializer.validated_data['approval_status']
            feedback = serializer.validated_data.get('feedback', '')
            
            order.customer_approval_status = approval_status
            if approval_status == 'approved':
                order.status = OrderStatuses.CUSTOMER_APPROVED
            elif approval_status == 'rejected':
                order.status = OrderStatuses.SETDESIGN_IN_PROGRESS
            
            order.save()
            
            return Response({'message': 'وضعیت تأیید با موفقیت بروزرسانی شد.'})
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAssignedDesigner])
    def upload_final_file(self, request, pk=None):
        """آپلود فایل نهایی توسط طراح"""
        order = self.get_object()
        
        serializer = OrderUploadFinalFileSerializer(
            order, 
            data=request.data, 
            context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'فایل نهایی با موفقیت آپلود شد.'})
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def sections(self, request, pk=None):
        """دریافت بخش‌های سفارش"""
        order = self.get_object()
        sections = order.sections.all()
        serializer = OrderSectionSerializer(sections, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsOrderOwner])
    def add_section(self, request, pk=None):
        """افزودن بخش جدید به سفارش"""
        order = self.get_object()
        
        if order.status not in ['draft', 'submitted']:
            return Response(
                {'error': 'فقط سفارشات پیش‌نویس یا ثبت شده قابل ویرایش هستند.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = OrderSectionCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(order=order)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def create_set_design(self, request, pk=None):
        """ایجاد ست‌بندی برای سفارش"""
        order = self.get_object()
        
        # Check if order already has a set design
        if order.set_design:
            return Response(
                {'error': 'این سفارش قبلاً ست‌بندی شده است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get template and measurements from request
        template_id = request.data.get('template_id')
        measurements = request.data.get('measurements', {})
        
        if not template_id:
            return Response(
                {'error': 'template_id الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            with transaction.atomic():
                # Import models
                from apps.template_app.placement.models import UserTemplate
                from apps.template_app.setdesign.models import SetDesign
                
                # Create UserTemplate
                user_template = UserTemplate.objects.create(
                    template_id=template_id,
                    user=order.customer,
                    measurements=measurements,
                    status='editing'
                )
                
                # Create SetDesign
                set_design = SetDesign.objects.create(
                    user_template=user_template,
                    status='pending'
                )
                
                # Link to order
                order.user_template = user_template
                order.set_design = set_design
                order.save()
                
                return Response({
                    'message': 'ست‌بندی با موفقیت ایجاد شد',
                    'set_design_id': set_design.id,
                    'user_template_id': user_template.id
                }, status=status.HTTP_201_CREATED)
                
        except Exception as e:
            return Response(
                {'error': f'خطا در ایجاد ست‌بندی: {str(e)}'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def set_design_status(self, request, pk=None):
        """دریافت وضعیت ست‌بندی سفارش"""
        order = self.get_object()
        
        if not order.set_design:
            return Response({
                'has_set_design': False,
                'message': 'این سفارش ست‌بندی ندارد'
            })
        
        return Response({
            'has_set_design': True,
            'set_design_id': order.set_design.id,
            'status': order.set_design.status,
            'preview_url': order.set_design.preview_file.url if order.set_design.preview_file else None,
            'output_file_url': order.set_design.output_file.url if order.set_design.output_file else None,
            'created_at': order.set_design.created_at,
            'updated_at': order.set_design.updated_at
        })

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def update_set_design_status(self, request, pk=None):
        """بروزرسانی وضعیت ست‌بندی"""
        order = self.get_object()
        
        if not order.set_design:
            return Response(
                {'error': 'این سفارش ست‌بندی ندارد'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        new_status = request.data.get('status')
        notes = request.data.get('notes', '')
        
        if not new_status:
            return Response(
                {'error': 'وضعیت جدید الزامی است'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update set design status
        order.set_design.status = new_status
        if notes:
            order.set_design.notes = notes
        order.set_design.save()
        
        # Update order status based on set design status
        if new_status == 'approved':
            order.status = 'ready_to_print'
            order.customer_approval_status = 'approved'
        elif new_status == 'needs_revision':
            order.customer_approval_status = 'needs_revision'
        
        order.save()
        
        return Response({
            'message': 'وضعیت ست‌بندی بروزرسانی شد',
            'set_design_status': order.set_design.status,
            'order_status': order.status
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def stats(self, request):
        """آمار سفارش‌ها"""
        user = request.user
        
        # فیلتر بر اساس نقش کاربر
        if user.has_role(SystemRoles.ADMIN):
            queryset = Order.objects.all()
        elif user.has_role(SystemRoles.BUSINESS_OWNER):
            queryset = Order.objects.filter(business__users=user)
        elif user.has_role(SystemRoles.SET_DESIGNER):
            queryset = Order.objects.filter(assigned_designer=user)
        else:
            queryset = Order.objects.filter(customer=user)
        
        from django.db.models import Sum, Count
        stats = {
            'total_orders': queryset.count(),
            'pending_orders': queryset.filter(status=OrderStatuses.SUBMITTED).count(),
            'in_progress_orders': queryset.filter(status__in=[OrderStatuses.SETDESIGN_IN_PROGRESS, OrderStatuses.IN_PRODUCTION]).count(),
            'completed_orders': queryset.filter(status__in=OrderStatuses.COMPLETED_STATUSES).count(),
            'cancelled_orders': queryset.filter(status__in=OrderStatuses.CANCELLED_STATUSES).count(),
            'revenue': queryset.filter(status__in=OrderStatuses.COMPLETED_STATUSES).aggregate(
                total=Sum('total_amount')
            )['total'] or 0,
            'orders_by_status': list(
                queryset.values('status').annotate(count=Count('id'))
            ),
            'recent_orders': OrderSerializer(
                queryset.order_by('-created_at')[:5], 
                many=True
            ).data
        }
        
        return Response(stats)
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def bulk_update_status(self, request):
        """به‌روزرسانی دسته‌ای وضعیت سفارشات"""
        order_ids = request.data.get('order_ids', [])
        new_status = request.data.get('status')
        
        if not order_ids or not new_status:
            return Response(
                {'error': 'order_ids و status الزامی هستند'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role(SystemRoles.ADMIN) or user.has_role(SystemRoles.BUSINESS_OWNER)):
            return Response(
                {'error': 'شما مجاز به تغییر وضعیت سفارشات نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # به‌روزرسانی
        updated_count = Order.objects.filter(
            id__in=order_ids
        ).update(status=new_status)
        
        return Response({
            'message': f'{updated_count} سفارش به‌روزرسانی شد',
            'updated_count': updated_count
        })
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def bulk_assign(self, request):
        """تخصیص دسته‌ای سفارشات"""
        order_ids = request.data.get('order_ids', [])
        designer_id = request.data.get('designer_id')
        
        if not order_ids or not designer_id:
            return Response(
                {'error': 'order_ids و designer_id الزامی هستند'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی دسترسی
        user = request.user
        if not (user.has_role(SystemRoles.ADMIN) or user.has_role(SystemRoles.BUSINESS_OWNER)):
            return Response(
                {'error': 'شما مجاز به تخصیص سفارشات نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # تخصیص
        updated_count = Order.objects.filter(
            id__in=order_ids
        ).update(
            assigned_designer_id=designer_id,
            status=OrderStatuses.DESIGNER_ASSIGNED
        )
        
        return Response({
            'message': f'{updated_count} سفارش تخصیص داده شد',
            'updated_count': updated_count
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def create_reorder(self, request, pk=None):
        """ایجاد بازسفارش از سفارش موجود"""
        order = self.get_object()
        
        # بررسی دسترسی
        if not (request.user == order.customer or request.user.has_role(SystemRoles.ADMIN) or request.user.has_role(SystemRoles.BUSINESS_OWNER)):
            return Response(
                {'error': 'شما مجاز به ایجاد بازسفارش نیستید'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # بررسی امکان بازسفارش
        if not order.set_design or order.set_design.status != SetDesignStatuses.APPROVED:
            return Response(
                {'error': 'فقط سفارشات تأیید شده قابل بازسفارش هستند'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        reason = request.data.get('reason', '')
        new_measurements = request.data.get('new_measurements')
        
        try:
            reorder = order.create_reorder(
                customer=request.user,
                reason=reason,
                new_measurements=new_measurements
            )
            
            return Response({
                'message': 'بازسفارش با موفقیت ایجاد شد',
                'reorder_id': reorder.id,
                'original_order_id': order.id
            }, status=status.HTTP_201_CREATED)
            
        except ValueError as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': f'خطا در ایجاد بازسفارش: {str(e)}'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class OrderSectionViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSectionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        order_id = self.kwargs.get('order_pk')
        return OrderSection.objects.filter(order_id=order_id)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return OrderSectionCreateSerializer
        return OrderSectionSerializer
    
    def perform_create(self, serializer):
        order_id = self.kwargs.get('order_pk')
        order = get_object_or_404(Order, id=order_id)
        serializer.save(order=order)


class OrderSectionSizeViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSectionSizeSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        section_id = self.kwargs.get('section_pk')
        return OrderSectionSize.objects.filter(section_id=section_id)
    
    def perform_create(self, serializer):
        section_id = self.kwargs.get('section_pk')
        section = get_object_or_404(OrderSection, id=section_id)
        serializer.save(section=section)


class PrintLocationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PrintLocation.objects.filter(is_active=True)
    serializer_class = PrintLocationSerializer
    permission_classes = [IsAuthenticated]