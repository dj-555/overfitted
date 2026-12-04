'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { narratorEngine } from '@/lib/narrator';
import { getHistoryEventById } from '@/lib/history';
import { useMuseumStore } from '@/store/useMuseumStore';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';

/**
 * High-Contrast Curatorial 3D Hologram Projector inside the Sunlit Museum Gallery.
 * - Keeps all volumetric cones, emitter rings, and particles strictly BELOW or AROUND
 *   the screen so nothing ever washes out or obscures the artwork or typography.
 * - Combines a 3D Brushed-Gold & Sapphire physical frame in WebGL with a razor-sharp
 *   retina projection display immune to browser canvas auto-dark inversion.
 */
export function HologramProjector3D() {
  const activeHologram = useMuseumStore((s) => s.activeHologram);
  const activeModal = useMuseumStore((s) => s.activeModal);
  const selectedWallMedia = useMuseumStore((s) => s.selectedWallMedia);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);

  const projectHologram = useMuseumStore((s) => s.projectHologram);
  const openExhibitDetailsModal = useMuseumStore((s) => s.openExhibitDetailsModal);
  const openWallMediaDetailsModal = useMuseumStore((s) => s.openWallMediaDetailsModal);

  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const screenGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((s) => setSpeaking(s));
  }, []);

  useEffect(() => {
    if (!activeHologram) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeModal && !selectedWallMedia) {
        projectHologram(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeHologram, activeModal, selectedWallMedia, projectHologram]);

  // Perimeter-only dust particles (radius 2.85 -> 3.45) so zero particles cross the screen text
  const particleGeo = useMemo(() => {
    const count = 72;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 5) * 0.13;
      const r = 2.85 + (i % 7) * 0.09;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.25 + ((i * 0.37) % 3.6);
      positions[i * 3 + 2] = Math.sin(a) * 0.85;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.85;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 1.25;
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.65;
      ring3Ref.current.position.y = 0.72 + Math.sin(t * 2.2) * 0.08;
    }
    if (beamRef.current) {
      const pulse = speaking ? 0.3 + Math.sin(t * 12) * 0.06 : 0.2;
      (beamRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    }
    if (particlesRef.current) {
      particlesRef.current.position.y = Math.sin(t * 1.4) * 0.08;
    }
    if (screenGroupRef.current) {
      screenGroupRef.current.position.y = 2.55 + Math.sin(t * 1.8) * 0.035;
      const dx = camera.position.x - screenGroupRef.current.position.x;
      const dz = camera.position.z - screenGroupRef.current.position.z;
      screenGroupRef.current.rotation.y = Math.atan2(dx, dz) * 0.35;
    }
  });

  if (!activeHologram) return null;

  const isOverlayBlocked = Boolean(activeModal || selectedWallMedia);
  const histEvent = getHistoryEventById(activeHologram.id);

  return (
    <group position={[0, 0, -4.2]}>
      {/* Brushed-Gold & Obsidian Museum Floor Emitter Plinth */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.78, 0.1, 48]} />
        <meshStandardMaterial color="#1c1917" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[1.36, 1.44, 0.025, 48]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.92, 1.0, 0.03, 48]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.5}
        />
      </mesh>

      {/* Spinning Floor Hologram Telemetry Rings */}
      <mesh ref={ring1Ref} position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.12, 1.22, 6]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.37, 48]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </mesh>

      {/* Low Emitter Ring (strictly below y = 0.85 so it never overlaps the display) */}
      <mesh ref={ring3Ref} position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.5, 64]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>

      {/* Volumetric Emitter Cone Strictly Underneath Screen (y = 0.12 -> y = 1.32) */}
      <mesh ref={beamRef} position={[0, 0.72, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[2.25, 1.2, 48, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Perimeter Hologram Sparkles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={0.055}
          color="#fbbf24"
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </points>

      {/* Floating 3D Architectural Frame + Ultra-Crisp Retina Projection Card */}
      <group ref={screenGroupRef} position={[0, 2.55, 0]}>
        {/* Physical 3D Brushed-Gold Outer Frame */}
        <mesh position={[0, 0, -0.05]} castShadow>
          <boxGeometry args={[5.35, 3.12, 0.08]} />
          <meshStandardMaterial color="#c59b45" metalness={0.86} roughness={0.22} />
        </mesh>
        {/* Deep Obsidian-Sapphire 3D Backing */}
        <mesh position={[0, 0, -0.005]}>
          <planeGeometry args={[5.18, 2.96]} />
          <meshBasicMaterial color="#07111f" />
        </mesh>
        {/* Subtle Cyan-Gold Halo Rim Behind Frame */}
        <mesh position={[0, 0, -0.1]}>
          <planeGeometry args={[5.62, 3.38]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>

        {!isOverlayBlocked && (
          <Html center position={[0, 0, 0.06]} zIndexRange={[28, 0]}>
            <div className="pointer-events-auto relative w-[min(92vw,740px)] overflow-hidden rounded-2xl border-2 border-[#d4af37]/80 bg-gradient-to-br from-[#07111f]/[0.98] via-[#0b192e]/[0.98] to-[#161219]/[0.98] p-4 text-white shadow-[0_28px_90px_rgba(0,0,0,0.75),0_0_48px_rgba(56,189,248,0.35)] sm:p-5">
              {/* Corner Holographic Museum Brackets */}
              <span className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-cyan-300/80" />
              <span className="pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-cyan-300/80" />
              <span className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-amber-300/80" />
              <span className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-amber-300/80" />

              {/* Top Curatorial Header Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <ProfessorAvatar size={34} />
                  <span className="rounded-full border border-amber-300/50 bg-amber-400/20 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-amber-200">
                    Cours 3D · {activeHologram.year}
                  </span>
                  <span className="rounded-full border border-cyan-300/40 bg-cyan-400/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase text-cyan-200">
                    Réf : {activeHologram.sourceName}
                  </span>
                  {speaking && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-emerald-200">
                      <span className="inline-flex h-2.5 items-end gap-0.5">
                        <span className="animate-voice-bar h-2.5 w-0.5 bg-amber-300" />
                        <span
                          className="animate-voice-bar h-2 w-0.5 bg-amber-300"
                          style={{ animationDelay: '0.15s' }}
                        />
                        <span
                          className="animate-voice-bar h-2.5 w-0.5 bg-amber-300"
                          style={{ animationDelay: '0.3s' }}
                        />
                      </span>
                      Prof. Chronos enseigne en 3D
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => projectHologram(null)}
                  aria-label="Fermer la projection"
                  className="rounded-full border border-white/20 bg-white/10 p-1.5 text-slate-200 transition hover:bg-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Main 2-Column Content: Framed Artwork Left + Crisp Story Right */}
              <div className="mt-3.5 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                <div className="relative overflow-hidden rounded-xl border-2 border-[#c8a24d]/65 bg-[#040914] p-1.5 shadow-inner sm:col-span-5">
                  <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-lg bg-[#090f1d] sm:h-52">
                    <MuseumSafeImage
                      src={activeHologram.imageUrl}
                      alt={activeHologram.title}
                      year={activeHologram.year}
                      sourceName={activeHologram.sourceName}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between space-y-2.5 sm:col-span-7">
                  <div>
                    <h3 className="font-display text-lg font-bold leading-snug text-white sm:text-xl">
                      {activeHologram.title}
                    </h3>
                    {activeHologram.subtitle && (
                      <p className="mt-0.5 text-xs font-medium text-amber-300">
                        {activeHologram.subtitle}
                      </p>
                    )}
                  </div>

                  <p className="line-clamp-4 text-xs leading-relaxed text-slate-100 sm:text-[13px]">
                    {activeHologram.description}
                  </p>

                  {histEvent && histEvent.keyFacts.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {histEvent.keyFacts.slice(0, 4).map((kf) => (
                        <div
                          key={kf.label}
                          className="rounded-lg border border-cyan-300/25 bg-white/[0.06] px-2.5 py-1"
                        >
                          <div className="text-[9px] uppercase tracking-wider text-cyan-300">
                            {kf.label}
                          </div>
                          <div className="truncate font-mono-tech text-[11px] font-bold text-white">
                            {kf.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeKnowledge?.aiSynthesis && !histEvent && (
                    <div className="rounded-lg border-l-2 border-amber-300 bg-white/[0.06] px-2.5 py-1.5 text-[11px] leading-relaxed text-amber-100">
                      <strong className="text-amber-300">Voix du Conservateur : </strong>
                      <span className="line-clamp-2">{activeKnowledge.aiSynthesis}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Clean Single-Row Bottom Action Bar */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (speaking) {
                        narratorEngine.stop();
                      } else {
                        void narratorEngine.narrateYearOrExhibit({
                          year: activeHologram.year,
                          title: activeHologram.title,
                          summary: activeHologram.description,
                          aiSynthesis: activeKnowledge?.aiSynthesis,
                        });
                      }
                    }}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition ${
                      speaking
                        ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.4)]'
                        : 'border border-amber-300/50 bg-amber-400/20 text-amber-200 hover:bg-amber-400 hover:text-slate-950'
                    }`}
                  >
                    {speaking ? (
                      <Square className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    {speaking ? 'Voix en cours (Stop)' : 'Écouter le Narrateur IA'}
                  </button>

                  {activeHologram.exhibitId ? (
                    <button
                      type="button"
                      onClick={() => openExhibitDetailsModal(activeHologram.exhibitId!)}
                      className="flex items-center gap-1.5 rounded-full border border-[#d4af37]/50 bg-[#fcfaf6] px-3.5 py-1.5 font-semibold text-stone-900 transition hover:bg-amber-100"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-700" />
                      Carte Musée &amp; Anomalie
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        openWallMediaDetailsModal({
                          id: activeHologram.id,
                          title: activeHologram.title,
                          description: activeHologram.description,
                          imageUrl: activeHologram.imageUrl ?? '',
                          sourceName:
                            (activeHologram.sourceName as
                              | 'NASA'
                              | 'Wikipedia'
                              | 'Wikimedia'
                              | 'Archive') || 'Archive',
                          sourceUrl: activeHologram.sourceUrl,
                          year: activeHologram.year,
                        })
                      }
                      className="flex items-center gap-1.5 rounded-full border border-[#d4af37]/50 bg-[#fcfaf6] px-3.5 py-1.5 font-semibold text-stone-900 transition hover:bg-amber-100"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-amber-800" />
                      Ouvrir Carte Musée
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {activeHologram.sourceUrl && (
                    <a
                      href={activeHologram.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-cyan-200 transition hover:bg-white/20"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => projectHologram(null)}
                    className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-slate-200 transition hover:bg-white/25"
                  >
                    <X className="h-3.5 w-3.5" />
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
