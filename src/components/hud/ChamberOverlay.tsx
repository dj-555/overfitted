'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Dices,
  Hand,
  MessageSquarePlus,
} from 'lucide-react';
import { getChamberMeta } from '@/lib/catalog';
import { playerInput } from '@/lib/controls';
import { useMuseumStore } from '@/store/useMuseumStore';

export function ChamberOverlay() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const nearbyExhibitId = useMuseumStore((s) => s.nearbyExhibitId);
  const sharedNotes = useMuseumStore((s) => s.sharedNotes);

  const returnToHub = useMuseumStore((s) => s.returnToHub);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const addRoomNote = useMuseumStore((s) => s.addRoomNote);
  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);

  const [noteText, setNoteText] = useState('');
  const [namibChecks, setNamibChecks] = useState<Record<string, boolean>>({});
  const [oceanLogged, setOceanLogged] = useState(false);

  const isWalkable =
    viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean';
  if (!isWalkable) return null;

  const meta = getChamberMeta(activeYear);
  const currentRoom = viewMode === 'chamber' ? `year-${activeYear}` : viewMode;
  const roomNotes = sharedNotes.filter((n) => n.room === currentRoom).slice(0, 3);

  const bindMove = (forward: number, strafe: number) => ({
    onPointerDown: () => {
      playerInput.forward = forward;
      playerInput.strafe = strafe;
    },
    onPointerUp: () => {
      playerInput.forward = 0;
      playerInput.strafe = 0;
    },
    onPointerLeave: () => {
      playerInput.forward = 0;
      playerInput.strafe = 0;
    },
  });

  return (
    <>
      {/* On-Screen Walk D-Pad (Bottom-Left — Touch & Mouse Friendly) */}
      <div className="pointer-events-auto fixed bottom-24 left-4 z-30 flex flex-col items-center gap-1 rounded-2xl border border-white/12 bg-[#050811]/75 p-2 backdrop-blur-xl sm:bottom-6">
        <button
          type="button"
          aria-label="Avancer"
          {...bindMove(1, 0)}
          className="rounded-lg bg-white/10 p-2 text-slate-200 active:bg-amber-400 active:text-slate-950"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Gauche"
            {...bindMove(0, -1)}
            className="rounded-lg bg-white/10 p-2 text-slate-200 active:bg-amber-400 active:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Reculer"
            {...bindMove(-1, 0)}
            className="rounded-lg bg-white/10 p-2 text-slate-200 active:bg-amber-400 active:text-slate-950"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Droite"
            {...bindMove(0, 1)}
            className="rounded-lg bg-white/10 p-2 text-slate-200 active:bg-amber-400 active:text-slate-950"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <span className="font-mono-tech text-[9px] text-slate-400">ZQSD / WASD + Souris</span>
      </div>

      {/* Center Proximity [E] Capture Button */}
      {nearbyExhibitId && (
        <div className="pointer-events-auto fixed bottom-44 left-1/2 z-30 -translate-x-1/2">
          <button
            type="button"
            onClick={() => selectExhibit(nearbyExhibitId)}
            className="flex animate-bounce items-center gap-2 rounded-2xl border border-amber-300 bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_0_30px_rgba(251,191,36,0.6)]"
          >
            <Hand className="h-4 w-4" />
            [E] Capturer &amp; Inspecter l&apos;Archive (+10 🪙)
          </button>
        </div>
      )}

      {/* Bottom Dock: P2P Room Notes + Galactic Navigation */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2.5 p-3 sm:p-4">
        <div className="pointer-events-auto flex w-full max-w-2xl flex-col gap-2 rounded-2xl border border-white/12 bg-[#050811]/85 p-3 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-amber-300">
              {viewMode === 'chamber'
                ? `${meta.planetName} — ${meta.breakthrough}`
                : viewMode === 'wing-explorer'
                  ? 'Aile II · Salle des Explorateurs Extrêmes (Namib 2018)'
                  : 'Aile III · Salle Océan & Surfeurs Citoyens (Surfrider 2020)'}
            </span>
            <span className="hidden text-[11px] text-slate-400 md:inline">
              Marchez vers les écrans NASA/Wiki et les piédestaux
            </span>
          </div>

          {/* Wing II Interactive Pre-Mission Survival Checklist (Sujet 2018) */}
          {viewMode === 'wing-explorer' && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px]">
              <span className="font-bold text-amber-300">Check-list Survie :</span>
              {['Eau 4.5L', 'Panneaux Solaires', 'Rover QrX16', 'Capteurs Physio'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() =>
                    setNamibChecks((prev) => ({ ...prev, [item]: !prev[item] }))
                  }
                  className={`rounded-md px-2 py-0.5 font-mono-tech transition ${
                    namibChecks[item]
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {namibChecks[item] ? '✓ ' : '○ '}
                  {item}
                </button>
              ))}
            </div>
          )}

          {/* Wing III Interactive Post-Session Surfrider Logger (Sujet 2020) */}
          {viewMode === 'wing-ocean' && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1.5 text-[11px]">
              <span className="font-bold text-cyan-300">Bilan Post-Session Surfrider :</span>
              {['Eau Saine ✓', 'Mousse suspecte', 'Microplastiques'].map((obs) => (
                <button
                  key={obs}
                  type="button"
                  onClick={() => {
                    addRoomNote(`[Relevé Citoyen Surfrider] ${obs}`);
                    setOceanLogged(true);
                  }}
                  className="rounded-md bg-white/10 px-2 py-0.5 text-cyan-100 hover:bg-cyan-500/30"
                >
                  {obs}
                </button>
              ))}
              {oceanLogged && (
                <span className="font-mono-tech text-emerald-300">Transmis en P2P !</span>
              )}
            </div>
          )}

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
              placeholder="Laisser une note P2P aux explorateurs dans ce musée..."
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-1 rounded-xl bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/35"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              P2P
            </button>
          </form>

          {roomNotes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {roomNotes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] text-cyan-100"
                >
                  <span className="font-semibold">{n.author}:</span> {n.text}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Strip */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={returnToHub}
            className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#050811]/90 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour Galaxie Gargantua
          </button>

          {viewMode === 'chamber' && (
            <>
              <button
                type="button"
                disabled={activeYear <= 2006}
                onClick={() => jumpToYear(Math.max(2006, activeYear - 1))}
                className="flex items-center gap-1 rounded-xl border border-white/15 bg-[#050811]/90 px-3 py-2 text-xs text-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                {activeYear - 1}
              </button>
              <button
                type="button"
                disabled={activeYear >= 2046}
                onClick={() => jumpToYear(Math.min(2046, activeYear + 1))}
                className="flex items-center gap-1 rounded-xl border border-white/15 bg-[#050811]/90 px-3 py-2 text-xs text-slate-200 disabled:opacity-40"
              >
                {activeYear + 1}
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={enterCasino3D}
            className="flex items-center gap-1.5 rounded-xl border border-yellow-300/50 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <Dices className="h-3.5 w-3.5" />
            Roulette &amp; Cartes 3D
          </button>
        </div>
      </div>
    </>
  );
}
