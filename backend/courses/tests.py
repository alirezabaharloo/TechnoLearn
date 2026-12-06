"""Tests for the courses app models, API endpoints and the home view."""
from datetime import timedelta

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from courses.models import Category, Course, Instructor


class SeedMixin:
    def make_data(self):
        self.cat = Category.objects.create(name="هوش مصنوعی", slug="ai")
        self.inst = Instructor.objects.create(name="مدرس تست", slug="test-instructor")
        base = timezone.now()
        # c_free: published, free, most students
        self.c_free = Course.objects.create(
            title="دوره رایگان تست", slug="free-course", category=self.cat,
            instructor=self.inst, price=0, discount_percent=0, level="beginner",
            duration_minutes=100, lessons_count=10, rating=4.0, rating_count=50,
            students_count=200, is_featured=True, is_popular=True,
            short_description="رایگان", description="d",
        )
        # c_cheap: published, final 1000, students 100, rating 5.0 (newest)
        self.c_cheap = Course.objects.create(
            title="دوره ارزان تست", slug="cheap-course", category=self.cat,
            instructor=self.inst, price=1000, discount_percent=0, level="intermediate",
            duration_minutes=200, lessons_count=20, rating=5.0, rating_count=80,
            students_count=100, is_featured=True, is_popular=True,
            short_description="ارزان", description="d",
        )
        # c_exp: published, final 2000, students 50, rating 3.0 (oldest)
        self.c_exp = Course.objects.create(
            title="دوره گران تست", slug="expensive-course", category=self.cat,
            instructor=self.inst, price=2000, discount_percent=0, level="advanced",
            duration_minutes=300, lessons_count=30, rating=3.0, rating_count=20,
            students_count=50, is_featured=False, is_popular=False,
            short_description="گران", description="d",
        )
        # c_hidden: unpublished
        self.c_hidden = Course.objects.create(
            title="دوره غیرفعال تست", slug="hidden-course", category=self.cat,
            instructor=self.inst, price=500, discount_percent=0, level="beginner",
            duration_minutes=50, lessons_count=5, rating=0.0, rating_count=0,
            students_count=0, is_published=False,
            short_description="غیرفعال", description="d",
        )
        # Force deterministic created_at ordering: cheapest newest, expensive oldest.
        Course.objects.filter(pk=self.c_cheap.pk).update(created_at=base)
        Course.objects.filter(pk=self.c_free.pk).update(created_at=base - timedelta(days=1))
        Course.objects.filter(pk=self.c_exp.pk).update(created_at=base - timedelta(days=2))


class ModelTests(SeedMixin, TestCase):
    def setUp(self):
        self.make_data()

    def test_final_price_full(self):
        c = Course(price=1000, discount_percent=0)
        self.assertEqual(c.final_price, 1000)

    def test_final_price_partial(self):
        c = Course(price=2000, discount_percent=25)
        self.assertEqual(c.final_price, 1500)

    def test_final_price_zero_discount(self):
        c = Course(price=0, discount_percent=0)
        self.assertEqual(c.final_price, 0)
        self.assertTrue(c.is_free)

    def test_final_price_100_percent(self):
        c = Course(price=5000, discount_percent=100)
        self.assertEqual(c.final_price, 0)
        self.assertTrue(c.is_free)

    def test_discount_validator(self):
        from django.core.exceptions import ValidationError

        c = Course(title="x", slug="x", category=self.cat, instructor=self.inst,
                   discount_percent=150)
        with self.assertRaises(ValidationError):
            c.full_clean()

    def test_rating_validator(self):
        from django.core.exceptions import ValidationError

        c = Course(title="y", slug="y2", category=self.cat, instructor=self.inst,
                   rating=6.0)
        with self.assertRaises(ValidationError):
            c.full_clean()


