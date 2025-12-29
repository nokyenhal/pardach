from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Order, OrderSection, OrderSectionSize, PrintLocation
from apps.designs.models import Design
from apps.workshop.models import Business

User = get_user_model()


class PrintLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrintLocation
        fields = ['id', 'name', 'description', 'is_active', 'created_at']


class OrderSectionSizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderSectionSize
        fields = ['id', 'size', 'quantity', 'price', 'created_at']


class OrderSectionSerializer(serializers.ModelSerializer):
    sizes = OrderSectionSizeSerializer(many=True, read_only=True)
    design_title = serializers.CharField(source='design.title', read_only=True)
    location_name = serializers.CharField(source='location.name', read_only=True)
    customer_reference_image_url = serializers.SerializerMethodField()
    final_design_file_url = serializers.SerializerMethodField()
    
    class Meta:
        model = OrderSection
        fields = [
            'id', 'design', 'design_title', 'location', 'location_name', 
            'color', 'notes', 'sizes', 'customer_reference_image', 
            'final_design_file', 'customer_reference_image_url', 
            'final_design_file_url', 'created_at', 'updated_at'
        ]
    
    def get_customer_reference_image_url(self, obj):
        if obj.customer_reference_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(f'/api/orders/files/preview/{obj.customer_reference_image.name}')
        return None
    
    def get_final_design_file_url(self, obj):
        if obj.final_design_file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(f'/api/orders/files/preview/{obj.final_design_file.name}')
        return None


class OrderSerializer(serializers.ModelSerializer):
    sections = OrderSectionSerializer(many=True, read_only=True)
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    customer_first_name = serializers.CharField(source='customer.first_name', read_only=True)
    customer_last_name = serializers.CharField(source='customer.last_name', read_only=True)
    template_title = serializers.CharField(source='template.title', read_only=True)
    assigned_designer_name = serializers.CharField(source='assigned_designer.username', read_only=True)
    business_name = serializers.CharField(source='business.name', read_only=True)
    payment_status = serializers.CharField(read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'customer', 'customer_name', 'customer_first_name', 'customer_last_name',
            'template', 'template_title', 'status', 'order_type', 'total_amount', 'notes',
            'assigned_designer', 'assigned_designer_name', 'business', 'business_name',
            'due_date', 'customer_approval_status', 'payment_status', 'final_file', 
            'set_design', 'user_template', 'sections',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'total_amount', 'payment_status']


class OrderCreateSerializer(serializers.ModelSerializer):
    sections_data = serializers.ListField(
        child=serializers.DictField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Order
        fields = [
            'customer', 'template', 'order_type', 'notes', 'due_date', 'sections_data'
        ]
    
    def create(self, validated_data):
        sections_data = validated_data.pop('sections_data', [])
        order = Order.objects.create(**validated_data)
        
        # Create sections
        for section_data in sections_data:
            sizes_data = section_data.pop('sizes', [])
            section = OrderSection.objects.create(order=order, **section_data)
            
            # Create sizes for each section
            for size_data in sizes_data:
                OrderSectionSize.objects.create(section=section, **size_data)
        
        # Calculate total amount
        order.calculate_total_amount()
        order.save()
        
        return order


class OrderSectionCreateSerializer(serializers.ModelSerializer):
    sizes_data = serializers.ListField(
        child=serializers.DictField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = OrderSection
        fields = [
            'order', 'design', 'location', 'color', 'notes', 'sizes_data'
        ]
    
    def create(self, validated_data):
        sizes_data = validated_data.pop('sizes_data', [])
        section = OrderSection.objects.create(**validated_data)
        
        # Create sizes for the section
        for size_data in sizes_data:
            OrderSectionSize.objects.create(section=section, **size_data)
        
        # Update order total amount
        section.order.calculate_total_amount()
        section.order.save()
        
        return section


class OrderSectionSizeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderSectionSize
        fields = ['section', 'size', 'quantity', 'price']
    
    def create(self, validated_data):
        size = OrderSectionSize.objects.create(**validated_data)
        
        # Update order total amount
        size.section.order.calculate_total_amount()
        size.section.order.save()
        
        return size


class OrderAssignDesignerSerializer(serializers.Serializer):
    designer_id = serializers.IntegerField()
    
    def validate_designer_id(self, value):
        try:
            designer = User.objects.get(id=value)
            if not designer.has_role('designer'):
                raise serializers.ValidationError("کاربر انتخاب شده طراح نیست.")
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError("طراح یافت نشد.")


class OrderCustomerApprovalSerializer(serializers.Serializer):
    approval_status = serializers.ChoiceField(choices=Order.CUSTOMER_APPROVAL_STATUS_CHOICES)
    feedback = serializers.CharField(required=False, allow_blank=True)


class OrderUploadFinalFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['final_file']
    
    def update(self, instance, validated_data):
        if instance.assigned_designer != self.context['request'].user:
            raise serializers.ValidationError("فقط طراح اختصاص‌یافته می‌تواند فایل نهایی را آپلود کند.")
        
        instance.final_file = validated_data.get('final_file')
        instance.status = 'ready_to_print'
        instance.customer_approval_status = 'pending'
        instance.save()
        
        return instance