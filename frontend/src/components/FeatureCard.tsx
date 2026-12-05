import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  text: string;
}

export function FeatureCard({ icon: Icon, title, text }: Props) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition hover:shadow-lg">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon size={24} />
      </div>
      <h3 className="mt-4 font-bold text-slate-800">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
    </div>
  );
}
