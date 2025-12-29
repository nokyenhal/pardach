# apps/template_app/sizes/serializers.py
from rest_framework import serializers
from .models import SizeTemplate, SizeMeasurement, SizeCategory, SizePreset, SizeValidationRule


class SizeCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SizeCategory
        fields = ['id', 'name', 'description', 'color', 'is_active', 'created_at']


class SizeValidationRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = SizeValidationRule
        fields = ['id', 'name', 'field_name', 'min_value', 'max_value', 'required', 'error_message', 'is_active', 'created_at']


class SizeMeasurementSerializer(serializers.ModelSerializer):
    template_name = serializers.CharField(source='template.name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    # محاسبه تعداد فیلدهای پر شده
    filled_fields_count = serializers.SerializerMethodField()
    total_fields_count = serializers.SerializerMethodField()
    
    class Meta:
        model = SizeMeasurement
        fields = [
            'id', 'template', 'template_name', 'size_name', 'size_notes',
            'dress_length', 'dress_width', 'pendulum_length', 'pendulum_width',
            'sleeve_size', 'panel_size', 'collar_width', 'collar_length',
            'skirt_distance', 'pendulum_cuff_distance', 'fabric_side_distance', 'fabric_top_distance',
            'is_active', 'created_by', 'created_by_username', 'created_at', 'updated_at',
            'filled_fields_count', 'total_fields_count'
        ]
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def get_filled_fields_count(self, obj):
        """تعداد فیلدهای پر شده"""
        measurements = obj.get_filled_measurements()
        return len(measurements)

    def get_total_fields_count(self, obj):
        """تعداد کل فیلدهای اندازه‌گیری"""
        measurements = obj.get_all_measurements()
        return len(measurements)

    def validate(self, data):
        """اعتبارسنجی کلی اندازه‌گیری"""
        # بررسی اینکه حداقل یک اندازه‌گیری وارد شده باشد
        measurement_fields = [
            'dress_length', 'dress_width', 'pendulum_length', 'pendulum_width',
            'sleeve_size', 'panel_size', 'collar_width', 'collar_length',
            'skirt_distance', 'pendulum_cuff_distance', 'fabric_side_distance', 'fabric_top_distance'
        ]
        
        has_measurement = any(data.get(field) is not None for field in measurement_fields)
        if not has_measurement:
            raise serializers.ValidationError("حداقل یک اندازه‌گیری باید وارد شود.")
        
        return data


class SizeTemplateSerializer(serializers.ModelSerializer):
    measurements = SizeMeasurementSerializer(many=True, read_only=True)
    measurements_count = serializers.SerializerMethodField()
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = SizeTemplate
        fields = [
            'id', 'name', 'description', 'category', 'is_active',
            'created_by', 'created_by_username', 'created_at', 'updated_at',
            'measurements', 'measurements_count'
        ]
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def get_measurements_count(self, obj):
        """تعداد اندازه‌گیری‌های این قالب"""
        return obj.measurements.filter(is_active=True).count()


class SizePresetSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_color = serializers.CharField(source='category.color', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = SizePreset
        fields = [
            'id', 'name', 'category', 'category_name', 'category_color',
            'description', 'default_measurements', 'is_active',
            'created_by', 'created_by_username', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def validate_default_measurements(self, value):
        """اعتبارسنجی اندازه‌گیری‌های پیش‌فرض"""
        if not isinstance(value, dict):
            raise serializers.ValidationError("اندازه‌گیری‌های پیش‌فرض باید به صورت dictionary باشند.")
        
        # بررسی فیلدهای مجاز
        allowed_fields = [
            'dress_length', 'dress_width', 'pendulum_length', 'pendulum_width',
            'sleeve_size', 'panel_size', 'collar_width', 'collar_length',
            'skirt_distance', 'pendulum_cuff_distance', 'fabric_side_distance', 'fabric_top_distance'
        ]
        
        for field in value.keys():
            if field not in allowed_fields:
                raise serializers.ValidationError(f"فیلد '{field}' مجاز نیست.")
        
        return value


class SizeMeasurementCreateSerializer(serializers.ModelSerializer):
    """سریالایزر برای ایجاد اندازه‌گیری جدید"""
    class Meta:
        model = SizeMeasurement
        fields = [
            'template', 'size_name', 'size_notes',
            'dress_length', 'dress_width', 'pendulum_length', 'pendulum_width',
            'sleeve_size', 'panel_size', 'collar_width', 'collar_length',
            'skirt_distance', 'pendulum_cuff_distance', 'fabric_side_distance', 'fabric_top_distance'
        ]

    def validate(self, data):
        """اعتبارسنجی برای ایجاد اندازه‌گیری"""
        # بررسی تکراری نبودن نام اندازه در همان قالب
        template = data.get('template')
        size_name = data.get('size_name')
        
        if template and size_name:
            existing = SizeMeasurement.objects.filter(
                template=template, 
                size_name=size_name
            ).exists()
            
            if existing:
                raise serializers.ValidationError(
                    f"اندازه '{size_name}' قبلاً برای این قالب تعریف شده است."
                )
        
        return data


class SizeTemplateWithMeasurementsSerializer(serializers.ModelSerializer):
    """سریالایزر کامل قالب با اندازه‌گیری‌ها"""
    measurements = SizeMeasurementSerializer(many=True, read_only=True)
    measurements_count = serializers.SerializerMethodField()
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = SizeTemplate
        fields = [
            'id', 'name', 'description', 'category', 'is_active',
            'created_by', 'created_by_username', 'created_at', 'updated_at',
            'measurements', 'measurements_count'
        ]

    def get_measurements_count(self, obj):
        return obj.measurements.filter(is_active=True).count()


class SizeBulkCreateSerializer(serializers.Serializer):
    """سریالایزر برای ایجاد دسته‌ای اندازه‌گیری‌ها"""
    template = serializers.PrimaryKeyRelatedField(queryset=SizeTemplate.objects.all())
    measurements = SizeMeasurementCreateSerializer(many=True)
    
    def validate(self, data):
        """اعتبارسنجی برای ایجاد دسته‌ای"""
        template = data.get('template')
        measurements = data.get('measurements', [])
        
        # بررسی تکراری نبودن نام‌های اندازه
        size_names = [m.get('size_name') for m in measurements]
        if len(size_names) != len(set(size_names)):
            raise serializers.ValidationError("نام‌های اندازه تکراری هستند.")
        
        # بررسی تکراری نبودن با اندازه‌های موجود
        existing_names = SizeMeasurement.objects.filter(
            template=template,
            size_name__in=size_names
        ).values_list('size_name', flat=True)
        
        if existing_names:
            raise serializers.ValidationError(
                f"اندازه‌های زیر قبلاً تعریف شده‌اند: {', '.join(existing_names)}"
            )
        
        return data
    
    def create(self, validated_data):
        """ایجاد دسته‌ای اندازه‌گیری‌ها"""
        template = validated_data['template']
        measurements_data = validated_data['measurements']
        
        created_measurements = []
        for measurement_data in measurements_data:
            measurement_data['template'] = template
            measurement = SizeMeasurement.objects.create(**measurement_data)
            created_measurements.append(measurement)
        
        return created_measurements
