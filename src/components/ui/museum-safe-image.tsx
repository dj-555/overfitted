'use client';

import { useEffect, useState } from 'react';
import {
  createMuseumArtworkDataUri,
  getDisplayImageUrl,
  getProxyImageUrl,
} from '@/lib/media-url';

interface MuseumSafeImageProps {
  src?: string | null;
  alt: string;
  year?: number | string;
  sourceName?: string;
  className?: string;
}

/**
 * Resilient Museum Archival Image:
 * 1. Tries direct HTTPS image URL first (fastest, avoids cloud IP rate-limits on Wikimedia).
 * 2. Falls back to /api/image-proxy if direct fails.
 * 3. Falls back to an instantaneous SVG museum archival engraving plate so a broken
 *    <img> icon can never appear anywhere in ChronoMusée 2046.
 */
export function MuseumSafeImage({
  src,
  alt,
  year = 2026,
  sourceName = 'COLLECTION CHRONOMUSÉE',
  className = '',
}: MuseumSafeImageProps) {
  const directUrl = getDisplayImageUrl(src);
  const proxyUrl = getProxyImageUrl(src);
  const svgFallback = createMuseumArtworkDataUri(alt, year, sourceName);

  const [stage, setStage] = useState<'direct' | 'proxy' | 'fallback'>(
    directUrl ? 'direct' : 'fallback'
  );

  useEffect(() => {
    setStage(getDisplayImageUrl(src) ? 'direct' : 'fallback');
  }, [src]);

  const activeSrc =
    stage === 'direct' && directUrl
      ? directUrl
      : stage === 'proxy' && proxyUrl
        ? proxyUrl
        : svgFallback;

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={activeSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (stage === 'direct' && proxyUrl && proxyUrl !== directUrl) {
          setStage('proxy');
        } else if (stage !== 'fallback') {
          setStage('fallback');
        }
      }}
    />
  );
}
