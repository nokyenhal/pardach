from django_filters import rest_framework as filters
from .models import Design

class DesignFilter(filters.FilterSet):
    q = filters.CharFilter(method='filter_q')
    family = filters.NumberFilter(field_name='design_families__family_id')
    category = filters.NumberFilter(field_name='categories__id')
    tag = filters.BaseInFilter(field_name='tags__id', lookup_expr='in')
    type = filters.CharFilter(field_name='design_type', lookup_expr='iexact')
    kind = filters.CharFilter(field_name='design_kind', lookup_expr='iexact')

    class Meta:
        model = Design
        fields = ['family', 'category', 'tag', 'type', 'kind']

    def filter_q(self, queryset, name, value):
        return queryset.filter(
            title__icontains=value
        ) | queryset.filter(description__icontains=value)
