import type { Category } from "../types";
import { cn } from "../lib/cn";

interface Props {
  categories: Category[];
  active: string;
  onSelect: (slug: string) => void;
}

export function CategoryFilter({ categories, active, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect("")}
        className={cn(
          "rounded-full border px-4 py-1.5 text-sm font-medium transition",
          active === ""
            ? "border-primary-600 bg-primary-600 text-white"
            : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700",
        )}
      >
        همه دوره‌ها
      </button>
      {categories.map((c) => (
        <button
          key={c.slug}
          type="button"
          onClick={() => onSelect(c.slug)}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm font-medium transition",
            active === c.slug
              ? "border-primary-600 bg-primary-600 text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700",
          )}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
