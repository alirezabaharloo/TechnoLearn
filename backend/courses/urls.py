"""URL configuration for the courses API (mounted under /api/)."""
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, CourseViewSet, home_view

router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"courses", CourseViewSet, basename="course")

urlpatterns = [
    path("home/", home_view, name="home"),
    path("", include(router.urls)),
]
