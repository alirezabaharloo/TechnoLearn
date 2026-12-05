"""API views for the courses app."""
from django.db.models import Count, F, Sum, Value, ExpressionWrapper, IntegerField
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import exception_handler

from .filters import annotate_final_price, CourseFilter
from .models import Category, Course, Instructor
from .serializers import (
    CategorySerializer,
    CourseCardSerializer,
    CourseDetailSerializer,
)


def custom_exception_handler(exc, context):
    """Wrap DRF's handler to return a clean, consistent JSON error body."""
    response = exception_handler(exc, context)
    if response is not None and isinstance(response.data, dict):
        if "detail" in response.data and len(response.data) == 1:
            response.data = {"detail": response.data["detail"]}
    return response


ORDERING_MAP = {
    "newest": ["-created_at"],
    "popular": ["-students_count", "-created_at"],
    "rating": ["-rating", "-created_at"],
    "price_asc": ["final_price_annotation", "-created_at"],
    "price_desc": ["-final_price_annotation", "-created_at"],
}


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """List of course categories (non-paginated)."""

    serializer_class = CategorySerializer
    pagination_class = None
    queryset = Category.objects.annotate(
        published_courses_count=Count(
            "courses", filter=F("courses__is_published"), distinct=True
        )
    )
    lookup_field = "slug"
    http_method_names = ["get"]


class CourseViewSet(viewsets.ReadOnlyModelViewSet):
    """Catalog and detail endpoints for published courses."""

    serializer_class = CourseCardSerializer
    filter_backends = []  # ordering/filtering handled explicitly below
    filterset_class = CourseFilter
    lookup_field = "slug"
    http_method_names = ["get"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return CourseDetailSerializer
        return CourseCardSerializer

    def get_queryset(self):
        qs = Course.objects.filter(is_published=True).select_related(
            "category", "instructor"
        )
        qs = annotate_final_price(qs)

        # Simple case-insensitive search across a few fields.
        search = self.request.query_params.get("search")
        if search:
            from django.db.models import Q

            tokens = [t for t in search.strip().split() if t]
            if tokens:
                q = Q()
                for token in tokens:
                    q |= (
                        Q(title__icontains=token)
                        | Q(short_description__icontains=token)
                        | Q(instructor__name__icontains=token)
                        | Q(category__name__icontains=token)
                    )
                qs = qs.filter(q)

        ordering = self.request.query_params.get("ordering", "newest")
        qs = qs.order_by(*ORDERING_MAP.get(ordering, ["-created_at"]))
        return qs

    def filter_queryset(self, queryset):
        # Apply the django-filter FilterSet (category/level/free/price).
        filterset = self.filterset_class(
            self.request.query_params, queryset=queryset, request=self.request
        )
        if not filterset.is_valid():
            # Gracefully ignore invalid filter values.
            return queryset
        return filterset.qs

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def home_view(request):
    """Aggregated payload for the home page."""
    published = Course.objects.filter(is_published=True).select_related(
        "category", "instructor"
    )
    published = annotate_final_price(published)

    categories = Category.objects.annotate(
        published_courses_count=Count(
            "courses", filter=F("courses__is_published"), distinct=True
        )
    )

    featured = list(
        published.filter(is_featured=True).order_by("-created_at")[:8]
    )
    popular = list(
        published.filter(is_popular=True).order_by("-students_count")[:8]
    )
    latest = list(published.order_by("-created_at")[:8])

    stats = {
        "courses_count": published.count(),
        "students_count": published.aggregate(total=Sum("students_count"))["total"] or 0,
        "instructors_count": Instructor.objects.count(),
    }

    payload = {
        "categories": CategorySerializer(
            categories, many=True, context={"request": request}
        ).data,
        "featured_courses": CourseCardSerializer(
            featured, many=True, context={"request": request}
        ).data,
        "popular_courses": CourseCardSerializer(
            popular, many=True, context={"request": request}
        ).data,
        "latest_courses": CourseCardSerializer(
            latest, many=True, context={"request": request}
        ).data,
        "stats": stats,
    }
    return Response(payload)
