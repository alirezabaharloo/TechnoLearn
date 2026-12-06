const faIR = new Intl.NumberFormat("fa-IR");

/** Format an integer using Persian digits. */
export function formatNumber(value) {
  return faIR.format(value);
}

/** Format a Toman price, e.g. "۱۲۳٬۰۰۰ تومان". */
export function formatPrice(value) {
  return `${faIR.format(value)} تومان`;
}

/** Format a student count, e.g. "۱٬۲۳۴ دانشجو". */
export function formatStudents(count) {
  return `${faIR.format(count)} دانشجو`;
}

/** Format minutes into a Persian duration string. */
export function formatDuration(minutes) {
  const total = Math.max(0, Math.floor(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h > 0 && m > 0) return `${faIR.format(h)} ساعت و ${faIR.format(m)} دقیقه`;
  if (h > 0) return `${faIR.format(h)} ساعت`;
  return `${faIR.format(m)} دقیقه`;
}

/** Persian label for a course level. */
export function formatLevel(level) {
  switch (level) {
    case "beginner":
      return "مقدماتی";
    case "intermediate":
      return "متوسط";
    case "advanced":
      return "پیشرفته";
    default:
      return "";
  }
}

export function getPriceDisplay(finalPrice, isFree, originalPrice, discountPercent) {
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
