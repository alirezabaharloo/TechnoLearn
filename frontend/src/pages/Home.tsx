import { Link } from "react-router-dom";
import { Award, GraduationCap, Headphones, Rocket } from "lucide-react";
import { useHome } from "../hooks/useQueries";
import { getErrorMessage } from "../lib/api";
import { PageTransition } from "../components/PageTransition";
import { Hero } from "../components/Hero";
import { CategoryStrip } from "../components/CategoryStrip";
import { SectionHeading } from "../components/SectionHeading";
import { CourseGrid } from "../components/CourseGrid";
import { CourseGridSkeleton } from "../components/SkeletonCard";
import { ErrorState } from "../components/ErrorState";
import { EmptyState } from "../components/EmptyState";
import { FeatureCard } from "../components/FeatureCard";
import { StatCard } from "../components/StatCard";

const features = [
  { icon: GraduationCap, title: "مدرسان مجرب", text: "دوره‌ها توسط متخصصان با تجربه صنعت تدوین و تدریس می‌شوند." },
  { icon: Rocket, title: "یادگیری کاربردی", text: "تمرکز روی پروژه‌های واقعی و مهارت‌های بازار کار." },
  { icon: Headphones, title: "پشتیبانی اختصاصی", text: "پاسخگویی به سوالات و راهنمایی در طول دوره." },
  { icon: Award, title: "گواهینامه معتبر", text: "دریافت گواهی پایان دوره پس از تکمیل موفقیت‌آمیز." },
];

export function Home() {
  const { data, isLoading, isError, error, refetch } = useHome();

  return (
    <PageTransition>
      <Hero />

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        <section>
          <SectionHeading
            title="دسته‌بندی‌های آموزشی"
            subtitle="مسیر یادگیری خود را انتخاب کنید"
          />
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
          ) : (
            <CategoryStrip categories={data?.categories ?? []} />
          )}
        </section>

        <section>
          <SectionHeading
            title="محبوب‌ترین دوره‌ها"
            subtitle="پرطرفدارترین دوره‌های TechnoLearn"
            actionHref="/courses"
            actionLabel="مشاهده همه"
          />
          {isLoading ? (
            <CourseGridSkeleton count={8} />
          ) : isError ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
          ) : data && data.popular_courses.length > 0 ? (
            <CourseGrid courses={data.popular_courses} />
          ) : (
            <EmptyState title="دوره‌ای یافت نشد" />
          )}
        </section>

        <section>
          <SectionHeading
            title="جدیدترین دوره‌ها"
            subtitle="تازه‌ترین دوره‌های اضافه شده"
            actionHref="/courses"
            actionLabel="مشاهده همه"
          />
          {isLoading ? (
            <CourseGridSkeleton count={8} />
          ) : isError ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
          ) : data && data.latest_courses.length > 0 ? (
            <CourseGrid courses={data.latest_courses} />
          ) : (
            <EmptyState title="دوره‌ای یافت نشد" />
          )}
        </section>

        <section>
          <SectionHeading title="چرا TechnoLearn؟" subtitle="مزایای یادگیری با ما" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <FeatureCard key={f.title} icon={f.icon} title={f.title} text={f.text} />
            ))}
          </div>
        </section>

        {!isLoading && !isError && data && (
          <section className="rounded-3xl bg-gradient-to-bl from-primary-700 to-primary-900 px-6 py-10">
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-3">
              <StatCard value={data.stats.courses_count} label="دوره آموزشی" />
              <StatCard value={data.stats.students_count} label="دانشجو" />
              <StatCard value={data.stats.instructors_count} label="مدرس" />
            </div>
          </section>
        )}

        <section>
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-primary-100 bg-primary-50 px-6 py-12 text-center">
            <h3 className="text-2xl font-bold text-slate-800">همین حالا یادگیری را شروع کنید</h3>
            <p className="max-w-md text-sm text-slate-500">
              به هزاران دانشجو بپیوندید و مهارت‌های آینده را با TechnoLearn بیاموزید.
            </p>
            <Link
              to="/courses"
              className="rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-primary-700"
            >
              مشاهده دوره‌ها
            </Link>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
