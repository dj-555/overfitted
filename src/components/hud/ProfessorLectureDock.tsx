'use client';

import { useEffect, useState } from 'react';
import { GraduationCap, Square } from 'lucide-react';
import { narratorEngine, type NarratorState } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';

/**
 * Floating "Prof. Chronos" Live Lecture Dock when AI Voice is triggered
 * outside the 3D Museum Room (e.g., Galaxy Hub or 2D Accessible View),
 * so the user ALWAYS sees the teacher speaking with live subtitles!
 */
export function ProfessorLectureDock() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const fallback2D = useMuseumStore((s) => s.fallback2D);
  const activeModal = useMuseumStore((s) => s.activeModal);
  const selectedWallMedia = useMuseumStore((s) => s.selectedWallMedia);

  const [speech, setSpeech] = useState<NarratorState>(() => narratorEngine.getState());

  useEffect(() => {
    return narratorEngine.subscribe((_s, _t, st) => setSpeech(st));
  }, []);

  const in3DRoom =
    !fallback2D &&
    (viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean');

  if (!speech.speaking || in3DRoom || activeModal || selectedWallMedia) return null;

  return (
    <div className="pointer-events-auto fixed left-5 top-24 z-40 flex max-w-sm items-center gap-3.5 rounded-2xl border-2 border-[#d4af37]/80 bg-[#14100d]/95 p-3.5 text-[#faf6ef] shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl">
      <ProfessorAvatar size={54} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#fbbf24]">
            <GraduationCap className="h-3.5 w-3.5" />
            Prof. Chronos · En direct
          </span>
          <button
            type="button"
            onClick={() => narratorEngine.stop()}
            className="inline-flex items-center gap-1 rounded-full bg-[#991b1b] px-2.5 py-0.5 text-[10px] font-bold text-white hover:bg-[#7f1d1d]"
          >
            <Square className="h-2.5 w-2.5 fill-current" />
            Stop
          </button>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-snug text-[#f3ece0]">
          « {speech.currentExcerpt || speech.text} »
        </p>
      </div>
    </div>
  );
}
