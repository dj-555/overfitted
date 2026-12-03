'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import type * as THREE from 'three';
import type { ExhibitArtifact } from '@/types/museum';
import { MATRIX_GLITCHES } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

interface ExhibitPedestalProps {
  exhibit: ExhibitArtifact;
  position: [number, number, number];
}

export function ExhibitPedestal({ exhibit, position }: ExhibitPedestalProps) {
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const nearbyExhibitId = useMuseumStore((s) => s.nearbyExhibitId);
  const collectedExhibitIds = useMuseumStore((s) => s.collectedExhibitIds);
  const hidePlaque = useMuseumStore((s) =>
    Boolean(s.activeHologram || s.activeModal || s.selectedWallMedia)
  );

  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  const glitch = MATRIX_GLITCHES.find((g) => g.exhibitId === exhibit.id);
  const isLocked = Boolean(exhibit.vipLocked && !unlocked2046);
  const isNearby = nearbyExhibitId === exhibit.id;
  const isCollected = collectedExhibitIds.includes(exhibit.id);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
      const dir = glitch?.visualCue === 'inverted-blueprint' ? -1 : 1;
      meshRef.current.rotation.y = t * 0.55 * dir;
      meshRef.current.rotation.x = Math.sin(t * 0.4) * 0.18;

      if (glitch && Math.sin(t * 7.5) > 0.92) {
        meshRef.current.position.x = (Math.random() - 0.5) * 0.12;
      } else {
        meshRef.current.position.x = 0;
      }
    }
  });

  const color = isLocked ? '#64748b' : glitch ? '#e11d48' : exhibit.accentColor;

  return (
    <group position={position}>
      {/* Classical White Museum Marble Plinth */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 1.04, 0.92]} />
        <meshStandardMaterial color="#f5f2ed" roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.08, 0.12, 1.08]} />
        <meshStandardMaterial color="#e5e0d8" roughness={0.45} />
      </mesh>

      {/* Proximity Floor Ring */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, isNearby ? 1.15 : 1.0, 48]} />
        <meshBasicMaterial
          color={isNearby ? '#d97706' : '#ffffff'}
          transparent
          opacity={isNearby ? 0.9 : 0.4}
        />
      </mesh>

      {/* Floating Artifact Sculpture */}
      <group position={[0, 1.65, 0]}>
        <Float speed={2} rotationIntensity={0.18} floatIntensity={0.28}>
          <mesh
            ref={meshRef}
            castShadow
            scale={hovered || isNearby ? 1.18 : 1}
            onClick={(e) => {
              e.stopPropagation();
              selectExhibit(exhibit.id);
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
            {exhibit.shape === 'icosahedron' && <icosahedronGeometry args={[0.48, 0]} />}
            {exhibit.shape === 'torusKnot' && <torusKnotGeometry args={[0.32, 0.1, 64, 16]} />}
            {exhibit.shape === 'octahedron' && <octahedronGeometry args={[0.5, 0]} />}
            {exhibit.shape === 'helix' && <torusGeometry args={[0.38, 0.12, 16, 48]} />}
            {exhibit.shape === 'prism' && <cylinderGeometry args={[0.38, 0.38, 0.72, 6]} />}

            <meshStandardMaterial
              color={color}
              roughness={0.2}
              metalness={0.78}
              wireframe={Boolean(glitch || isLocked)}
            />
          </mesh>
        </Float>
      </group>

      {/* Clean Gallery Plaque (auto-hidden when 3D Hologram or Modal is open so zero DOM overlap!) */}
      {!hidePlaque && (
        <Html center position={[0, 2.48, 0]} style={{ pointerEvents: 'none' }}>
          <div
            className={`max-w-[195px] rounded-xl border px-3 py-1.5 text-center shadow-lg backdrop-blur-md transition ${
              isNearby
                ? 'border-amber-400 bg-slate-950/95 text-white'
                : 'border-amber-900/20 bg-[#fcfaf6]/95 text-stone-900'
            }`}
          >
            <div
              className={`font-mono-tech text-[10px] uppercase tracking-wider ${
                isNearby ? 'text-amber-300' : 'text-amber-800'
              }`}
            >
              {exhibit.year}
              {isLocked ? ' · 🔒 VIP' : glitch ? ' · ⚠ GLITCH' : isCollected ? ' · ✓ CAPTURÉ' : ''}
            </div>
            <div className="line-clamp-2 text-xs font-semibold">{exhibit.title}</div>
            {isNearby && (
              <div className="mt-1 rounded bg-amber-400 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-slate-950">
                [E] Inspecter {!isCollected ? '(+10 🪙)' : ''}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
