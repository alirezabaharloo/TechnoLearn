import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "../lib/cn";

interface Props {
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
  className?: string;
  children?: ReactNode;
}

export function SectionHeading({ title, subtitle, actionHref, actionLabel, className, children }: Props) {
  return (
    <div className={cn("mb-6 flex items-end justify-between gap-4", className)}>
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        {children}
      </div>
      {actionHref && actionLabel && (
        <Link
          to={actionHref}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary-600 transition hover:text-primary-700"
        >
          {actionLabel}
          <ArrowLeft size={16} />
        </Link>
      )}
    </div>
  );
}
