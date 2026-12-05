"""FilterSet for the course catalog."""
import django_filters
from django.db.models import F, Value, ExpressionWrapper, IntegerField

from .models import Course


def annotate_final_price(queryset):
    """Annotate each row with its integer final price for filtering/ordering."""
    if getattr(queryset, "_final_price_annotated", False):
        return queryset
    expr = ExpressionWrapper(
        (F("price") * (Value(100) - F("discount_percent"))) / Value(100),
        output_field=IntegerField(),
    )
    qs = queryset.annotate(final_price_annotation=expr)
    qs._final_price_annotated = True  # type: ignore[attr-defined]
    return qs


class CourseFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug")
    level = django_filters.ChoiceFilter(choices=Course.LEVEL_CHOICES)
    is_free = django_filters.BooleanFilter(method="filter_is_free")
    min_price = django_filters.NumberFilter(method="filter_min_price")
    max_price = django_filters.NumberFilter(method="filter_max_price")

    class Meta:
        model = Course
        fields = ["category", "level", "is_free", "min_price", "max_price"]

    def filter_is_free(self, queryset, name, value):
        queryset = annotate_final_price(queryset)
        if value:
            return queryset.filter(final_price_annotation=0)
        return queryset.filter(final_price_annotation__gt=0)

    def filter_min_price(self, queryset, name, value):
        queryset = annotate_final_price(queryset)
        return queryset.filter(final_price_annotation__gte=value)

    def filter_max_price(self, queryset, name, value):
        queryset = annotate_final_price(queryset)
        return queryset.filter(final_price_annotation__lte=value)
