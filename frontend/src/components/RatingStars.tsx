import { Star } from "lucide-react";
import { formatNumber } from "../lib/format";

interface Props {
  value: number;
  size?: number;
  showValue?: boolean;
}

/** Five-star rating with fractional (half) fill support. */
export function RatingStars({ value, size = 16, showValue = false }: Props) {
  const stars = [0, 1, 2, 3, 4];
  const clamped = Math.max(0, Math.min(5, value));
  return (
    <span className="inline-flex items-center gap-1" aria-label={`امتیاز ${formatNumber(Math.round(clamped * 10) / 10)} از ۵`}>
      <span className="relative inline-flex">
        {stars.map((i) => {
          const fill = Math.max(0, Math.min(1, clamped - i));
          return (
            <span key={i} className="relative inline-block">
              <Star size={size} className="text-amber-200" strokeWidth={1.5} />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star size={size} className="fill-amber-400 text-amber-400" strokeWidth={1.5} />
              </span>
            </span>
          );
        })}
      </span>
      {showValue && (
        <span className="text-xs text-slate-500">
          {formatNumber(Math.round(clamped * 10) / 10)}
        </span>
      )}
    </span>
  );
}
