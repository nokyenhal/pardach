"""
Serializers برای کارگاه و اپراتور
"""
from rest_framework import serializers
from .models import WorkOrder, Task, Workshop, WorkshopStaff, Business, Customer


class WorkshopSerializer(serializers.ModelSerializer):
    """
    Serializer برای کارگاه
    """
    staff_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Workshop
        fields = [
            'id', 'name', 'code', 'description', 'is_active',
            'staff_count', 'created_at'
        ]
    
    def get_staff_count(self, obj):
        return obj.staff.filter(is_active=True).count()


class TaskSerializer(serializers.ModelSerializer):
    """
    Serializer برای تسک
    """
    work_order_title = serializers.CharField(source='work_order.title', read_only=True)
    section_title = serializers.CharField(source='section.location.name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.user.username', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    stage_display = serializers.CharField(source='get_stage_display', read_only=True)
    
    class Meta:
        model = Task
        fields = [
            'id', 'work_order', 'work_order_title', 'section', 'section_title',
            'name', 'description', 'stage', 'stage_display', 'status', 'status_display',
            'completed', 'assigned_to', 'assigned_to_name', 'order_index',
            'started_at', 'finished_at', 'completed_at', 'notes', 'meta',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class WorkOrderSerializer(serializers.ModelSerializer):
    """
    Serializer برای سفارش کار
    """
    workshop_name = serializers.CharField(source='workshop.name', read_only=True)
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    order_title = serializers.CharField(source='order.title', read_only=True)
    order_customer = serializers.CharField(source='order.customer.username', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    order_type_display = serializers.CharField(source='get_order_type_display', read_only=True)
    tasks = TaskSerializer(many=True, read_only=True)
    tasks_count = serializers.SerializerMethodField()
    completed_tasks_count = serializers.SerializerMethodField()
    
    class Meta:
        model = WorkOrder
        fields = [
            'id', 'workshop', 'workshop_name', 'set_design', 'order', 'order_title',
            'order_type', 'order_type_display', 'customer', 'customer_name', 'order_customer',
            'business_customer', 'title', 'status', 'status_display', 'priority',
            'due_date', 'notes', 'assigned_at', 'printed_at', 'delivered_at',
            'created_by', 'created_at', 'updated_at', 'tasks', 'tasks_count',
            'completed_tasks_count'
        ]
        read_only_fields = [
            'id', 'assigned_at', 'printed_at', 'delivered_at', 'created_at', 'updated_at'
        ]
    
    def get_tasks_count(self, obj):
        return obj.tasks.count()
    
    def get_completed_tasks_count(self, obj):
        return obj.tasks.filter(completed=True).count()


class WorkshopStaffSerializer(serializers.ModelSerializer):
    """
    Serializer برای اعضای کارگاه
    """
    user_name = serializers.CharField(source='user.username', read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    
    class Meta:
        model = WorkshopStaff
        fields = [
            'id', 'workshop', 'user', 'user_name', 'user_email', 'role', 'role_display',
            'is_active', 'joined_at'
        ]
        read_only_fields = ['id', 'joined_at']


class BusinessSerializer(serializers.ModelSerializer):
    """
    Serializer برای کسب‌وکار
    """
    employees_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Business
        fields = [
            'id', 'name', 'code', 'description', 'address', 'phone', 'email',
            'is_active', 'employees_count', 'created_at', 'updated_at'
        ]
    
    def get_employees_count(self, obj):
        return obj.employees.filter(is_active=True).count()


class WorkOrderCreateSerializer(serializers.ModelSerializer):
    """
    Serializer برای ایجاد سفارش کار جدید
    """
    class Meta:
        model = WorkOrder
        fields = [
            'workshop', 'order', 'set_design', 'order_type', 'customer',
            'business_customer', 'title', 'priority', 'due_date', 'notes'
        ]
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class TaskCreateSerializer(serializers.ModelSerializer):
    """
    Serializer برای ایجاد تسک جدید
    """
    class Meta:
        model = Task
        fields = [
            'work_order', 'section', 'name', 'description', 'stage',
            'assigned_to', 'order_index', 'notes', 'meta'
        ]
    
    def create(self, validated_data):
        return super().create(validated_data)


class WorkOrderStatusUpdateSerializer(serializers.Serializer):
    """
    Serializer برای به‌روزرسانی وضعیت سفارش کار
    """
    status = serializers.ChoiceField(choices=WorkOrder.STATUS)
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate_status(self, value):
        # بررسی انتقال مجاز وضعیت
        instance = self.context.get('instance')
        if instance:
            current_status = instance.status
            valid_transitions = {
                'pending': ['in_progress', 'cancelled'],
                'in_progress': ['printed', 'cancelled'],
                'printed': ['delivered'],
                'delivered': [],
                'cancelled': []
            }
            
            if value not in valid_transitions.get(current_status, []):
                raise serializers.ValidationError(
                    f'انتقال از {current_status} به {value} مجاز نیست'
                )
        
        return value


class TaskStatusUpdateSerializer(serializers.Serializer):
    """
    Serializer برای به‌روزرسانی وضعیت تسک
    """
    status = serializers.ChoiceField(choices=Task.STATUS)
    completed = serializers.BooleanField(required=False)
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate(self, data):
        # اگر تسک تکمیل شده، وضعیت باید done باشد
        if data.get('completed') and data.get('status') != 'done':
            data['status'] = 'done'
        
        return data


class CustomerSerializer(serializers.ModelSerializer):
    """
    Serializer برای مشتریان کارگاه
    """
    business_name = serializers.CharField(source='business.name', read_only=True)
    
    class Meta:
        model = Customer
        fields = [
            'id', 'business', 'business_name', 'name', 'phone', 'email',
            'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']