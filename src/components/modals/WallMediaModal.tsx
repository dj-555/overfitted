'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Landmark, Square, Volume2 } from 'lucide-react';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';

export function WallMediaModal() {
  const selectedWallMedia = useMuseumStore((s) => s.selectedWallMedia);
  const selectWallMedia = useMuseumStore((s) => s.selectWallMedia);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);

  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((speaking) => setIsSpeaking(speaking));
  }, []);

  if (!selectedWallMedia) return null;

  return (
    <Dialog
      open={Boolean(selectedWallMedia)}
      onOpenChange={(open) => {
        if (!open) {
          narratorEngine.stop();
          selectWallMedia(null);
        }
      }}
    >
      <DialogContent className="max-w-2xl">
        {/* Curatorial Museum Crest */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c59b45]/35 pb-3 pr-10">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a621c]">
            <Landmark className="h-3.5 w-3.5 text-[#b48a3e]" />
            <span>Galerie Iconographique · ChronoMusée 2046</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="rounded-full border border-[#b48a3e]/60 bg-[#efe6d2] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#6e4b13]">
              {selectedWallMedia.sourceName} · {selectedWallMedia.year}
            </span>
            <span className="rounded-full border border-[#7f1d1d]/35 bg-[#7f1d1d]/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#7f1d1d]">
              Œuvre Murale
            </span>
          </div>
        </div>

        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#1a1512]">
          {selectedWallMedia.title}
        </h2>

        {/* Ornate Gold Passe-Partout Museum Lightbox */}
        <div className="mt-4 rounded-2xl border-2 border-[#c59b45]/75 bg-[#e9e0cf] p-2.5 shadow-inner">
          <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-xl border border-[#b48a3e]/40 bg-[#14110f] sm:h-72">
            <MuseumSafeImage
              src={selectedWallMedia.imageUrl}
              alt={selectedWallMedia.title}
              year={selectedWallMedia.year}
              sourceName={selectedWallMedia.sourceName}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#29221d]">
          {selectedWallMedia.description}
        </p>

        {activeKnowledge?.aiSynthesis && (
          <div className="mt-3 rounded-xl border-l-4 border-[#b48a3e] bg-[#ebe2d1]/80 px-4 py-3 text-xs leading-relaxed text-[#3a2e24]">
            <strong className="font-semibold text-[#6e4b13]">
              Cartel du Conservateur 2046 :{' '}
            </strong>
            {activeKnowledge.aiSynthesis}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#c59b45]/35 pt-4">
          <div className="flex items-center gap-3">
            <ProfessorAvatar size={42} />
            <button
              type="button"
              onClick={() => {
                if (isSpeaking) {
                  narratorEngine.stop();
                } else {
                  void narratorEngine.narrateYearOrExhibit({
                    year: selectedWallMedia.year,
                    title: selectedWallMedia.title,
                    summary: selectedWallMedia.description,
                    aiSynthesis: activeKnowledge?.aiSynthesis,
                  });
                }
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-sm transition ${
                isSpeaking
                  ? 'bg-[#991b1b] text-white hover:bg-[#7f1d1d]'
                  : 'bg-[#1c1613] text-[#fef3c7] hover:bg-[#2c221d]'
              }`}
            >
              {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {isSpeaking ? 'Arrêter le Professeur' : 'Écouter Prof. Chronos'}
            </button>
          </div>

          {selectedWallMedia.sourceUrl && (
            <a
              href={selectedWallMedia.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold text-[#7f1d1d] hover:underline"
            >
              Source officielle ({selectedWallMedia.sourceName})
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
