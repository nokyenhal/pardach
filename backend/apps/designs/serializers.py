from rest_framework import serializers
from .models import Tag, DesignCategory, Family, Design, DesignFamily


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug', 'designs_count']


class DesignCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = DesignCategory
        fields = ['id', 'name', 'description', 'created_at', 'updated_at']


class FamilySerializer(serializers.ModelSerializer):
    class Meta:
        model = Family
        fields = ['id', 'name', 'slug', 'description', 'tags', 'categories', 'is_active', 'created_at', 'updated_at', 'designs_count']


class DesignSerializer(serializers.ModelSerializer):
    categories = DesignCategorySerializer(many=True, read_only=True)
    category_ids = serializers.PrimaryKeyRelatedField(
        queryset=DesignCategory.objects.all(),
        many=True,
        write_only=True,
        source='categories',
        required=False
    )
    tags = TagSerializer(many=True, read_only=True)
    tag_ids = serializers.PrimaryKeyRelatedField(
        queryset=Tag.objects.all(),
        many=True,
        write_only=True,
        source='tags',
        required=False
    )
    families = serializers.SerializerMethodField()
    family_ids = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)

    # Catalog-specific fields
    thumbnail_url = serializers.SerializerMethodField()
    laser_url = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    name = serializers.CharField(source='title', read_only=True)
    design_kind = serializers.CharField(read_only=True)

    class Meta:
        model = Design
        fields = [
            'id', 'title', 'name', 'description', 'designer', 'created_by', 'design_type',
            'design_kind', 'vector_file', 'svg_file', 'image_file', 'raster_file', 'product_image', 'laser_file',
            'width', 'height', 'categories', 'category_ids', 'tags', 'tag_ids',
            'families', 'family_ids', 'similar_designs', 'status', 'is_public', 'price',
            'views_count', 'downloads_count', 'thumbnail', 'thumbnail_url', 'image_url', 'laser_url',
            'parent_design', 'version', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'designer', 'created_by', 'views_count', 'downloads_count', 
            'thumbnail', 'version', 'created_at', 'updated_at'
        ]

    def get_families(self, obj):
        return [df.family_id for df in obj.design_families.all()]

    def create(self, validated_data):
        family_ids = validated_data.pop('family_ids', [])
        design = Design.objects.create(**validated_data)
        if family_ids:
            DesignFamily.objects.bulk_create([
                DesignFamily(design=design, family_id=f) for f in set(family_ids)
            ])
        return design

    def update(self, instance, validated_data):
        family_ids = validated_data.pop('family_ids', None)
        for k, v in validated_data.items():
            setattr(instance, k, v)
        instance.save()
        if family_ids is not None:
            instance.design_families.all().delete()
            DesignFamily.objects.bulk_create([
                DesignFamily(design=instance, family_id=f) for f in set(family_ids)
            ])
        return instance

    def get_thumbnail_url(self, obj):
        """Get absolute URL for thumbnail image"""
        f = getattr(obj, 'thumbnail', None)
        if f and hasattr(f, 'url'):
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(f.url)
            return f.url
        return None

    def get_laser_url(self, obj):
        """Get absolute URL for laser file"""
        f = getattr(obj, 'laser_file', None)
        if f and hasattr(f, 'url'):
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(f.url)
            return f.url
        return None

    def get_image_url(self, obj):
        """Get absolute URL for main image file"""
        # Try different image fields in order of preference
        for field_name in ['product_image', 'image_file', 'raster_file']:
            f = getattr(obj, field_name, None)
            if f and hasattr(f, 'url'):
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(f.url)
                return f.url
        return None


# ---- Batch Upload ----
class DesignBatchUploadResponseSerializer(serializers.Serializer):
    created_ids = serializers.ListField(child=serializers.IntegerField())
    skipped = serializers.ListField(child=serializers.CharField(), required=False)
    family = serializers.IntegerField(required=False, allow_null=True)
    categories = serializers.ListField(child=serializers.IntegerField(), required=False)
    tags = serializers.ListField(child=serializers.IntegerField(), required=False)
