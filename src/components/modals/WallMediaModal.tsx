'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Square, Volume2 } from 'lucide-react';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function proxyImg(url: string) {
  if (url.startsWith('data:') || url.startsWith('/')) return url;
  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
}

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
    <Dialog open={Boolean(selectedWallMedia)} onOpenChange={(open) => !open && selectWallMedia(null)}>
      <DialogContent className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber">
            {selectedWallMedia.sourceName} · {selectedWallMedia.year}
          </Badge>
          <Badge variant="cyan">Œuvre Murale du Musée</Badge>
        </div>

        <h2 className="mt-2 font-display text-xl font-semibold text-white">
          {selectedWallMedia.title}
        </h2>

        {/* Non-cropped High-Res Museum Lightbox Frame */}
        <div className="relative mt-4 flex h-72 w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={proxyImg(selectedWallMedia.imageUrl)}
            alt={selectedWallMedia.title}
            className="max-h-full max-w-full object-contain"
          />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-200">
          {selectedWallMedia.description}
        </p>

        {activeKnowledge?.aiSynthesis && (
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs leading-relaxed text-slate-300">
            <span className="font-semibold text-amber-300">Note du Conservateur : </span>
            {activeKnowledge.aiSynthesis}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <Button
            variant={isSpeaking ? 'destructive' : 'amber'}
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
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            {isSpeaking ? 'Arrêter la narration' : 'Écouter la narration IA'}
          </Button>

          {selectedWallMedia.sourceUrl && (
            <a
              href={selectedWallMedia.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:underline"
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
