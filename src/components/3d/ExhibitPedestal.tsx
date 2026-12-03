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

  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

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
    if (ringRef.current) {
      const pulse = isNearby ? 1.12 + Math.sin(t * 5) * 0.06 : 1.0;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  const color = isLocked ? '#64748b' : glitch ? '#f43f5e' : exhibit.accentColor;

  return (
    <group position={position}>
      {/* Sleek Obsidian Pedestal Plinth */}
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.68, 0.82, 0.96, 36]} />
        <meshStandardMaterial color="#0b101b" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.97, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.56, 0.68, 36]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} />
      </mesh>

      {/* Subtle Glass Vitrine */}
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[0.66, 0.66, 1.18, 28]} />
        <meshStandardMaterial
          color="#e2e8f0"
          transparent
          opacity={0.06}
          metalness={0.95}
          roughness={0.08}
        />
      </mesh>

      {/* Proximity Floor Ring */}
      <mesh ref={ringRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.98, isNearby ? 1.24 : 1.06, 48]} />
        <meshBasicMaterial
          color={isNearby ? '#fbbf24' : color}
          transparent
          opacity={isNearby ? 0.95 : 0.35}
        />
      </mesh>

      {/* Floating Artifact Sculpture */}
      <group position={[0, 1.62, 0]}>
        <Float speed={2} rotationIntensity={0.18} floatIntensity={0.3}>
          <mesh
            ref={meshRef}
            scale={hovered || isNearby ? 1.2 : 1}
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
            {exhibit.shape === 'icosahedron' && <icosahedronGeometry args={[0.52, 0]} />}
            {exhibit.shape === 'torusKnot' && <torusKnotGeometry args={[0.36, 0.11, 64, 16]} />}
            {exhibit.shape === 'octahedron' && <octahedronGeometry args={[0.54, 0]} />}
            {exhibit.shape === 'helix' && <torusGeometry args={[0.42, 0.13, 16, 48]} />}
            {exhibit.shape === 'prism' && <cylinderGeometry args={[0.42, 0.42, 0.8, 6]} />}

            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={hovered || isNearby ? 1.3 : 0.65}
              wireframe={Boolean(glitch || isLocked)}
              roughness={0.18}
              metalness={0.82}
            />
          </mesh>
        </Float>
      </group>

      {/* Clean Minimal Plaque */}
      <Html center position={[0, 2.55, 0]} style={{ pointerEvents: 'none' }}>
        <div
          className={`max-w-[205px] rounded-xl border px-3 py-1.5 text-center backdrop-blur-xl transition ${
            isNearby
              ? 'border-amber-300/80 bg-[#070a14]/95 shadow-[0_0_25px_rgba(251,191,36,0.35)]'
              : 'border-white/12 bg-[#070a14]/80'
          }`}
        >
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            {exhibit.year}
            {isLocked ? ' · 🔒 VIP' : glitch ? ' · ⚠ GLITCH' : isCollected ? ' · ✓ CAPTURÉ' : ''}
          </div>
          <div className="line-clamp-2 text-xs font-semibold text-slate-100">{exhibit.title}</div>
          {isNearby && (
            <div className="mt-1 rounded bg-amber-400 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-slate-950">
              [E] Inspecter {!isCollected ? '(+10 🪙)' : ''}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}
