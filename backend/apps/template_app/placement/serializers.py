from rest_framework import serializers
from .models import UserTemplate, UserPiece, UserSection, UserDesignInput


class UserDesignInputSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserDesignInput
        fields = '__all__'


class UserSectionSerializer(serializers.ModelSerializer):
    design_inputs = UserDesignInputSerializer(many=True, read_only=True)
    
    class Meta:
        model = UserSection
        fields = '__all__'


class UserPieceSerializer(serializers.ModelSerializer):
    sections = UserSectionSerializer(many=True, read_only=True)
    
    class Meta:
        model = UserPiece
        fields = '__all__'


class UserTemplateSerializer(serializers.ModelSerializer):
    pieces = UserPieceSerializer(many=True, read_only=True)
    
    class Meta:
        model = UserTemplate
        fields = '__all__'
