import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { PageTransition } from "../components/PageTransition";

export function NotFound() {
  return (
    <PageTransition>
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 text-primary-600">
          <Compass size={36} />
        </div>
        <h1 className="mt-6 text-4xl font-extrabold text-slate-800">۴۰۴</h1>
        <p className="mt-2 text-slate-500">صفحه‌ی مورد نظر پیدا نشد.</p>
        <Link
          to="/"
          className="mt-6 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
        >
          بازگشت به خانه
        </Link>
      </div>
    </PageTransition>
  );
}
