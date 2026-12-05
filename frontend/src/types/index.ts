export type Level = "beginner" | "intermediate" | "advanced";

export interface CategoryMini {
  name: string;
  slug: string;
}

export interface CategoryFull extends CategoryMini {
  description: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  courses_count: number;
}

export interface InstructorMini {
  name: string;
  slug: string;
  avatar: string | null;
}

export interface Instructor extends InstructorMini {
  title: string;
  bio: string;
}

export interface CourseCard {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  cover_image: string | null;
  category: CategoryMini;
  instructor: InstructorMini;
  price: number;
  final_price: number;
  discount_percent: number;
  is_free: boolean;
  rating: number;
  rating_count: number;
  students_count: number;
  duration_minutes: number;
  lessons_count: number;
  level: Level;
  created_at: string;
}

export interface CourseDetail extends CourseCard {
  description: string;
  what_you_learn: string[];
  requirements: string;
  updated_at: string;
  instructor: Instructor;
  category: CategoryFull;
}

export interface HomeStats {
  courses_count: number;
  students_count: number;
  instructors_count: number;
}

export interface HomePayload {
  categories: Category[];
  featured_courses: CourseCard[];
  popular_courses: CourseCard[];
  latest_courses: CourseCard[];
  stats: HomeStats;
}

export interface PaginatedCourses {
  count: number;
  next: string | null;
  previous: string | null;
  results: CourseCard[];
}

export type CourseOrdering =
  | "newest"
  | "popular"
  | "rating"
  | "price_asc"
  | "price_desc";

export interface CourseQueryParams {
  search?: string;
  category?: string;
  level?: Level | "";
  is_free?: boolean;
  min_price?: number;
  max_price?: number;
  ordering?: CourseOrdering;
  page?: number;
}
