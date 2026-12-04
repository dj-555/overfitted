'use client';

import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { GraduationCap, Square, Volume2 } from 'lucide-react';
import { getChamberMeta, getExhibitsForYear } from '@/lib/catalog';
import { narratorEngine, type NarratorState } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';

/**
 * "Professeur Chronos" — 3D Articulated Speaking Museum Professor & Historian.
 * - Stands in the 3D museum room like a real teacher/curator lecturing in front of a class.
 * - Features lip-sync jaw/mouth animation driven by speech syllables, blinking eyelids,
 *   gold-rimmed professor glasses, expressive left-hand classroom gestures, and a right-hand
 *   telescopic brass pointer aimed directly at the 3D Hologram Board while speaking!
 */
export function CuratorTeacher3D() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const activeHologram = useMuseumStore((s) => s.activeHologram);
  const activeHistorySlot = useMuseumStore((s) => s.activeHistorySlot);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const activeModal = useMuseumStore((s) => s.activeModal);
  const selectedWallMedia = useMuseumStore((s) => s.selectedWallMedia);
  const projectHologram = useMuseumStore((s) => s.projectHologram);

  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const jawRef = useRef<THREE.Mesh>(null);
  const upperLipRef = useRef<THREE.Mesh>(null);
  const eyelidLRef = useRef<THREE.Mesh>(null);
  const eyelidRRef = useRef<THREE.Mesh>(null);
  const browLRef = useRef<THREE.Mesh>(null);
  const browRRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const laserBeamRef = useRef<THREE.Mesh>(null);
  const floorHaloRef = useRef<THREE.Mesh>(null);

  const [hovered, setHovered] = useState(false);
  const [hasIntroduced, setHasIntroduced] = useState(false);
  const [speech, setSpeech] = useState<NarratorState>(() => narratorEngine.getState());
  const energyRef = useRef(0);

  useEffect(() => {
    return narratorEngine.subscribe((_speaking, _text, state) => {
      energyRef.current = state.energy;
      setSpeech(state);
    });
  }, []);

  const introduceSelf = () => {
    if (speech.speaking) {
      narratorEngine.stop();
      return;
    }
    const wingLabel =
      viewMode === 'wing-explorer'
        ? "l'Aile Explorateurs dans le désert du Namib en 2018"
        : viewMode === 'wing-ocean'
          ? "l'Aile Océan dédiée à Surfrider Foundation en 2020"
          : `la galerie de l'année ${activeYear}`;
    setHasIntroduced(true);
    narratorEngine.speak(
      `Bonjour et bienvenue ! Je suis le Professeur Chronos, votre conservateur et guide à travers le ChronoMusée 2046. Nous sommes actuellement dans ${wingLabel}. Cliquez sur n'importe quel tableau mural ou piédestal, et je vous raconterai l'histoire de chaque découverte !`
    );
  };

  const handleStartLecture = () => {
    if (speech.speaking) {
      narratorEngine.stop();
      return;
    }

    if (activeHologram) {
      void narratorEngine.narrateYearOrExhibit({
        year: activeHologram.year,
        title: activeHologram.title,
        summary: activeHologram.description,
        aiSynthesis: activeKnowledge?.aiSynthesis,
      });
      return;
    }

    // Start a full 3D classroom lecture on this room's flagship exhibit!
    const wing =
      viewMode === 'wing-explorer' ? 'explorer' : viewMode === 'wing-ocean' ? 'ocean' : 'main';
    const roomExhibits =
      wing === 'main'
        ? getExhibitsForYear(activeYear, exhibits)
        : exhibits.filter((e) => e.wing === wing);
    const leadExhibit = roomExhibits[0];
    const leadMedia = activeKnowledge?.media?.[0];
    const meta = getChamberMeta(activeYear);

    projectHologram({
      id: leadExhibit?.id ?? `lecture-${activeYear}`,
      year: activeYear,
      title: leadExhibit?.title ?? meta.planetName,
      subtitle: leadExhibit?.subtitle ?? meta.breakthrough,
      description: leadExhibit?.summary ?? meta.breakthrough,
      imageUrl: leadExhibit?.imageUrl ?? leadMedia?.imageUrl,
      sourceName: leadExhibit?.sourceName ?? leadMedia?.sourceName ?? 'Archive ChronoMusée',
      sourceUrl: leadMedia?.sourceUrl,
      exhibitId: leadExhibit?.id,
    });
  };

  const handleTeacherClick = () => {
    if (speech.speaking) {
      narratorEngine.stop();
      return;
    }
    if (!activeHologram && !hasIntroduced) {
      introduceSelf();
      return;
    }
    handleStartLecture();
  };

  useFrame(({ clock, camera }, delta) => {
    const t = clock.getElapsedTime();
    const isTeaching = Boolean(activeHologram || speech.speaking);
    const isSpeakingNow = speech.speaking;

    // Smoothly walk Prof. Chronos beside the selected Wall Frame or 3D Projection Board when teaching
    if (rootRef.current) {
      const slotZ = activeHistorySlot ? ([6.4, 0.0, -6.4][activeHistorySlot - 1] ?? -3.65) : -3.65;
      const targetX = activeHistorySlot ? -6.6 : activeHologram ? -3.45 : -2.65;
      const targetZ = activeHistorySlot ? slotZ - 1.25 : activeHologram ? -3.65 : -5.6;
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetX,
        Math.min(1, delta * 3.8)
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        targetZ,
        Math.min(1, delta * 3.8)
      );

      const dx = camera.position.x - rootRef.current.position.x;
      const dz = camera.position.z - rootRef.current.position.z;
      const faceVisitorYaw = Math.atan2(dx, dz);
      // Angle slightly between the class (visitor) and the 3D board when teaching
      const targetYaw = activeHologram ? faceVisitorYaw * 0.55 + 0.36 : faceVisitorYaw * 0.65;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetYaw,
        Math.min(1, delta * 5)
      );
    }

    // Subtle breathing & weight shift
    if (torsoRef.current) {
      torsoRef.current.position.y = 0.88 + Math.sin(t * 2.1) * 0.012;
      torsoRef.current.rotation.z = isSpeakingNow ? Math.sin(t * 2.7) * 0.035 : 0;
    }

    // Expressive professor head nods: alternates looking at the board and looking at the student!
    if (headRef.current) {
      const glanceBoard =
        isTeaching && Math.sin(t * 1.15) > 0.35 ? 0.34 : Math.sin(t * 0.9) * 0.08;
      const nod = isSpeakingNow
        ? Math.sin(t * 6.8) * 0.055 + Math.sin(t * 2.9) * 0.035
        : Math.sin(t * 1.5) * 0.02;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, glanceBoard, 0.12);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, nod, 0.18);
    }

    // Realistic multi-syllable lip-sync jaw & mouth aperture
    if (jawRef.current && upperLipRef.current) {
      const syllableWave =
        Math.abs(Math.sin(t * 15.5)) * 0.55 +
        Math.abs(Math.sin(t * 23.0 + 0.8)) * 0.3 +
        energyRef.current * 0.35;
      const openAmount = isSpeakingNow ? THREE.MathUtils.clamp(syllableWave, 0.08, 1.0) : 0.04;

      jawRef.current.scale.y = THREE.MathUtils.lerp(jawRef.current.scale.y, 0.25 + openAmount * 1.45, 0.35);
      jawRef.current.scale.x = THREE.MathUtils.lerp(
        jawRef.current.scale.x,
        0.85 + Math.sin(t * 11) * (isSpeakingNow ? 0.18 : 0),
        0.3
      );
      upperLipRef.current.position.y = 0.205 + (isSpeakingNow ? openAmount * 0.006 : 0);
    }

    // Natural eye blinking every ~3.4 seconds + expressive eyebrows
    const blinkCycle = t % 3.4;
    const isBlinking = blinkCycle > 3.24 && blinkCycle < 3.38;
    const lidScale = isBlinking ? 1.0 : 0.08;
    if (eyelidLRef.current) eyelidLRef.current.scale.y = lidScale;
    if (eyelidRRef.current) eyelidRRef.current.scale.y = lidScale;

    const browLift = isSpeakingNow ? 0.298 + Math.sin(t * 5.2) * 0.009 : 0.292;
    if (browLRef.current) browLRef.current.position.y = browLift;
    if (browRRef.current) browRRef.current.position.y = browLift;

    // Left Arm: Expressive professorial hand gestures toward the class
    if (leftArmRef.current && leftForearmRef.current) {
      const lPitch = isSpeakingNow ? -0.58 + Math.sin(t * 3.8) * 0.22 : -0.14;
      const lRoll = isSpeakingNow ? 0.26 + Math.cos(t * 2.9) * 0.12 : 0.12;
      const lElbow = isSpeakingNow ? -0.75 + Math.sin(t * 4.6) * 0.2 : -0.22;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lPitch, 0.14);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lRoll, 0.14);
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftForearmRef.current.rotation.x,
        lElbow,
        0.16
      );
    }

    // Right Arm: Lifts brass pointer baton toward the 3D Projection Board!
    if (rightArmRef.current && rightForearmRef.current) {
      const pointingBoard = Boolean(activeHologram);
      const rPitch = pointingBoard
        ? -0.95 + Math.sin(t * 2.1) * 0.14
        : isSpeakingNow
          ? -0.62 + Math.cos(t * 3.4) * 0.2
          : -0.16;
      const rYaw = pointingBoard ? -0.52 + Math.sin(t * 1.4) * 0.1 : -0.1;
      const rElbow = pointingBoard ? -0.42 + Math.sin(t * 2.6) * 0.12 : -0.25;

      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rPitch, 0.14);
      rightArmRef.current.rotation.y = THREE.MathUtils.lerp(rightArmRef.current.rotation.y, rYaw, 0.14);
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightForearmRef.current.rotation.x,
        rElbow,
        0.16
      );
    }

    if (laserBeamRef.current) {
      laserBeamRef.current.visible = Boolean(activeHologram && isSpeakingNow);
    }

    if (floorHaloRef.current) {
      const s = isSpeakingNow ? 1.08 + Math.sin(t * 7) * 0.06 : 1.0;
      floorHaloRef.current.scale.set(s, s, 1);
    }
  });

  const hideSpeechUi = Boolean(activeModal || selectedWallMedia);

  return (
    <group
      ref={rootRef}
      position={[-2.65, 0, -5.6]}
      onClick={(e) => {
        e.stopPropagation();
        handleTeacherClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Brushed-Gold & Marble Professor Podium Disc */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[0.58, 0.66, 0.06, 36]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.35} />
      </mesh>
      <mesh
        ref={floorHaloRef}
        position={[0, 0.065, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.52, 0.6, 40]} />
        <meshBasicMaterial
          color={speech.speaking ? '#fbbf24' : hovered ? '#38bdf8' : '#b48a3e'}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Left & Right Tailored Trousers + Oxford Dress Shoes */}
      <group position={[-0.13, 0.06, 0]}>
        <mesh position={[0, 0.39, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.072, 0.76, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.04, 0.05]} castShadow>
          <boxGeometry args={[0.14, 0.08, 0.25]} />
          <meshStandardMaterial color="#1c1410" roughness={0.35} />
        </mesh>
      </group>
      <group position={[0.13, 0.06, 0]}>
        <mesh position={[0, 0.39, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.072, 0.76, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.04, 0.05]} castShadow>
          <boxGeometry args={[0.14, 0.08, 0.25]} />
          <meshStandardMaterial color="#1c1410" roughness={0.35} />
        </mesh>
      </group>

      {/* Articulated Upper Body: Curatorial Velvet Blazer, Shirt, Tie, Arms & Head */}
      <group ref={torsoRef} position={[0, 0.88, 0]}>
        {/* Tailored Navy-Charcoal Museum Professor Blazer */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.2, 0.62, 20]} />
          <meshStandardMaterial color="#172554" roughness={0.55} />
        </mesh>
        {/* Crisp Ivory Dress Shirt Plastron */}
        <mesh position={[0, 0.34, 0.185]}>
          <boxGeometry args={[0.16, 0.42, 0.06]} />
          <meshStandardMaterial color="#faf8f5" roughness={0.4} />
        </mesh>
        {/* Royal Burgundy Silk Tie */}
        <mesh position={[0, 0.31, 0.22]}>
          <boxGeometry args={[0.052, 0.34, 0.02]} />
          <meshStandardMaterial color="#991b1b" roughness={0.4} />
        </mesh>
        {/* Brushed-Gold ChronoMusée Curator Lapel Pin */}
        <mesh position={[-0.12, 0.44, 0.2]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.18} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.63, 0]}>
          <cylinderGeometry args={[0.075, 0.085, 0.12, 16]} />
          <meshStandardMaterial color="#e8b89a" roughness={0.55} />
        </mesh>

        {/* Expressive Sculpted Head */}
        <group ref={headRef} position={[0, 0.68, 0]}>
          {/* Cranium & Face */}
          <mesh position={[0, 0.24, 0]} castShadow>
            <sphereGeometry args={[0.2, 28, 28]} />
            <meshStandardMaterial color="#eec1a4" roughness={0.5} />
          </mesh>

          {/* Silver-Pepper Swept Professor Hair */}
          <mesh position={[0, 0.31, -0.02]} castShadow>
            <sphereGeometry args={[0.208, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.41, 0.08]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.28, 0.06, 0.14]} />
            <meshStandardMaterial color="#64748b" roughness={0.65} />
          </mesh>

          {/* Nose */}
          <mesh position={[0, 0.24, 0.2]}>
            <coneGeometry args={[0.026, 0.07, 12]} />
            <meshStandardMaterial color="#e2b091" roughness={0.5} />
          </mesh>

          {/* Expressive Eyes + Blinking Eyelids */}
          <group position={[-0.068, 0.265, 0.178]}>
            <mesh>
              <sphereGeometry args={[0.024, 14, 14]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <sphereGeometry args={[0.012, 12, 12]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <mesh ref={eyelidLRef} position={[0, 0.004, 0.02]}>
              <boxGeometry args={[0.052, 0.048, 0.012]} />
              <meshStandardMaterial color="#e2b091" />
            </mesh>
          </group>

          <group position={[0.068, 0.265, 0.178]}>
            <mesh>
              <sphereGeometry args={[0.024, 14, 14]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <sphereGeometry args={[0.012, 12, 12]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <mesh ref={eyelidRRef} position={[0, 0.004, 0.02]}>
              <boxGeometry args={[0.052, 0.048, 0.012]} />
              <meshStandardMaterial color="#e2b091" />
            </mesh>
          </group>

          {/* Animated Eyebrows */}
          <mesh ref={browLRef} position={[-0.068, 0.295, 0.19]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.058, 0.014, 0.015]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh ref={browRRef} position={[0.068, 0.295, 0.19]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.058, 0.014, 0.015]} />
            <meshStandardMaterial color="#334155" />
          </mesh>

          {/* Gold-Rimmed Professor Glasses */}
          <mesh position={[-0.068, 0.265, 0.202]}>
            <torusGeometry args={[0.038, 0.0045, 10, 24]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.068, 0.265, 0.202]}>
            <torusGeometry args={[0.038, 0.0045, 10, 24]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.268, 0.204]}>
            <boxGeometry args={[0.058, 0.006, 0.006]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>

          {/* Neat Mustache + Lip-Sync Animated Mouth Cavity */}
          <mesh ref={upperLipRef} position={[0, 0.205, 0.195]}>
            <boxGeometry args={[0.085, 0.018, 0.02]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          <mesh ref={jawRef} position={[0, 0.175, 0.19]}>
            <boxGeometry args={[0.068, 0.036, 0.024]} />
            <meshBasicMaterial color="#7f1d1d" />
          </mesh>
        </group>

        {/* Left Arm (Expressive Teaching Gestures) */}
        <group ref={leftArmRef} position={[-0.27, 0.52, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.062, 0.052, 0.3, 14]} />
            <meshStandardMaterial color="#172554" roughness={0.55} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.28, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.042, 0.26, 14]} />
              <meshStandardMaterial color="#172554" roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.28, 0]}>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color="#eec1a4" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Right Arm (Holds Brushed-Gold Teacher Pointer Aimed at 3D Board!) */}
        <group ref={rightArmRef} position={[0.27, 0.52, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.062, 0.052, 0.3, 14]} />
            <meshStandardMaterial color="#172554" roughness={0.55} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.28, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.042, 0.26, 14]} />
              <meshStandardMaterial color="#172554" roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.28, 0]}>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color="#eec1a4" roughness={0.5} />
            </mesh>
            {/* Telescopic Gold Museum Teacher Baton */}
            <mesh position={[0.14, -0.34, 0.22]} rotation={[Math.PI / 3, 0, -0.45]}>
              <cylinderGeometry args={[0.008, 0.014, 0.62, 10]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.95} roughness={0.15} />
            </mesh>
            {/* Soft Laser Pointer Ray Toward Hologram Board When Speaking */}
            <mesh
              ref={laserBeamRef}
              visible={false}
              position={[0.48, -0.46, 0.68]}
              rotation={[Math.PI / 3, 0, -0.45]}
            >
              <cylinderGeometry args={[0.004, 0.012, 1.4, 8]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Classroom Live Subtitle / Teacher Call-to-Action Badge */}
      {!hideSpeechUi && (
        <Html center position={[0, 2.08, 0]} zIndexRange={[25, 0]}>
          {speech.speaking ? (
            <button
              type="button"
              onClick={handleTeacherClick}
              className="pointer-events-auto max-w-[270px] rounded-2xl border-2 border-[#d4af37] bg-[#1c1613]/95 px-3.5 py-2 text-left text-[#faf6ef] shadow-[0_14px_40px_rgba(0,0,0,0.6)] transition hover:bg-[#29201b]"
            >
              <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] font-bold uppercase text-[#fbbf24]">
                <span className="flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Prof. Chronos · En cours
                </span>
                <Square className="h-2.5 w-2.5 fill-current text-rose-400" />
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#f5efe6]">
                « {speech.currentExcerpt || 'Explication historique en direct...'} »
              </p>
            </button>
          ) : (
            !activeHologram && (
              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={introduceSelf}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#c59b45]/80 bg-[#1c1613]/95 px-3.5 py-1.5 text-xs font-bold text-[#fef3c7] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#2d241f]"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-[#fbbf24]" />
                  Me présenter
                </button>
                <button
                  type="button"
                  onClick={handleStartLecture}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#c59b45]/75 bg-[#fcfaf6]/95 px-3.5 py-1.5 text-xs font-bold text-[#1c1613] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#fef3c7]"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#92400e]" />
                  Lancer le cours
                </button>
              </div>
            )
          )}
        </Html>
      )}
    </group>
  );
}
