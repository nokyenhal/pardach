from rest_framework import serializers
from .models import SetDesign, SetDesignRevision, SetDesignFileBundle, SetAssignment


class SetDesignSerializer(serializers.ModelSerializer):
    output_file_url = serializers.SerializerMethodField()
    preview_file_url = serializers.SerializerMethodField()
    preview_image_url = serializers.SerializerMethodField()
    user_template_title = serializers.CharField(source='user_template.title', read_only=True)
    
    class Meta:
        model = SetDesign
        fields = [
            'id', 'user_template', 'user_template_title', 'status', 
            'output_file', 'output_file_url', 'preview_file', 'preview_file_url',
            'preview_image', 'preview_image_url', 'notes', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_output_file_url(self, obj):
        if obj.output_file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.output_file.url)
        return None
    
    def get_preview_file_url(self, obj):
        if obj.preview_file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.preview_file.url)
        return None
    
    def get_preview_image_url(self, obj):
        if obj.preview_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.preview_image.url)
        return None


class SetDesignRevisionSerializer(serializers.ModelSerializer):
    class Meta:
        model = SetDesignRevision
        fields = '__all__'


class SetDesignFileBundleSerializer(serializers.ModelSerializer):
    class Meta:
        model = SetDesignFileBundle
        fields = '__all__'


class SetAssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = SetAssignment
        fields = '__all__'
