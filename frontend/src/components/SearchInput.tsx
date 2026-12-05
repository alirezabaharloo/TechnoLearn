import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/** Controlled search input with a 400ms debounce before notifying parents. */
export function SearchInput({ value, onChange, placeholder = "جستجوی دوره..." }: Props) {
  const [local, setLocal] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const handle = (next: string) => {
    setLocal(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(next), 400);
  };

  return (
    <div className="relative">
      <Search
        size={18}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        type="search"
        value={local}
        onChange={(e) => handle(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-700 placeholder:text-slate-400 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
      />
      {local && (
        <button
          type="button"
          onClick={() => handle("")}
          aria-label="پاک کردن جستجو"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
