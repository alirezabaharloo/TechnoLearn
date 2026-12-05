import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { CourseOrdering, CourseQueryParams, Level } from "../types";

export type FreeFilter = "all" | "free" | "paid";

export interface FilterState {
  search: string;
  category: string;
  level: Level | "";
  is_free: FreeFilter;
  min_price: string;
  max_price: string;
  ordering: CourseOrdering;
  page: number;
}

export const ORDERING_OPTIONS: { value: CourseOrdering; label: string }[] = [
  { value: "newest", label: "جدیدترین" },
  { value: "popular", label: "محبوب‌ترین" },
  { value: "rating", label: "بالاترین امتیاز" },
  { value: "price_asc", label: "ارزان‌ترین" },
  { value: "price_desc", label: "گران‌ترین" },
];

export const LEVEL_OPTIONS: { value: Level; label: string }[] = [
  { value: "beginner", label: "مقدماتی" },
  { value: "intermediate", label: "متوسط" },
  { value: "advanced", label: "پیشرفته" },
];

/** Parse the current URL search params into a typed filter state. */
export function parseFilters(searchParams: URLSearchParams): FilterState {
  const get = (key: string) => searchParams.get(key) ?? "";
  const page = parseInt(get("page"), 10);
  const isFree = get("is_free");
  return {
    search: get("search"),
    category: get("category"),
    level: (get("level") as Level) || "",
    is_free: isFree === "free" ? "free" : isFree === "paid" ? "paid" : "all",
    min_price: get("min_price"),
    max_price: get("max_price"),
    ordering: (get("ordering") as CourseOrdering) || "newest",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/**
 * Convert filter state into API query params.
 * Empty/neutral values are omitted so the request stays clean.
 */
export function buildApiParams(filters: FilterState): CourseQueryParams {
  const params: CourseQueryParams = {
    ordering: filters.ordering,
    page: filters.page,
  };
  const search = filters.search.trim();
  if (search) params.search = search;
  if (filters.category) params.category = filters.category;
  if (filters.level) params.level = filters.level;
  if (filters.is_free === "free") params.is_free = true;
  if (filters.is_free === "paid") params.is_free = false;
  if (filters.min_price && !Number.isNaN(Number(filters.min_price)))
    params.min_price = Number(filters.min_price);
  if (filters.max_price && !Number.isNaN(Number(filters.max_price)))
    params.max_price = Number(filters.max_price);
  return params;
}

/**
 * Two-way binding between the catalog filter state and the URL.
 * The URL is the single source of truth; every non-page change resets the
 * page to 1 so deep links and back/forward always restore the exact view.
 */
export function useCourseFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const update = useCallback(
    (patch: Partial<FilterState>, resetPage = true) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (patch.search !== undefined) {
            if (patch.search.trim()) next.set("search", patch.search.trim());
            else next.delete("search");
          }
          if (patch.category !== undefined) {
            if (patch.category) next.set("category", patch.category);
            else next.delete("category");
          }
          if (patch.level !== undefined) {
            if (patch.level) next.set("level", patch.level);
            else next.delete("level");
          }
          if (patch.is_free !== undefined) {
            if (patch.is_free === "free") next.set("is_free", "free");
            else if (patch.is_free === "paid") next.set("is_free", "paid");
            else next.delete("is_free");
          }
          if (patch.min_price !== undefined) {
            if (patch.min_price) next.set("min_price", patch.min_price);
            else next.delete("min_price");
          }
          if (patch.max_price !== undefined) {
            if (patch.max_price) next.set("max_price", patch.max_price);
            else next.delete("max_price");
          }
          if (patch.ordering !== undefined) next.set("ordering", patch.ordering);
          if (patch.page !== undefined) {
            if (patch.page > 1) next.set("page", String(patch.page));
            else next.delete("page");
          } else if (resetPage) {
            next.delete("page");
          }
          return next;
        },
        { replace: !resetPage },
      );
    },
    [setSearchParams],
  );

  const setSearch = useCallback(
    (value: string) => update({ search: value }),
    [update],
  );
  const setCategory = useCallback(
    (slug: string) => update({ category: slug }),
    [update],
  );
  const setLevel = useCallback(
    (level: Level | "") => update({ level }),
    [update],
  );
  const setFreeFilter = useCallback(
    (value: FreeFilter) => update({ is_free: value }),
    [update],
  );
  const setPriceRange = useCallback(
    (min: string, max: string) => update({ min_price: min, max_price: max }),
    [update],
  );
  const setOrdering = useCallback(
    (ordering: CourseOrdering) => update({ ordering }),
    [update],
  );
  const setPage = useCallback(
    (page: number) => update({ page }, false),
    [update],
  );
  const resetAll = useCallback(() => setSearchParams({}), [setSearchParams]);

  return {
    filters,
    setSearch,
    setCategory,
    setLevel,
    setFreeFilter,
    setPriceRange,
    setOrdering,
    setPage,
    resetAll,
  };
}
