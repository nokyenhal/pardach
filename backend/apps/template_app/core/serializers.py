from rest_framework import serializers
from .models import Template, TemplateSize


class TemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Template
        fields = ['id', 'slug', 'title', 'description', 'preview', 'is_published', 'base_price', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class TemplateSizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TemplateSize
        fields = ['id', 'code', 'display_name', 'attrs', 'order', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']

    def validate_attrs(self, value):
        """اعتبارسنجی فرمت JSON ویژگی‌ها"""
        if not isinstance(value, dict):
            raise serializers.ValidationError("ویژگی‌ها باید به صورت JSON object باشند")
        return value