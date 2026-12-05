import type { Level } from "../types";

const faIR = new Intl.NumberFormat("fa-IR");

/** Format an integer using Persian digits. */
export function formatNumber(value: number): string {
  return faIR.format(value);
}

/** Format a Toman price, e.g. "۱۲۳٬۰۰۰ تومان". */
export function formatPrice(value: number): string {
  return `${faIR.format(value)} تومان`;
}

/** Format a student count, e.g. "۱٬۲۳۴ دانشجو". */
export function formatStudents(count: number): string {
  return `${faIR.format(count)} دانشجو`;
}

/** Format minutes into a Persian duration string. */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h > 0 && m > 0) return `${faIR.format(h)} ساعت و ${faIR.format(m)} دقیقه`;
  if (h > 0) return `${faIR.format(h)} ساعت`;
  return `${faIR.format(m)} دقیقه`;
}

/** Persian label for a course level. */
export function formatLevel(level: Level): string {
  switch (level) {
    case "beginner":
      return "مقدماتی";
    case "intermediate":
      return "متوسط";
    case "advanced":
      return "پیشرفته";
  }
}

export interface PriceDisplay {
  isFree: boolean;
  /** "رایگان" when free, otherwise the formatted final price. */
  current: string;
  /** Original price (struck-through) when a real discount applies, else null. */
  original: string | null;
  discountPercent: number;
  hasDiscount: boolean;
}

/**
 * Build a price display object from the raw course pricing fields.
 * Honors free courses and only shows a struck-through original price when a
 * genuine discount exists (discount_percent > 0 and final < original).
 */
export function getPriceDisplay(
  finalPrice: number,
  isFree: boolean,
  originalPrice: number,
  discountPercent: number,
): PriceDisplay {
  const free = isFree || finalPrice === 0;
  const hasDiscount = !free && discountPercent > 0 && originalPrice > finalPrice;
  return {
    isFree: free,
    current: free ? "رایگان" : formatPrice(finalPrice),
    original: hasDiscount ? formatPrice(originalPrice) : null,
    discountPercent,
    hasDiscount,
  };
}
