import axios from "axios";
import type {
  Category,
  CourseDetail,
  CourseQueryParams,
  HomePayload,
  PaginatedCourses,
} from "../types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15_000,
});

/** Normalize an unknown error into a friendly Persian message. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) return "موردی یافت نشد.";
    if (!error.response)
      return "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت را بررسی کنید.";
    const data = error.response.data as { detail?: string } | undefined;
    if (data && typeof data.detail === "string") return data.detail;
    return "خطایی در دریافت اطلاعات رخ داد.";
  }
  return "خطای ناشناخته‌ای رخ داد.";
}

export async function fetchHome(): Promise<HomePayload> {
  const { data } = await api.get<HomePayload>("/home/");
  return data;
}

export async function fetchCourses(params: CourseQueryParams): Promise<PaginatedCourses> {
  const { data } = await api.get<PaginatedCourses>("/courses/", { params });
  return data;
}

export async function fetchCourse(slug: string): Promise<CourseDetail> {
  const { data } = await api.get<CourseDetail>(`/courses/${slug}/`);
  return data;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>("/categories/");
  return data;
}
