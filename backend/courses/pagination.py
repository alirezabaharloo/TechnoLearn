"""Pagination classes for the TechnoLearn API."""
from rest_framework.pagination import PageNumberPagination


class StandardResultsSetPagination(PageNumberPagination):
    """Default pagination: 12 items per page, page queried via ?page=."""

    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 48
