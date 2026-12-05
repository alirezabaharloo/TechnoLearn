import { describe, expect, it } from "vitest";
import type { Level } from "../types";
import {
  formatDuration,
  formatLevel,
  formatNumber,
  formatPrice,
  formatStudents,
  getPriceDisplay,
} from "../lib/format";

/** Extract only the Persian/Arabic-Indic digits from a string. */
function persianDigits(value: string): string {
  return value.replace(/[^\u06F0-\u06F9]/g, "");
}

describe("formatNumber", () => {
  it("uses Persian digits", () => {
    expect(persianDigits(formatNumber(1234))).toBe("۱۲۳۴");
  });
  it("includes a thousands separator for large numbers", () => {
    expect(formatNumber(1234).length).toBeGreaterThan(persianDigits(formatNumber(1234)).length);
  });
  it("formats zero", () => {
    expect(formatNumber(0)).toBe("۰");
  });
});

describe("formatPrice", () => {
  it("formats with Persian digits and appends تومان", () => {
    const result = formatPrice(123000);
    expect(persianDigits(result)).toBe("۱۲۳۰۰۰");
    expect(result).toContain("تومان");
  });
});

describe("getPriceDisplay", () => {
  it("shows رایگان when flagged free", () => {
    const d = getPriceDisplay(0, true, 0, 0);
    expect(d.isFree).toBe(true);
    expect(d.current).toBe("رایگان");
    expect(d.original).toBeNull();
  });

  it("shows رایگان when final price is zero even if not flagged", () => {
    const d = getPriceDisplay(0, false, 200000, 100);
    expect(d.isFree).toBe(true);
    expect(d.current).toBe("رایگان");
  });

  it("shows the discounted final price with a struck original", () => {
    const d = getPriceDisplay(1500, false, 2000, 25);
    expect(d.isFree).toBe(false);
    expect(persianDigits(d.current)).toBe("۱۵۰۰");
    expect(d.current).toContain("تومان");
    expect(persianDigits(d.original ?? "")).toBe("۲۰۰۰");
    expect(d.hasDiscount).toBe(true);
  });

  it("hides the discount when the percent is zero", () => {
    const d = getPriceDisplay(2000, false, 2000, 0);
    expect(d.hasDiscount).toBe(false);
    expect(d.original).toBeNull();
  });

  it("hides the discount when final equals original", () => {
    const d = getPriceDisplay(2000, false, 2000, 50);
    expect(d.hasDiscount).toBe(false);
    expect(d.original).toBeNull();
  });
});

describe("formatStudents", () => {
  it("formats the count and label", () => {
    const result = formatStudents(1234);
    expect(persianDigits(result)).toBe("۱۲۳۴");
    expect(result).toContain("دانشجو");
  });
});

describe("formatDuration", () => {
  it("formats hours and minutes", () => {
    const result = formatDuration(750);
    expect(persianDigits(result)).toBe("۱۲۳۰");
    expect(result).toContain("ساعت");
    expect(result).toContain("دقیقه");
  });
  it("formats only hours", () => {
    expect(persianDigits(formatDuration(120))).toBe("۲");
    expect(formatDuration(120)).toContain("ساعت");
  });
  it("formats only minutes", () => {
    expect(persianDigits(formatDuration(45))).toBe("۴۵");
    expect(formatDuration(45)).toContain("دقیقه");
  });
});

describe("formatLevel", () => {
  it("maps levels to Persian labels", () => {
    expect(formatLevel("beginner" as Level)).toBe("مقدماتی");
    expect(formatLevel("intermediate" as Level)).toBe("متوسط");
    expect(formatLevel("advanced" as Level)).toBe("پیشرفته");
  });
});
