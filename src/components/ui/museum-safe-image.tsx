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
 * Resilient Museum Archival Image (Zero Black Screen Guarantee):
 * 1. Displays an instant warm museum archival plate / shimmer while the high-res web image loads
 *    (so the user NEVER stares at a black empty screen).
 * 2. Loads direct HTTPS NASA / Wikipedia URLs first, falls back to /api/image-proxy,
 *    and finally renders a permanent gold-framed SVG archival plate if offline.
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
  const [loaded, setLoaded] = useState(!directUrl);

  useEffect(() => {
    const nextDirect = getDisplayImageUrl(src);
    setStage(nextDirect ? 'direct' : 'fallback');
    setLoaded(!nextDirect);
  }, [src]);

  const activeSrc =
    stage === 'direct' && directUrl
      ? directUrl
      : stage === 'proxy' && proxyUrl
        ? proxyUrl
        : svgFallback;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#231d18] via-[#1a1512] to-[#121824]">
      {/* Instant archival backdrop while network photo streams in (never a blank black box!) */}
      {!loaded && stage !== 'fallback' && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={svgFallback}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
        />
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={activeSrc}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (stage === 'direct' && proxyUrl && proxyUrl !== directUrl) {
            setStage('proxy');
          } else if (stage !== 'fallback') {
            setStage('fallback');
            setLoaded(true);
          }
        }}
        className={`relative z-10 transition-opacity duration-300 ${
          loaded || stage === 'fallback' ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
}
