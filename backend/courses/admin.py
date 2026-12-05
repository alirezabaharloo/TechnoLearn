"""Django admin registration for the courses app."""
from django.contrib import admin

from .models import Category, Course, Instructor


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "order", "icon")
    list_editable = ("order", "icon")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Instructor)
class InstructorAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "title")
    search_fields = ("name", "slug", "title")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "category",
        "instructor",
        "price",
        "final_price_display",
        "rating",
        "students_count",
        "is_published",
        "is_featured",
        "is_popular",
    )
    list_filter = ("category", "level", "is_published", "is_featured", "is_popular")
    search_fields = ("title", "short_description", "instructor__name")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("final_price_display", "created_at", "updated_at")
    raw_id_fields = ("instructor",)

    @admin.display(description="قیمت نهایی")
    def final_price_display(self, obj):
        return obj.final_price
