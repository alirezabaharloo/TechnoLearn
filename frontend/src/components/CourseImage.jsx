import { useState } from "react";
import { FALLBACK_IMAGE } from "../lib/placeholder";

/** Image with an onError fallback to a branded placeholder (never broken). */
export function CourseImage({ src, alt, className }) {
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
