'use client';

import { getChamberMeta } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

/**
 * Coherent Golden Horizon Portal Overlay:
 * Clearly shows the journey from Orbit -> Gargantua Horizon -> Inside Earth Museum
 * with smooth, gentle golden rings instead of a harsh flash.
 */
export function TransitionOverlay() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const transitionFlash = useMuseumStore((s) => s.transitionFlash);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const plungeTarget = useMuseumStore((s) => s.plungeTarget);

  const meta = getChamberMeta(activeYear);
  const destLabel =
    plungeTarget === 'wing-explorer'
      ? 'AILE II · NAMIB 2018'
      : plungeTarget === 'wing-ocean'
        ? 'AILE III · OCÉAN 2020'
        : `MUSÉE ${meta.planetName.toUpperCase()} (${activeYear})`;

  const isPlunging = viewMode === 'plunging';

  return (
    <>
      {/*Readable Telemetry Subtitle during the Gargantua approach*/}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-24 z-40 flex justify-center transition-all duration-500 ${
          isPlunging || transitionFlash ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
        }`}
      >
        <div className="rounded-full border border-amber-300/50 bg-[#0d0805]/85 px-6 py-2 text-center shadow-[0_0_40px_rgba(245,158,11,0.35)] backdrop-blur-xl">
          <div className="font-mono-tech text-[10px] tracking-[0.25em] text-amber-300">
            TRAVERSÉE DE L&apos;HORIZON DE GARGANTUA
          </div>
          <div className="font-display text-sm font-semibold text-white">{destLabel}</div>
        </div>
      </div>

      {/* Smooth Coherent Golden-Amber Event Horizon Iris Crossfade */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-40 transition-all duration-700 ease-in-out ${
          transitionFlash ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at center, rgba(15,10,6,0.92) 0%, rgba(234,88,12,0.75) 26%, rgba(251,191,36,0.88) 44%, rgba(12,9,6,0.98) 78%)',
        }}
      />
    </>
  );
}
