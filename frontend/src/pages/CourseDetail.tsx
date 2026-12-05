import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { Check, Clock, Users, Video } from "lucide-react";
import { useCourse } from "../hooks/useQueries";
import { getErrorMessage } from "../lib/api";
import { PageTransition } from "../components/PageTransition";
import { CourseImage } from "../components/CourseImage";
import { RatingStars } from "../components/RatingStars";
import { PriceTag } from "../components/PriceTag";
import { CourseGridSkeleton } from "../components/SkeletonCard";
import { ErrorState } from "../components/ErrorState";
import { EmptyState } from "../components/EmptyState";
import { formatDuration, formatLevel, formatNumber, formatStudents } from "../lib/format";

export function CourseDetail() {
  const { slug = "" } = useParams();
  const { data, isLoading, isError, error, refetch } = useCourse(slug);
  const [showNote, setShowNote] = useState(false);

  if (isLoading) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <CourseGridSkeleton count={1} />
        </div>
      </PageTransition>
    );
  }

  if (isError) {
    const notFound = isAxiosError(error) && error.response?.status === 404;
    return (
      <PageTransition>
        <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
          {notFound ? (
            <EmptyState
              title="دوره پیدا نشد"
              description="دوره‌ای با این آدرس وجود ندارد یا هنوز منتشر نشده است."
              action={
                <Link
                  to="/courses"
                  className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
                >
                  بازگشت به دوره‌ها
                </Link>
              }
            />
          ) : (
            <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
          )}
        </div>
      </PageTransition>
    );
  }

  if (!data) return null;

  const course = data;

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 text-sm text-slate-500" aria-label="مسیر">
          <Link to="/" className="transition hover:text-primary-700">
            خانه
          </Link>
          <span className="mx-2">/</span>
          <Link to="/courses" className="transition hover:text-primary-700">
            دوره‌ها
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-700">{course.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card">
              <CourseImage
                src={course.cover_image}
                alt={course.title}
                className="aspect-video w-full object-cover"
              />
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-primary-50 px-3 py-1 font-semibold text-primary-700">
                  {course.category.name}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
                  {formatLevel(course.level)}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-slate-800">{course.title}</h1>
              <p className="mt-2 text-slate-500">{course.short_description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={16} /> {formatDuration(course.duration_minutes)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Video size={16} /> {formatNumber(course.lessons_count)} جلسه
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users size={16} /> {formatStudents(course.students_count)}
                </span>
                <RatingStars value={course.rating} size={16} showValue />
              </div>

              <div className="mt-6 border-t border-slate-100 pt-6">
                <h2 className="text-lg font-bold text-slate-800">درباره این دوره</h2>
                <p className="mt-3 leading-relaxed text-slate-600">{course.description}</p>
              </div>

              {course.what_you_learn && course.what_you_learn.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-6">
                  <h2 className="text-lg font-bold text-slate-800">چه چیزی یاد می‌گیرید؟</h2>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {course.what_you_learn.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                        <Check size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {course.requirements && (
                <div className="mt-6 border-t border-slate-100 pt-6">
                  <h2 className="text-lg font-bold text-slate-800">پیش‌نیازها</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {course.requirements}
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside>
            <div className="sticky top-20 space-y-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-card">
              <PriceTag
                finalPrice={course.final_price}
                isFree={course.is_free}
                price={course.price}
                discountPercent={course.discount_percent}
                size="lg"
              />

              <button
                type="button"
                onClick={() => setShowNote(true)}
                className="w-full rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white shadow transition hover:bg-primary-700"
              >
                ثبت‌نام در دوره
              </button>

              {showNote && (
                <p
                  role="status"
                  className="rounded-xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-700"
                >
                  خرید دوره به‌زودی فعال می‌شود.
                </p>
              )}

              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center gap-3">
                  <CourseImage
                    src={course.instructor.avatar}
                    alt={course.instructor.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-800">{course.instructor.name}</p>
                    <p className="text-xs text-slate-500">{course.instructor.title}</p>
                  </div>
                </div>
                {course.instructor.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {course.instructor.bio}
                  </p>
                )}
              </div>

              <ul className="space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
                <li className="flex items-center justify-between">
                  <span>سطح دوره</span>
                  <span className="font-medium text-slate-700">{formatLevel(course.level)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>مدت زمان</span>
                  <span className="font-medium text-slate-700">
                    {formatDuration(course.duration_minutes)}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>تعداد جلسات</span>
                  <span className="font-medium text-slate-700">
                    {formatNumber(course.lessons_count)}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>دانشجویان</span>
                  <span className="font-medium text-slate-700">
                    {formatStudents(course.students_count)}
                  </span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}
