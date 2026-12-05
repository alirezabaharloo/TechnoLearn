import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { useCourseFilters, buildApiParams } from "../hooks/useCourseFilters";
import { useCategories, useCourses } from "../hooks/useQueries";
import { getErrorMessage } from "../lib/api";
import { formatNumber } from "../lib/format";
import { cn } from "../lib/cn";
import { PageTransition } from "../components/PageTransition";
import { CourseGrid } from "../components/CourseGrid";
import { CourseGridSkeleton } from "../components/SkeletonCard";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { Pagination } from "../components/Pagination";
import { SearchInput } from "../components/SearchInput";
import { SortSelect } from "../components/SortSelect";
import { CategoryFilter } from "../components/CategoryFilter";
import { FilterPanel } from "../components/FilterPanel";

const PAGE_SIZE = 12;

export function Courses() {
  const {
    filters,
    setSearch,
    setCategory,
    setLevel,
    setFreeFilter,
    setPriceRange,
    setOrdering,
    setPage,
    resetAll,
  } = useCourseFilters();

  const params = useMemo(() => buildApiParams(filters), [filters]);
  const { data, isLoading, isError, error, isFetching, refetch } = useCourses(params);
  const { data: categories } = useCategories();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const results = data?.results ?? [];

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-4 text-sm text-slate-500" aria-label="مسیر">
          <Link to="/" className="transition hover:text-primary-700">
            خانه
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-700">دوره‌ها</span>
        </nav>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">دوره‌های TechnoLearn</h1>
            <p className="mt-1 text-sm text-slate-500" aria-live="polite">
              {isLoading ? "در حال بارگذاری..." : `${formatNumber(total)} دوره`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <SortSelect value={filters.ordering} onChange={setOrdering} />
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 md:hidden"
            >
              <SlidersHorizontal size={16} /> فیلترها
            </button>
          </div>
        </div>

        <div className="mb-6 space-y-4">
          <div className="max-w-xl">
            <SearchInput value={filters.search} onChange={setSearch} />
          </div>
          {categories && (
            <CategoryFilter
              categories={categories}
              active={filters.category}
              onSelect={(slug) => setCategory(slug === filters.category ? "" : slug)}
            />
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <FilterPanel
                filters={filters}
                onLevel={setLevel}
                onFree={setFreeFilter}
                onPrice={setPriceRange}
                onOrdering={setOrdering}
                onReset={resetAll}
              />
            </div>
          </aside>

          <div>
            {isLoading ? (
              <CourseGridSkeleton count={12} />
            ) : isError ? (
              <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
            ) : results.length === 0 ? (
              <EmptyState
                title="دوره‌ای یافت نشد"
                description="متأسفانه دوره‌ای با فیلترهای انتخابی شما یافت نشد."
                action={
                  <button
                    type="button"
                    onClick={resetAll}
                    className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
                  >
                    حذف فیلترها
                  </button>
                }
              />
            ) : (
              <>
                {isFetching && !isLoading && (
                  <div className="mb-3 h-1 w-full overflow-hidden rounded bg-slate-100">
                    <div className="h-full w-1/3 animate-pulse bg-primary-400" />
                  </div>
                )}
                <CourseGrid courses={results} />
                <Pagination page={filters.page} totalPages={totalPages} onChange={setPage} />
              </>
            )}
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-slate-50 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
              <span className="font-bold text-slate-800">فیلترها</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="بستن"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterPanel
                filters={filters}
                onLevel={setLevel}
                onFree={setFreeFilter}
                onPrice={setPriceRange}
                onOrdering={setOrdering}
                onReset={resetAll}
              />
              <div className="mt-4">
                <SortSelect value={filters.ordering} onChange={setOrdering} />
              </div>
            </div>
            <div className="border-t border-slate-200 bg-white p-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "w-full rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-700",
                )}
              >
                نمایش نتایج
              </button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
