import { RotateCcw } from "lucide-react";
import { LEVEL_OPTIONS } from "../hooks/useCourseFilters";
import type { FreeFilter, FilterState } from "../hooks/useCourseFilters";
import type { CourseOrdering, Level } from "../types";
import { cn } from "../lib/cn";
import { SortSelect } from "./SortSelect";

interface Props {
  filters: FilterState;
  onLevel: (level: Level | "") => void;
  onFree: (value: FreeFilter) => void;
  onPrice: (min: string, max: string) => void;
  onOrdering: (ordering: CourseOrdering) => void;
  onReset: () => void;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-slate-700">{title}</h4>
      {children}
    </div>
  );
}

export function FilterPanel({ filters, onLevel, onFree, onPrice, onOrdering, onReset }: Props) {
  const freeOptions: { value: FreeFilter; label: string }[] = [
    { value: "all", label: "همه" },
    { value: "free", label: "رایگان" },
    { value: "paid", label: "غیررایگان" },
  ];
  const levelOptions: { value: Level | ""; label: string }[] = [
    { value: "", label: "همه سطوح" },
    ...LEVEL_OPTIONS,
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-800">فیلترها</h3>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700"
        >
          <RotateCcw size={13} /> حذف فیلترها
        </button>
      </div>

      <Group title="مرتب‌سازی">
        <SortSelect value={filters.ordering} onChange={onOrdering} />
      </Group>

      <Group title="سطح دوره">
        <div className="flex flex-col gap-1.5">
          {levelOptions.map((o) => (
            <label
              key={o.value || "all"}
              className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
            >
              <input
                type="radio"
                name="level"
                checked={filters.level === o.value}
                onChange={() => onLevel(o.value)}
                className="h-4 w-4 accent-primary-600"
              />
              {o.label}
            </label>
          ))}
        </div>
      </Group>

      <Group title="قیمت">
        <div className="flex flex-col gap-1.5">
          {freeOptions.map((o) => (
            <label
              key={o.value}
              className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
            >
              <input
                type="radio"
                name="free"
                checked={filters.is_free === o.value}
                onChange={() => onFree(o.value)}
                className="h-4 w-4 accent-primary-600"
              />
              {o.label}
            </label>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.min_price}
            onChange={(e) => onPrice(e.target.value, filters.max_price)}
            placeholder="از"
            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.max_price}
            onChange={(e) => onPrice(filters.min_price, e.target.value)}
            placeholder="تا"
            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>
        <p className="mt-1 text-xs text-slate-400">مبلغ به تومان</p>
      </Group>
    </div>
  );
}
