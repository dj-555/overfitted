'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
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
      meshRef.current.rotation.y = t * 0.6 * dir;
      meshRef.current.rotation.x = Math.sin(t * 0.4) * 0.22;

      if (glitch && Math.sin(t * 7.5) > 0.92) {
        meshRef.current.position.x = (Math.random() - 0.5) * 0.14;
      } else {
        meshRef.current.position.x = 0;
      }
    }
    if (ringRef.current) {
      const pulse = isNearby ? 1.15 + Math.sin(t * 5) * 0.08 : 1.0;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  const color = isLocked ? '#64748b' : glitch ? '#f43f5e' : exhibit.accentColor;

  return (
    <group position={position}>
      {/* Museum Marble & Glass Pedestal */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.72, 0.92, 0.9, 32]} />
        <meshStandardMaterial color="#0b1120" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Glass Display Case Column */}
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.74, 0.74, 1.3, 24]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.08}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Proximity Capture Floor Ring */}
      <mesh ref={ringRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, isNearby ? 1.32 : 1.15, 48]} />
        <meshBasicMaterial
          color={isNearby ? '#fbbf24' : color}
          transparent
          opacity={isNearby ? 0.95 : 0.45}
        />
      </mesh>

      {/* Overhead Spotlight Beam Cone */}
      <mesh position={[0, 3.6, 0]}>
        <coneGeometry args={[1.25, 3.8, 24, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isNearby || hovered ? 0.11 : 0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Floating 3D Holographic Artifact */}
      <group position={[0, 1.65, 0]}>
        <Float speed={2.2} rotationIntensity={0.2} floatIntensity={0.35}>
          <mesh
            ref={meshRef}
            scale={hovered || isNearby ? 1.22 : 1}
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
            {exhibit.shape === 'icosahedron' && <icosahedronGeometry args={[0.56, 0]} />}
            {exhibit.shape === 'torusKnot' && <torusKnotGeometry args={[0.38, 0.12, 64, 16]} />}
            {exhibit.shape === 'octahedron' && <octahedronGeometry args={[0.58, 0]} />}
            {exhibit.shape === 'helix' && <torusGeometry args={[0.45, 0.14, 16, 48]} />}
            {exhibit.shape === 'prism' && <cylinderGeometry args={[0.46, 0.46, 0.85, 6]} />}

            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={hovered || isNearby ? 1.5 : 0.8}
              wireframe={Boolean(glitch || isLocked)}
              roughness={0.2}
              metalness={0.75}
            />
          </mesh>
        </Float>
      </group>

      {/* Dynamic Museum Plaque + [E] Game Capture Prompt */}
      <Html center position={[0, 2.65, 0]} style={{ pointerEvents: 'none' }}>
        <div
          className={`max-w-[215px] rounded-2xl border px-3 py-1.5 text-center backdrop-blur-md transition ${
            isNearby
              ? 'border-amber-300/75 bg-slate-950/95 shadow-[0_0_24px_rgba(251,191,36,0.35)]'
              : 'border-white/15 bg-slate-950/80'
          }`}
        >
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            {exhibit.year}
            {isLocked ? ' · 🔒 VIP' : glitch ? ' · ⚠ GLITCH' : isCollected ? ' · ✓ CAPTURÉ' : ''}
          </div>
          <div className="line-clamp-2 text-xs font-bold text-slate-100">{exhibit.title}</div>
          {isNearby && (
            <div className="mt-1 rounded-md bg-amber-400 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-slate-950">
              [E] ou Clic · Inspecter {!isCollected ? '(+10 🪙)' : ''}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}
