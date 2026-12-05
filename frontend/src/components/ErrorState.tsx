import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-100 bg-rose-50/50 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-500">
        <AlertTriangle size={26} />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-rose-700">خطا در بارگذاری</h3>
      <p className="mt-1 max-w-sm text-sm text-rose-500/90">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
        >
          <RefreshCw size={16} /> تلاش دوباره
        </button>
      )}
    </div>
  );
}
