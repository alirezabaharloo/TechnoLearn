import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { formatNumber } from "../lib/format";

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** Build a compact page list with ellipsis markers. */
function getPageList(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}

export function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;
  const pages = getPageList(page, totalPages);

  const baseBtn =
    "inline-flex min-w-[40px] items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition";
  const disabled =
    "cursor-not-allowed text-slate-300";

  return (
    <nav className="mt-10 flex items-center justify-center gap-1" aria-label="صفحه‌بندی">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={cn(baseBtn, page <= 1 ? disabled : "text-slate-600 hover:bg-slate-100")}
        aria-label="صفحه قبلی"
      >
        <ChevronRight size={18} />
      </button>

      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`e${i}`} className="px-2 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              baseBtn,
              p === page ? "bg-primary-600 text-white" : "text-slate-600 hover:bg-slate-100",
            )}
          >
            {formatNumber(p)}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={cn(baseBtn, page >= totalPages ? disabled : "text-slate-600 hover:bg-slate-100")}
        aria-label="صفحه بعدی"
      >
        <ChevronLeft size={18} />
      </button>
    </nav>
  );
}
