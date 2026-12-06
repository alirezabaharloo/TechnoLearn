"""DRF serializers for the courses app."""
from rest_framework import serializers

from .models import Category, Course, Instructor


def _absolute_uri(request, value):
    if not value:
        return None
    if request is None:
        return value
    return request.build_absolute_uri(value)


class CategoryMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug"]


class CategoryFullSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug", "description"]


class CategorySerializer(serializers.ModelSerializer):
    """Category list payload with a published-courses count."""

    courses_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "icon", "courses_count"]

    def get_courses_count(self, obj) -> int:
        # Published courses only.
        if hasattr(obj, "published_courses_count"):
            return obj.published_courses_count
        return obj.courses.filter(is_published=True).count()


class InstructorMiniSerializer(serializers.ModelSerializer):
    avatar = serializers.SerializerMethodField()

    class Meta:
        model = Instructor
        fields = ["name", "slug", "avatar"]

    def get_avatar(self, obj):
        return _absolute_uri(self.context.get("request"), obj.avatar.url if obj.avatar else None)


class InstructorFullSerializer(serializers.ModelSerializer):
    avatar = serializers.SerializerMethodField()

    class Meta:
        model = Instructor
        fields = ["name", "slug", "avatar", "title", "bio"]

    def get_avatar(self, obj):
        return _absolute_uri(self.context.get("request"), obj.avatar.url if obj.avatar else None)


class CourseCardSerializer(serializers.ModelSerializer):
    """Compact payload used in grids and the home endpoint."""

    category = CategoryMiniSerializer(read_only=True)
    instructor = InstructorMiniSerializer(read_only=True)
    cover_image = serializers.SerializerMethodField()
    price = serializers.IntegerField(source="price", read_only=True)
    final_price = serializers.IntegerField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)
    is_free = serializers.BooleanField(read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "slug",
            "short_description",
            "cover_image",
            "category",
            "instructor",
            "price",
            "final_price",
            "discount_percent",
            "is_free",
            "rating",
            "rating_count",
            "students_count",
            "duration_minutes",
            "lessons_count",
            "level",
            "created_at",
        ]

    def get_cover_image(self, obj):
        return _absolute_uri(self.context.get("request"), obj.cover_image.url if obj.cover_image else None)


class CourseDetailSerializer(serializers.ModelSerializer):
    """Full payload for the course detail endpoint."""

    category = CategoryFullSerializer(read_only=True)
    instructor = InstructorFullSerializer(read_only=True)
    cover_image = serializers.SerializerMethodField()
    price = serializers.IntegerField(read_only=True)
    final_price = serializers.IntegerField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)
    is_free = serializers.BooleanField(read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "slug",
            "short_description",
            "description",
            "cover_image",
            "category",
            "instructor",
            "price",
            "final_price",
            "discount_percent",
            "is_free",
            "level",
            "duration_minutes",
            "lessons_count",
            "rating",
            "rating_count",
            "students_count",
            "is_featured",
            "is_popular",
            "what_you_learn",
            "requirements",
            "created_at",
            "updated_at",
        ]

    def get_cover_image(self, obj):
        return _absolute_uri(self.context.get("request"), obj.cover_image.url if obj.cover_image else None)
