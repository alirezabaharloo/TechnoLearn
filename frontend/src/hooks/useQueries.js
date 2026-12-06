import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchCourse, fetchCourses, fetchHome } from "../lib/api";

export function useHome() {
  return useQuery({ queryKey: ["home"], queryFn: fetchHome });
}

export function useCourses(params) {
  return useQuery({
    queryKey: ["courses", params],
    queryFn: () => fetchCourses(params),
    placeholderData: keepPreviousData,
  });
}

export function useCourse(slug) {
  return useQuery({
    queryKey: ["course", slug],
    queryFn: () => fetchCourse(slug),
    enabled: Boolean(slug),
  });
}

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
}
