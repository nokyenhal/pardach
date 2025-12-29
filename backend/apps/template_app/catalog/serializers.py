from rest_framework import serializers
from .models import PrintProfile, SectionRule, MeasurementSchema


class PrintProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrintProfile
        fields = '__all__'


class SectionRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = SectionRule
        fields = '__all__'


class MeasurementSchemaSerializer(serializers.ModelSerializer):
    class Meta:
        model = MeasurementSchema
        fields = '__all__'
