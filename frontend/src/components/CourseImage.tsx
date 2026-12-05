import { useState } from "react";
import { FALLBACK_IMAGE } from "../lib/placeholder";

interface Props {
  src: string | null;
  alt: string;
  className?: string;
}

/** Image with an onError fallback to a branded placeholder (never broken). */
export function CourseImage({ src, alt, className }: Props) {
  const [errored, setErrored] = useState(false);
  const finalSrc = !src || errored ? FALLBACK_IMAGE : src;
  return (
    <img
      src={finalSrc}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
