import { formatNumber } from "../lib/format";

interface Props {
  value: number;
  label: string;
}

export function StatCard({ value, label }: Props) {
  return (
    <div className="text-center">
      <div className="text-3xl font-extrabold text-white sm:text-4xl">
        {formatNumber(value)}
      </div>
      <div className="mt-1 text-sm text-white/80">{label}</div>
    </div>
  );
}
