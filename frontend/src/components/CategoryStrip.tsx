import { Link } from "react-router-dom";
import type { Category } from "../types";
import { formatNumber } from "../lib/format";

export function CategoryStrip({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {categories.map((c) => (
        <Link
          key={c.slug}
          to={`/courses?category=${c.slug}`}
          className="group flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-card transition hover:-translate-y-1 hover:border-primary-200 hover:shadow-lg"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-2xl transition group-hover:bg-primary-100">
            {c.icon || "📚"}
          </span>
          <span className="text-sm font-semibold text-slate-700">{c.name}</span>
          <span className="text-xs text-slate-400">{formatNumber(c.courses_count)} دوره</span>
        </Link>
      ))}
    </div>
  );
}
