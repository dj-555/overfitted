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
 * Editorial Luxury Museum 3D Projection Stand inside the Sunlit Gallery.
 * - Brushed-gold & marble plinth with subtle emitter rings strictly below the frame.
 * - Pure modern Carrara-alabaster & espresso curatorial placard (zero generic pill-badge clutter,
 *   full-bleed passe-partout artwork, crisp hairline rules, and Prof. Chronos live narration).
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

  const particleGeo = useMemo(() => {
    const count = 64;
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
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.8;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 1.15;
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.6;
      ring3Ref.current.position.y = 0.72 + Math.sin(t * 2.1) * 0.07;
    }
    if (beamRef.current) {
      const pulse = speaking ? 0.24 + Math.sin(t * 10) * 0.05 : 0.16;
      (beamRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    }
    if (particlesRef.current) {
      particlesRef.current.position.y = Math.sin(t * 1.4) * 0.08;
    }
    if (screenGroupRef.current) {
      screenGroupRef.current.position.y = 2.55 + Math.sin(t * 1.8) * 0.03;
      const dx = camera.position.x - screenGroupRef.current.position.x;
      const dz = camera.position.z - screenGroupRef.current.position.z;
      screenGroupRef.current.rotation.y = Math.atan2(dx, dz) * 0.32;
    }
  });

  if (!activeHologram) return null;

  const isOverlayBlocked = Boolean(activeModal || selectedWallMedia);
  const histEvent = getHistoryEventById(activeHologram.id);

  return (
    <group position={[0, 0, -4.2]}>
      {/* Brushed-Gold & Travertine Museum Emitter Plinth */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.78, 0.1, 48]} />
        <meshStandardMaterial color="#1c1917" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[1.36, 1.44, 0.025, 48]} />
        <meshStandardMaterial color="#c59b45" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.92, 1.0, 0.03, 48]} />
        <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={1.1} />
      </mesh>

      {/* Spinning Floor Telemetry Rings */}
      <mesh ref={ring1Ref} position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.12, 1.2, 6]} />
        <meshBasicMaterial color="#c59b45" transparent opacity={0.8} depthWrite={false} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.36, 48]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.75} depthWrite={false} />
      </mesh>
      <mesh ref={ring3Ref} position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.49, 64]} />
        <meshBasicMaterial color="#c59b45" transparent opacity={0.45} depthWrite={false} />
      </mesh>

      {/* Subtle Warm Gold Light Cone Strictly Below the Frame */}
      <mesh ref={beamRef} position={[0, 0.72, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[2.2, 1.2, 48, 1, true]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.16}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Perimeter Gold Dust Sparkles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial size={0.05} color="#fbbf24" transparent opacity={0.8} depthWrite={false} />
      </points>

      {/* Floating 3D Architectural Brushed-Gold Frame + Luxury Museum Placard */}
      <group ref={screenGroupRef} position={[0, 2.55, 0]}>
        <mesh position={[0, 0, -0.05]} castShadow>
          <boxGeometry args={[5.42, 3.16, 0.08]} />
          <meshStandardMaterial color="#c59b45" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, -0.005]}>
          <planeGeometry args={[5.24, 3.0]} />
          <meshBasicMaterial color="#f6f0e4" />
        </mesh>

        {!isOverlayBlocked && (
          <Html center position={[0, 0, 0.06]} zIndexRange={[28, 0]}>
            <div
              className="pointer-events-auto relative w-[min(92vw,760px)] overflow-hidden rounded-[22px] border border-[#b48a3e]/80 bg-gradient-to-br from-[#fdfbf7] via-[#f7f1e5] to-[#ede3d2] p-5 text-[#191410] shadow-[0_30px_90px_rgba(18,12,8,0.42),0_0_0_1px_rgba(180,138,62,0.22)] sm:p-6"
              style={{ fontFamily: 'var(--font-poppins)' }}
            >
              {/* Subtle Architectural Inner Hairline Frame */}
              <div className="pointer-events-none absolute inset-2.5 rounded-[14px] border border-[#b48a3e]/25" />

              {/* Editorial Typographic Header — Zero Clunky Pill Badges */}
              <div className="relative flex items-center justify-between gap-4 border-b border-[#b48a3e]/30 pb-3">
                <div className="flex min-w-0 items-center gap-3">
                  <ProfessorAvatar size={38} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a621c]">
                      <span>Archive {activeHologram.year}</span>
                      <span className="text-[#c59b45]">•</span>
                      <span className="truncate">{activeHologram.sourceName}</span>
                      {speaking && (
                        <>
                          <span className="text-[#c59b45]">•</span>
                          <span className="inline-flex items-center gap-1.5 text-[#7f1d1d]">
                            <span className="inline-flex h-2.5 items-end gap-0.5">
                              <span className="animate-voice-bar h-2.5 w-0.5 bg-[#991b1b]" />
                              <span
                                className="animate-voice-bar h-1.5 w-0.5 bg-[#991b1b]"
                                style={{ animationDelay: '0.15s' }}
                              />
                              <span
                                className="animate-voice-bar h-2.5 w-0.5 bg-[#991b1b]"
                                style={{ animationDelay: '0.3s' }}
                              />
                            </span>
                            Prof. Chronos en direct
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => projectHologram(null)}
                  aria-label="Fermer la fiche"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#b48a3e]/40 bg-[#1c1613]/5 text-[#1c1613] transition hover:bg-[#1c1613] hover:text-[#fdfbf7]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Main 12-Column Editorial Layout: Full-Bleed Passe-Partout Photo + Curatorial Text */}
              <div className="relative mt-4 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-12">
                {/* Left: Clean Museum Passe-Partout Frame with Zero Black Letterbox Bars */}
                <div className="sm:col-span-5">
                  <div className="h-full rounded-2xl border border-[#b48a3e]/55 bg-[#e8dfd0] p-2 shadow-inner">
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#191410] sm:h-full sm:min-h-[210px]">
                      <MuseumSafeImage
                        src={activeHologram.imageUrl}
                        alt={activeHologram.title}
                        year={activeHologram.year}
                        sourceName={activeHologram.sourceName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Editorial Typography & Key Metrics */}
                <div className="flex flex-col justify-between gap-3 sm:col-span-7">
                  <div>
                    <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-[#191410] sm:text-[22px]">
                      {activeHologram.title}
                    </h3>
                    {activeHologram.subtitle && (
                      <p className="mt-1 text-xs font-semibold text-[#85581a]">
                        {activeHologram.subtitle}
                      </p>
                    )}
                    <p className="mt-2.5 line-clamp-4 text-[13px] leading-relaxed text-[#352b23]">
                      {activeHologram.description}
                    </p>
                  </div>

                  {histEvent && histEvent.keyFacts.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 border-t border-[#b48a3e]/25 pt-2.5">
                      {histEvent.keyFacts.slice(0, 4).map((kf) => (
                        <div key={kf.label} className="border-l-2 border-[#b48a3e]/60 pl-2.5">
                          <div className="font-mono-tech text-[9px] font-bold uppercase tracking-wider text-[#8a621c]">
                            {kf.label}
                          </div>
                          <div className="truncate text-xs font-bold text-[#191410]">{kf.value}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    activeKnowledge?.aiSynthesis && (
                      <div className="border-l-2 border-[#b48a3e] bg-[#ebe2d1]/70 px-3 py-2 text-[11px] leading-relaxed text-[#3a2e24]">
                        <span className="font-bold text-[#7c5318]">Note du Conservateur — </span>
                        <span className="line-clamp-2">{activeKnowledge.aiSynthesis}</span>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Clean Architectural Action Footer */}
              <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#b48a3e]/30 pt-3.5 text-xs">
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
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-semibold transition ${
                      speaking
                        ? 'bg-[#7f1d1d] text-white hover:bg-[#991b1b]'
                        : 'bg-[#1c1613] text-[#fef3c7] hover:bg-[#2d241f]'
                    }`}
                  >
                    {speaking ? (
                      <Square className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#fbbf24]" />
                    )}
                    {speaking ? 'Arrêter Prof. Chronos' : 'Écouter Prof. Chronos'}
                  </button>

                  {activeHologram.exhibitId ? (
                    <button
                      type="button"
                      onClick={() => openExhibitDetailsModal(activeHologram.exhibitId!)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#b48a3e]/60 bg-white/80 px-3.5 py-2 font-semibold text-[#191410] transition hover:bg-[#efe6d2]"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 text-[#7f1d1d]" />
                      Dossier Complet &amp; Anomalie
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
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#b48a3e]/60 bg-white/80 px-3.5 py-2 font-semibold text-[#191410] transition hover:bg-[#efe6d2]"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-[#8a621c]" />
                      Dossier Complet
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {activeHologram.sourceUrl && (
                    <a
                      href={activeHologram.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#b48a3e]/40 px-3 py-2 font-mono-tech text-[11px] font-bold text-[#7f1d1d] transition hover:bg-[#efe6d2]"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => projectHologram(null)}
                    className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white/60 px-3 py-2 font-medium text-stone-700 transition hover:bg-white"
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
