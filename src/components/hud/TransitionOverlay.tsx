'use client';

import { useMuseumStore } from '@/store/useMuseumStore';

/**
 * Silky-smooth gravitational light-bloom crossfade that bridges
 * the camera plunge into Gargantua with the glide-in to the Earth Museum.
 */
export function TransitionOverlay() {
  const transitionFlash = useMuseumStore((s) => s.transitionFlash);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-300 ease-out ${
        transitionFlash ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        background:
          'radial-gradient(circle at center, rgba(255,248,231,0.98) 0%, rgba(255,190,118,0.88) 42%, rgba(4,6,13,0.98) 100%)',
      }}
    />
  );
}
