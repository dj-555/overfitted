/**
 * Resilient Museum Media URL & Archival Artwork Fallback Utilities.
 * - Browser <img> elements load HTTPS Wikimedia / NASA / Pollinations URLs directly
 *   (avoiding cloud-IP rate limits on upload.wikimedia.org) with an automatic
 *   museum oil/engraving SVG fallback on error so broken image icons are impossible.
 * - WebGL textures try direct CORS first, then /api/image-proxy.
 */

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getDisplayImageUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('data:') || rawUrl.startsWith('/')) return rawUrl;
  return rawUrl.replace(/^http:\/\//i, 'https://');
}

export function getProxyImageUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('data:') || rawUrl.startsWith('/')) return rawUrl;
  const httpsUrl = rawUrl.replace(/^http:\/\//i, 'https://');
  return `/api/image-proxy?url=${encodeURIComponent(httpsUrl)}`;
}

export function createMuseumArtworkSvg(
  title: string,
  year: number | string = 2026,
  sourceName = 'COLLECTION CHRONOMUSÉE'
): string {
  const safeTitle = escapeXml(title.slice(0, 48));
  const safeSub = escapeXml(`${sourceName.toUpperCase()} · ARCHIVE ${year}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" width="960" height="600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#14110f"/>
        <stop offset="52%" stop-color="#231c16"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <radialGradient id="halo" cx="50%" cy="46%" r="44%">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.45"/>
        <stop offset="50%" stop-color="#b45309" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="960" height="600" fill="url(#bg)"/>
    <rect width="960" height="600" fill="url(#halo)"/>
    <rect x="24" y="24" width="912" height="552" fill="none" stroke="#c8a24d" stroke-width="3" stroke-opacity="0.75"/>
    <rect x="36" y="36" width="888" height="528" fill="none" stroke="#c8a24d" stroke-width="1" stroke-opacity="0.35"/>
    <circle cx="480" cy="268" r="138" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-opacity="0.55"/>
    <circle cx="480" cy="268" r="96" fill="#1b1613" stroke="#eab308" stroke-width="2" stroke-opacity="0.8"/>
    <ellipse cx="480" cy="268" rx="220" ry="48" transform="rotate(-14 480 268)" fill="none" stroke="#fde68a" stroke-width="2.4" stroke-opacity="0.7"/>
    <ellipse cx="480" cy="268" rx="175" ry="34" transform="rotate(18 480 268)" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-opacity="0.45"/>
    <text x="480" y="278" text-anchor="middle" fill="#fef3c7" font-family="Georgia, serif" font-size="38" font-weight="bold" letter-spacing="3">${escapeXml(String(year))}</text>
    <text x="480" y="472" text-anchor="middle" fill="#f59e0b" font-family="monospace" font-size="15" font-weight="bold" letter-spacing="3">${safeSub}</text>
    <text x="480" y="514" text-anchor="middle" fill="#fafaf9" font-family="system-ui, sans-serif" font-size="26" font-weight="600">${safeTitle}</text>
  </svg>`;
}

export function createMuseumArtworkDataUri(
  title: string,
  year: number | string = 2026,
  sourceName = 'COLLECTION CHRONOMUSÉE'
): string {
  const svg = createMuseumArtworkSvg(title, year, sourceName);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
