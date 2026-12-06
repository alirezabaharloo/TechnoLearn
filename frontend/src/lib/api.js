import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

/** Normalize an unknown error into a friendly Persian message. */
export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) return "موردی یافت نشد.";
    if (!error.response)
      return "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت را بررسی کنید.";
    const data = error.response.data;
    if (data && typeof data.detail === "string") return data.detail;
    return "خطایی در دریافت اطلاعات رخ داد.";
  }
  return "خطای ناشناخته‌ای رخ داد.";
}

export async function fetchHome() {
  const { data } = await api.get("/home/");
  return data;
}

export async function fetchCourses(params) {
  const { data } = await api.get("/courses/", { params });
  return data;
}

export async function fetchCourse(slug) {
  const { data } = await api.get(`/courses/${slug}/`);
  return data;
}

export async function fetchCategories() {
  const { data } = await api.get("/categories/");
  return data;
}
