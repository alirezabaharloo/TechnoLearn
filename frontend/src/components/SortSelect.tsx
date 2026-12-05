import { ArrowUpDown } from "lucide-react";
import { ORDERING_OPTIONS } from "../hooks/useCourseFilters";
import type { CourseOrdering } from "../types";

interface Props {
  value: CourseOrdering;
  onChange: (value: CourseOrdering) => void;
}

export function SortSelect({ value, onChange }: Props) {
  return (
    <div className="relative">
      <ArrowUpDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as CourseOrdering)}
        aria-label="مرتب‌سازی"
        className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-3 text-sm text-slate-700 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
      >
        {ORDERING_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
