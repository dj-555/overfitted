'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, MessageSquarePlus, Sparkles } from 'lucide-react';
import { getEraForYear } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

export function ChamberOverlay() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const sharedNotes = useMuseumStore((s) => s.sharedNotes);
  const returnToHub = useMuseumStore((s) => s.returnToHub);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const addRoomNote = useMuseumStore((s) => s.addRoomNote);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);

  const [noteText, setNoteText] = useState('');

  if (viewMode === 'hub' || viewMode === 'warping') return null;

  const era = getEraForYear(activeYear);
  const currentRoom = viewMode === 'chamber' ? `year-${activeYear}` : viewMode;
  const roomNotes = sharedNotes.filter((n) => n.room === currentRoom).slice(0, 3);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 p-3 sm:p-5">
      {/* P2P Shared Notes Strip */}
      <div className="pointer-events-auto flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-white/15 bg-slate-950/75 p-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-medium text-slate-300">
            {viewMode === 'chamber'
              ? `Chambre ${activeYear} · ${era.label}`
              : viewMode === 'wing-explorer'
                ? 'Aile II · Salle des Explorateurs Extrêmes (2018)'
                : 'Aile III · Salle Océan & Surfeurs Citoyens (2020)'}
          </div>
          <div className="text-[11px] text-slate-400">
            Cliquez sur un artefact 3D pour l&apos;inspecter ou signaler une anomalie
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!noteText.trim()) return;
            addRoomNote(noteText);
            setNoteText('');
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Laisser une note P2P aux visiteurs de cette salle..."
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-1 rounded-xl bg-cyan-500/20 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/35"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            Partager (P2P)
          </button>
        </form>

        {roomNotes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {roomNotes.map((n) => (
              <div
                key={n.id}
                className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-100"
              >
                <span className="font-semibold">{n.author}:</span> {n.text}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Navigation Bar */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={returnToHub}
          className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/80 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/15"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour Orbite Gargantua
        </button>

        {viewMode === 'chamber' && (
          <>
            <button
              type="button"
              disabled={activeYear <= 2006}
              onClick={() => jumpToYear(Math.max(2006, activeYear - 1))}
              className="flex items-center gap-1 rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              {activeYear - 1}
            </button>
            <button
              type="button"
              disabled={activeYear >= 2046}
              onClick={() => jumpToYear(Math.min(2046, activeYear + 1))}
              className="flex items-center gap-1 rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 disabled:opacity-40"
            >
              {activeYear + 1}
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setActiveModal('casino')}
          className="flex items-center gap-1.5 rounded-xl border border-yellow-300/40 bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-yellow-200 backdrop-blur-md hover:bg-amber-500/35"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Casino des Époques
        </button>
      </div>
    </div>
  );
}
