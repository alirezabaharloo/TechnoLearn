import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CourseCard } from "../components/CourseCard";
import type { CourseCard as CourseCardType } from "../types";

const course: CourseCardType = {
  id: 1,
  title: "دوره تست Python",
  slug: "test-course",
  short_description: "توضیح کوتاه دوره",
  cover_image: null,
  category: { name: "هوش مصنوعی", slug: "ai" },
  instructor: { name: "مدرس تست", slug: "inst", avatar: null },
  price: 200000,
  final_price: 150000,
  discount_percent: 25,
  is_free: false,
  rating: 4.5,
  rating_count: 120,
  students_count: 500,
  duration_minutes: 750,
  lessons_count: 30,
  level: "beginner",
  created_at: "2024-01-01T00:00:00Z",
};

function renderCard(courseProp: CourseCardType = course) {
  return render(
    <MemoryRouter>
      <CourseCard course={courseProp} />
    </MemoryRouter>,
  );
}

describe("CourseCard", () => {
  it("renders the title and instructor", () => {
    renderCard();
    expect(screen.getByText("دوره تست Python")).toBeInTheDocument();
    expect(screen.getByText("مدرس تست")).toBeInTheDocument();
  });

  it("renders a paid price with تومان", () => {
    renderCard();
    const prices = screen.getAllByText((content) => content.includes("تومان"));
    expect(prices.length).toBeGreaterThan(0);
  });

  it("shows رایگان for free courses", () => {
    renderCard({ ...course, is_free: true, final_price: 0, price: 0, discount_percent: 0 });
    expect(screen.getByText("رایگان")).toBeInTheDocument();
  });

  it("links to the correct course slug", () => {
    renderCard();
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/courses/test-course");
  });
});
