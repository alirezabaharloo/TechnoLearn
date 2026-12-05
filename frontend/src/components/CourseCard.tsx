import { Link } from "react-router-dom";
import { Clock, Users } from "lucide-react";
import type { CourseCard as CourseCardType } from "../types";
import { CourseImage } from "./CourseImage";
import { RatingStars } from "./RatingStars";
import { PriceTag } from "./PriceTag";
import { formatDuration, formatLevel, formatNumber } from "../lib/format";

export function CourseCard({ course }: { course: CourseCardType }) {
  return (
    <Link to={`/courses/${course.slug}`} className="group block h-full" aria-label={course.title}>
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          <CourseImage
            src={course.cover_image}
            alt={course.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-primary-700 shadow-sm">
            {course.category.name}
          </span>
          {course.discount_percent > 0 && !course.is_free && (
            <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              {formatNumber(course.discount_percent)}٪ تخفیف
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold text-slate-800 transition group-hover:text-primary-700">
            {course.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">{course.short_description}</p>

          <div className="mt-3 flex items-center gap-2">
            <CourseImage
              src={course.instructor.avatar}
              alt={course.instructor.name}
              className="h-7 w-7 rounded-full object-cover"
            />
            <span className="truncate text-xs text-slate-600">{course.instructor.name}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <RatingStars value={course.rating} size={14} />
            <span>({formatNumber(course.rating_count)})</span>
            <span className="inline-flex items-center gap-1">
              <Users size={13} /> {formatNumber(course.students_count)}
            </span>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600">
              {formatLevel(course.level)}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <PriceTag
              finalPrice={course.final_price}
              isFree={course.is_free}
              price={course.price}
              discountPercent={course.discount_percent}
            />
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Clock size={13} /> {formatDuration(course.duration_minutes)}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
