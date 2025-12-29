from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from .models import PrintProfile, SectionRule, MeasurementSchema
from .serializers import PrintProfileSerializer, SectionRuleSerializer, MeasurementSchemaSerializer


class PrintProfileViewSet(viewsets.ModelViewSet):
    queryset = PrintProfile.objects.all()
    serializer_class = PrintProfileSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]


class SectionRuleViewSet(viewsets.ModelViewSet):
    queryset = SectionRule.objects.all()
    serializer_class = SectionRuleSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]


class MeasurementSchemaViewSet(viewsets.ModelViewSet):
    queryset = MeasurementSchema.objects.all()
    serializer_class = MeasurementSchemaSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
