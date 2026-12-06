/**
 * A branded blue gradient SVG placeholder used when a cover image or avatar
 * fails to load, so the UI never shows a broken image.
 */
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1e3a8a"/>
      <stop offset="1" stop-color="#3b82f6"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#g)"/>
  <circle cx="520" cy="80" r="120" fill="#ffffff" opacity="0.08"/>
  <circle cx="120" cy="300" r="90" fill="#ffffff" opacity="0.06"/>
  <text x="50%" y="52%" font-family="system-ui, sans-serif" font-size="34" font-weight="700" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">TechnoLearn</text>
</svg>`;

export const FALLBACK_IMAGE = `data:image/svg+xml,${encodeURIComponent(SVG)}`;
