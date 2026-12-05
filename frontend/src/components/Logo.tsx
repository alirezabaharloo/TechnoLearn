import logo from "../assets/logo.png";
import { cn } from "../lib/cn";

/**
 * Brand logo. Uses the provided TechnoLearn monogram.
 * Drop the real file at src/assets/logo.png (the provided asset) — the build
 * will pick it up automatically. If it is ever missing, replace this component
 * with a text wordmark fallback so the build never breaks.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <img src={logo} alt="TechnoLearn" className="h-9 w-auto" />
    </span>
  );
}
