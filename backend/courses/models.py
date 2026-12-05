"""Database models for the TechnoLearn courses app."""
from decimal import Decimal

from django.core.validators import (
    MaxValueValidator,
    MinValueValidator,
)
from django.db import models


class Category(models.Model):
    """A course category (e.g. هوش مصنوعی)."""

    name = models.CharField(max_length=100, unique=True, verbose_name="نام دسته‌بندی")
    slug = models.SlugField(max_length=120, unique=True, verbose_name="اسلاگ")
    description = models.TextField(blank=True, verbose_name="توضیحات")
    icon = models.CharField(
        max_length=50,
        blank=True,
        help_text="کلید آیکون یا اموجی اختیاری",
        verbose_name="آیکون",
    )
    order = models.PositiveSmallIntegerField(default=0, verbose_name="ترتیب")

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "دسته‌بندی"
        verbose_name_plural = "دسته‌بندی‌ها"

    def __str__(self) -> str:
        return self.name


class Instructor(models.Model):
    """A course instructor."""

    name = models.CharField(max_length=120, verbose_name="نام")
    slug = models.SlugField(max_length=140, unique=True, verbose_name="اسلاگ")
    avatar = models.ImageField(
        upload_to="instructors/", blank=True, null=True, verbose_name="تصویر پروفایل"
    )
    title = models.CharField(max_length=160, blank=True, verbose_name="عنوان شغلی")
    bio = models.TextField(blank=True, verbose_name="بیوگرافی")

    class Meta:
        ordering = ["name"]
        verbose_name = "مدرس"
        verbose_name_plural = "مدرسان"

    def __str__(self) -> str:
        return self.name


class Course(models.Model):
    """A technology / AI course."""

    LEVEL_CHOICES = [
        ("beginner", "مقدماتی"),
        ("intermediate", "متوسط"),
        ("advanced", "پیشرفته"),
    ]

    title = models.CharField(max_length=200, verbose_name="عنوان دوره")
    slug = models.SlugField(
        max_length=240, unique=True, allow_unicode=True, verbose_name="اسلاگ"
    )
    category = models.ForeignKey(
        Category,
        related_name="courses",
        on_delete=models.PROTECT,
        verbose_name="دسته‌بندی",
    )
    instructor = models.ForeignKey(
        Instructor,
        related_name="courses",
        on_delete=models.PROTECT,
        verbose_name="مدرس",
    )
    short_description = models.CharField(max_length=300, verbose_name="توضیح کوتاه")
    description = models.TextField(verbose_name="توضیحات")
    cover_image = models.ImageField(
        upload_to="courses/covers/", blank=True, null=True, verbose_name="تصویر کاور"
    )
    price = models.PositiveIntegerField(default=0, verbose_name="قیمت (تومان)")
    discount_percent = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name="درصد تخفیف",
    )
    level = models.CharField(
        max_length=20, choices=LEVEL_CHOICES, default="beginner", verbose_name="سطح"
    )
    duration_minutes = models.PositiveIntegerField(default=0, verbose_name="مدت (دقیقه)")
    lessons_count = models.PositiveIntegerField(default=0, verbose_name="تعداد جلسات")
    rating = models.DecimalField(
        max_digits=2,
        decimal_places=1,
        default=Decimal("0.0"),
        validators=[MinValueValidator(Decimal("0.0")), MaxValueValidator(Decimal("5.0"))],
        verbose_name="امتیاز",
    )
    rating_count = models.PositiveIntegerField(default=0, verbose_name="تعداد نظرات")
    students_count = models.PositiveIntegerField(default=0, verbose_name="تعداد دانشجویان")
    is_featured = models.BooleanField(default=False, verbose_name="ویژه")
    is_popular = models.BooleanField(default=False, verbose_name="محبوب")
    is_published = models.BooleanField(default=True, verbose_name="منتشر شده")
    what_you_learn = models.JSONField(default=list, blank=True, verbose_name="چه چیزی یاد می‌گیرید")
    requirements = models.TextField(blank=True, verbose_name="پیش‌نیازها")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="تاریخ بروزرسانی")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "دوره"
        verbose_name_plural = "دوره‌ها"

    def __str__(self) -> str:
        return self.title

    @property
    def final_price(self) -> int:
        """Final price in Toman after discount (integer, never a float)."""
        return round(self.price * (100 - self.discount_percent) / 100)

    @property
    def is_free(self) -> bool:
        return self.final_price == 0
