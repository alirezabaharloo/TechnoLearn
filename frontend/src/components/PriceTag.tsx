import { formatNumber } from "../lib/format";
import { cn } from "../lib/cn";

interface Props {
  finalPrice: number;
  isFree: boolean;
  price: number;
  discountPercent: number;
  size?: "md" | "lg";
}

export function PriceTag({ finalPrice, isFree, price, discountPercent, size = "md" }: Props) {
  const free = isFree || finalPrice === 0;
  const hasDiscount = !free && discountPercent > 0 && price > finalPrice;
  const valueClass = cn(
    "font-bold text-slate-800",
    size === "lg" ? "text-xl" : "text-base",
  );

  if (free) {
    return (
      <span className={cn("font-bold text-emerald-600", size === "lg" ? "text-xl" : "text-base")}>
        رایگان
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {hasDiscount && (
        <span className="text-sm text-slate-400 line-through decoration-slate-300">
          {formatNumber(price)} تومان
        </span>
      )}
      <span className={valueClass}>{formatNumber(finalPrice)} تومان</span>
      {hasDiscount && (
        <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-xs font-semibold text-rose-600">
          {formatNumber(discountPercent)}٪ تخفیف
        </span>
      )}
    </div>
  );
}
