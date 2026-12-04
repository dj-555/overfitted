'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Dices,
  Hand,
  HelpCircle,
  MessageSquarePlus,
} from 'lucide-react';
import { getChamberMeta } from '@/lib/catalog';
import { playerInput } from '@/lib/controls';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';

export function ChamberOverlay() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const nearbyExhibitId = useMuseumStore((s) => s.nearbyExhibitId);
  const sharedNotes = useMuseumStore((s) => s.sharedNotes);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);

  const returnToHub = useMuseumStore((s) => s.returnToHub);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const inspectHistorySlot = useMuseumStore((s) => s.inspectHistorySlot);
  const activeHistorySlot = useMuseumStore((s) => s.activeHistorySlot);
  const addRoomNote = useMuseumStore((s) => s.addRoomNote);
  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);

  const [noteText, setNoteText] = useState('');
  const [namibChecks, setNamibChecks] = useState<Record<string, boolean>>({});
  const [oceanLogged, setOceanLogged] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((s) => setSpeaking(s));
  }, []);

  const isWalkable =
    viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean';
  if (!isWalkable) return null;

  const meta = getChamberMeta(activeYear);
  const currentRoom = viewMode === 'chamber' ? `year-${activeYear}` : viewMode;
  const roomNotes = sharedNotes.filter((n) => n.room === currentRoom).slice(0, 2);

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
      {/* Iconic Mints Signature Frosted Circular Buttons (Bottom-Left) + Optional D-Pad */}
      <div className="pointer-events-auto fixed bottom-6 left-6 z-30 flex flex-col items-start gap-2.5">
        {showHelp && (
          <div className="w-60 rounded-2xl border border-slate-900/15 bg-white/95 p-3 text-[11px] text-slate-800 shadow-2xl backdrop-blur-md">
            <div className="font-bold text-slate-950">Contrôles de la Galerie 3D</div>
            <ul className="mt-1 space-y-0.5 text-slate-600">
              <li>• <strong>ZQSD / WASD / Flèches</strong> : Marcher</li>
              <li>• <strong>Glisser Souris</strong> : Regarder autour</li>
              <li>• <strong>Anneaux blancs au sol</strong> : Téléportation</li>
              <li>• <strong>[E] ou Clic cadre</strong> : Inspecter</li>
            </ul>
            <div className="mt-2 flex flex-col items-center gap-1 pt-1">
              <button
                type="button"
                aria-label="Avancer"
                {...bindMove(1, 0)}
                className="rounded-lg bg-slate-200 p-1.5 text-slate-900 active:bg-amber-400"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label="Gauche"
                  {...bindMove(0, -1)}
                  className="rounded-lg bg-slate-200 p-1.5 text-slate-900 active:bg-amber-400"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Reculer"
                  {...bindMove(-1, 0)}
                  className="rounded-lg bg-slate-200 p-1.5 text-slate-900 active:bg-amber-400"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Droite"
                  {...bindMove(0, 1)}
                  className="rounded-lg bg-slate-200 p-1.5 text-slate-900 active:bg-amber-400"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (speaking) narratorEngine.stop();
              else {
                void narratorEngine.narrateYearOrExhibit({
                  year: activeYear,
                  title: meta.planetName,
                  summary: meta.breakthrough,
                  aiSynthesis: activeKnowledge?.aiSynthesis,
                });
              }
            }}
            title="Écouter la narration IA de cette galerie"
            className={`flex h-11 w-11 items-center justify-center rounded-full shadow-lg backdrop-blur-md transition ${
              speaking
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-950/55 text-white hover:bg-slate-950/80'
            }`}
          >
            <Activity className={`h-4 w-4 ${speaking ? 'animate-pulse' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowHelp((s) => !s)}
            title="Contrôles ZQSD & Aide"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/55 text-white shadow-lg backdrop-blur-md transition hover:bg-slate-950/80"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center Proximity [E] Capture Prompt */}
      {nearbyExhibitId && (
        <div className="pointer-events-auto fixed bottom-40 left-1/2 z-30 -translate-x-1/2">
          <button
            type="button"
            onClick={() => selectExhibit(nearbyExhibitId)}
            className="flex animate-bounce items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-2xl"
          >
            <Hand className="h-4 w-4" />
            [E] Inspecter l&apos;Œuvre (+10 🪙)
          </button>
        </div>
      )}

      {/* Compact Frosted Bottom-Center Gallery Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-3 sm:p-5">
        <div className="pointer-events-auto flex w-full max-w-xl flex-col gap-1.5 rounded-2xl border border-white/25 bg-slate-950/75 p-2.5 text-white shadow-2xl backdrop-blur-xl">
          {viewMode === 'wing-explorer' && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold text-amber-300">Check-list Namib :</span>
              {['Eau 4.5L', 'Solaire', 'Rover QrX16', 'Physio'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setNamibChecks((prev) => ({ ...prev, [item]: !prev[item] }))}
                  className={`rounded-md px-2 py-0.5 font-mono-tech ${
                    namibChecks[item]
                      ? 'bg-emerald-400 text-slate-950 font-bold'
                      : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {namibChecks[item] ? '✓ ' : '○ '}
                  {item}
                </button>
              ))}
            </div>
          )}

          {viewMode === 'wing-ocean' && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold text-cyan-300">Relevé Surfrider :</span>
              {['Eau Saine ✓', 'Mousse suspecte', 'Microplastiques'].map((obs) => (
                <button
                  key={obs}
                  type="button"
                  onClick={() => {
                    addRoomNote(`[Relevé Surfrider] ${obs}`);
                    setOceanLogged(true);
                  }}
                  className="rounded-md bg-white/10 px-2 py-0.5 text-cyan-100 hover:bg-cyan-500/30"
                >
                  {obs}
                </button>
              ))}
              {oceanLogged && <span className="text-emerald-300">Envoyé P2P !</span>}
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
              placeholder="Note P2P aux visiteurs de cette galerie..."
              className="flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1 text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-1 rounded-xl bg-cyan-400/20 px-3 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/35"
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
                  className="rounded-lg bg-cyan-500/15 px-2 py-0.5 text-[10px] text-cyan-100"
                >
                  <strong>{n.author}:</strong> {n.text}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={returnToHub}
            className="flex items-center gap-1.5 rounded-full bg-slate-950/80 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Galaxie
          </button>

          {viewMode === 'chamber' && (
            <>
              <div className="flex items-center gap-1 rounded-full bg-slate-950/80 p-1 backdrop-blur-md">
                {([1, 2, 3] as const).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => inspectHistorySlot(slot)}
                    className={`rounded-full px-2.5 py-1 font-mono-tech text-[11px] font-bold transition ${
                      activeHistorySlot === slot
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-200 hover:bg-white/15'
                    }`}
                    title={`Aller à l'événement 0${slot}`}
                  >
                    0{slot}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={activeYear <= 2006}
                onClick={() => jumpToYear(Math.max(2006, activeYear - 1))}
                className="flex items-center gap-1 rounded-full bg-slate-950/80 px-3 py-2 text-xs text-white backdrop-blur-md disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                {activeYear - 1}
              </button>
              <button
                type="button"
                disabled={activeYear >= 2046}
                onClick={() => jumpToYear(Math.min(2046, activeYear + 1))}
                className="flex items-center gap-1 rounded-full bg-slate-950/80 px-3 py-2 text-xs text-white backdrop-blur-md disabled:opacity-40"
              >
                {activeYear + 1}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={enterCasino3D}
            className="flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg hover:bg-amber-300"
          >
            <Dices className="h-3.5 w-3.5" />
            Casino 3D
          </button>
        </div>
      </div>
    </>
  );
}