class CourseListEndpointTests(SeedMixin, TestCase):
    def setUp(self):
        self.make_data()
        self.client = APIClient()

    def test_only_published(self):
        resp = self.client.get("/api/courses/")
        self.assertEqual(resp.status_code, 200)
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertIn("free-course", slugs)
        self.assertIn("cheap-course", slugs)
        self.assertIn("expensive-course", slugs)
        self.assertNotIn("hidden-course", slugs)

    def test_pagination_shape_and_size(self):
        resp = self.client.get("/api/courses/")
        data = resp.json()
        self.assertIn("count", data)
        self.assertIn("next", data)
        self.assertIn("previous", data)
        self.assertIn("results", data)
        self.assertLessEqual(len(data["results"]), 12)
        self.assertEqual(data["count"], 3)

    def test_exposes_pricing_fields(self):
        resp = self.client.get("/api/courses/")
        item = next(r for r in resp.json()["results"] if r["slug"] == "cheap-course")
        self.assertEqual(item["price"], 1000)
        self.assertEqual(item["final_price"], 1000)
        self.assertEqual(item["discount_percent"], 0)
        self.assertFalse(item["is_free"])
        free = next(r for r in resp.json()["results"] if r["slug"] == "free-course")
        self.assertTrue(free["is_free"])
        self.assertEqual(free["final_price"], 0)

    def test_search_matches_title(self):
        resp = self.client.get("/api/courses/?search=رایگان")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["free-course"])

    def test_search_matches_instructor(self):
        resp = self.client.get("/api/courses/?search=مدرس")
        self.assertEqual(len(resp.json()["results"]), 3)

    def test_search_matches_category(self):
        resp = self.client.get("/api/courses/?search=هوش")
        self.assertEqual(len(resp.json()["results"]), 3)

    def test_category_filter(self):
        resp = self.client.get("/api/courses/?category=ai")
        self.assertEqual(len(resp.json()["results"]), 3)

    def test_category_unknown_returns_empty(self):
        resp = self.client.get("/api/courses/?category=does-not-exist")
        data = resp.json()
        self.assertEqual(data["count"], 0)
        self.assertEqual(data["results"], [])

    def test_level_filter(self):
        resp = self.client.get("/api/courses/?level=advanced")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["expensive-course"])

    def test_is_free_filter(self):
        resp = self.client.get("/api/courses/?is_free=true")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["free-course"])

    def test_is_free_false_filter(self):
        resp = self.client.get("/api/courses/?is_free=false")
        slugs = {r["slug"] for r in resp.json()["results"]}
        self.assertIn("cheap-course", slugs)
        self.assertIn("expensive-course", slugs)

    def test_price_range_filter(self):
        resp = self.client.get("/api/courses/?min_price=1500&max_price=2500")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["expensive-course"])

    def test_ordering_newest(self):
        resp = self.client.get("/api/courses/?ordering=newest")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["cheap-course", "free-course", "expensive-course"])

    def test_ordering_price_asc(self):
        resp = self.client.get("/api/courses/?ordering=price_asc")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["free-course", "cheap-course", "expensive-course"])

    def test_ordering_price_desc(self):
        resp = self.client.get("/api/courses/?ordering=price_desc")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["expensive-course", "cheap-course", "free-course"])

    def test_ordering_popular(self):
        resp = self.client.get("/api/courses/?ordering=popular")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["free-course", "cheap-course", "expensive-course"])

    def test_ordering_rating(self):
        resp = self.client.get("/api/courses/?ordering=rating")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["cheap-course", "free-course", "expensive-course"])

    def test_invalid_ordering_falls_back(self):
        resp = self.client.get("/api/courses/?ordering=not-a-real-order")
        slugs = [r["slug"] for r in resp.json()["results"]]
        self.assertEqual(slugs, ["cheap-course", "free-course", "expensive-course"])


class CourseDetailEndpointTests(SeedMixin, TestCase):
    def setUp(self):
        self.make_data()
        self.client = APIClient()

    def test_detail_success(self):
        resp = self.client.get("/api/courses/cheap-course/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["slug"], "cheap-course")
        self.assertIn("description", data)
        self.assertIn("what_you_learn", data)
        self.assertIn("instructor", data)
        self.assertEqual(data["instructor"]["name"], "مدرس تست")

    def test_detail_unknown_404(self):
        resp = self.client.get("/api/courses/unknown-slug/")
        self.assertEqual(resp.status_code, 404)
        self.assertIn("detail", resp.json())


class HomeEndpointTests(SeedMixin, TestCase):
    def setUp(self):
        self.make_data()
        self.client = APIClient()

    def test_home_shape(self):
        resp = self.client.get("/api/home/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        for key in ("categories", "featured_courses", "popular_courses",
                    "latest_courses", "stats"):
            self.assertIn(key, data)
        self.assertLessEqual(len(data["featured_courses"]), 8)
        self.assertLessEqual(len(data["popular_courses"]), 8)
        self.assertLessEqual(len(data["latest_courses"]), 8)
        self.assertEqual(data["stats"]["courses_count"], 3)
        self.assertEqual(data["stats"]["students_count"], 350)
        self.assertEqual(data["stats"]["instructors_count"], 1)
        # Featured must only include flagged courses.
        self.assertEqual(
            {c["slug"] for c in data["featured_courses"]},
            {"free-course", "cheap-course"},
        )
