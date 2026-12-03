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
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  const glitch = MATRIX_GLITCHES.find((g) => g.exhibitId === exhibit.id);
  const isLocked = Boolean(exhibit.vipLocked && !unlocked2046);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!meshRef.current) return;

    const dir = glitch?.visualCue === 'inverted-blueprint' ? -1 : 1;
    meshRef.current.rotation.y = t * 0.55 * dir;
    meshRef.current.rotation.x = Math.sin(t * 0.4) * 0.2;

    // Subtle glitch jitter
    if (glitch && Math.sin(t * 7.5) > 0.92) {
      meshRef.current.position.x = (Math.random() - 0.5) * 0.14;
    } else {
      meshRef.current.position.x = 0;
    }
  });

  const color = isLocked ? '#64748b' : glitch ? '#f43f5e' : exhibit.accentColor;

  return (
    <group position={position}>
      {/* Pedestal Base */}
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[0.9, 1.15, 0.3, 24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, -1.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 0.92, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} />
      </mesh>

      {/* Floating Artifact */}
      <Float speed={2.2} rotationIntensity={0.2} floatIntensity={0.45}>
        <mesh
          ref={meshRef}
          scale={hovered ? 1.2 : 1}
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
          {exhibit.shape === 'icosahedron' && <icosahedronGeometry args={[0.85, 0]} />}
          {exhibit.shape === 'torusKnot' && <torusKnotGeometry args={[0.55, 0.18, 64, 16]} />}
          {exhibit.shape === 'octahedron' && <octahedronGeometry args={[0.85, 0]} />}
          {exhibit.shape === 'helix' && <torusGeometry args={[0.65, 0.2, 16, 48]} />}
          {exhibit.shape === 'prism' && <cylinderGeometry args={[0.7, 0.7, 1.2, 6]} />}

          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? 1.4 : 0.75}
            wireframe={Boolean(glitch || isLocked)}
            roughness={0.25}
            metalness={0.7}
          />
        </mesh>
      </Float>

      {/* Floating Plaque Label */}
      <Html center position={[0, 1.35, 0]} style={{ pointerEvents: 'none' }}>
        <div className="max-w-[190px] rounded-xl border border-white/15 bg-slate-950/80 px-3 py-1.5 text-center backdrop-blur-md">
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            {exhibit.year} {isLocked ? '· 🔒 VIP' : glitch ? '· ⚠ ANOMALIE' : ''}
          </div>
          <div className="line-clamp-2 text-xs font-semibold text-slate-100">{exhibit.title}</div>
        </div>
      </Html>
    </group>
  );
}
