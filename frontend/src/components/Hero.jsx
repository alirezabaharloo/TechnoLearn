import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Sparkles, Star } from "lucide-react";

const miniCourses = [
  { title: "دوره جامع Python", price: "رایگان", rating: "۴.۸" },
  { title: "هوش مصنوعی مولد", price: "۵۲۰٬۰۰۰ تومان", rating: "۴.۹" },
  { title: "یادگیری ماشین از صفر", price: "رایگان", rating: "۴.۸" },
];

export function Hero() {
  const reduced = useReducedMotion();
  return (
    <section className="relative overflow-hidden bg-gradient-to-bl from-primary-700 via-primary-600 to-primary-800 text-white">
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, rgba(255,255,255,0.25), transparent 35%), radial-gradient(circle at 85% 80%, rgba(255,255,255,0.15), transparent 40%)",
        }}
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: reduced ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.5 }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            <Sparkles size={14} /> یادگیری هوشمند، آینده‌ای درخشان
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            آینده را با TechnoLearn بیاموزید
          </h1>
          <p className="mt-4 max-w-md text-base text-white/80">
            دوره‌های تخصصی هوش مصنوعی، برنامه‌نویسی و تکنولوژی را از بهترین مدرسان
            ایران به زبان فارسی و به ساده‌ترین شکل بیاموزید.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary-700 shadow transition hover:bg-primary-50"
            >
              مشاهده دوره‌ها <ArrowLeft size={18} />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: reduced ? 1 : 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduced ? 0 : 0.6 }}
          className="relative hidden lg:block"
        >
          <div className="space-y-4 rounded-3xl bg-white/10 p-6 backdrop-blur">
            {miniCourses.map((c) => (
              <div
                key={c.title}
                className="flex items-center justify-between rounded-2xl bg-white p-4 text-slate-800 shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary-600 to-primary-400" />
                  <div>
                    <p className="text-sm font-bold">{c.title}</p>
                    <p className="text-xs text-slate-500">{c.price}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                  <Star size={13} className="fill-amber-400 text-amber-400" /> {c.rating}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
