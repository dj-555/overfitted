'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ExhibitPedestal } from './ExhibitPedestal';

export function WingOcean() {
  const exhibits = useMuseumStore((s) => s.exhibits);
  const waveRef = useRef<THREE.Mesh>(null);

  const oceanExhibits = useMemo(
    () => exhibits.filter((e) => e.wing === 'ocean'),
    [exhibits]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waveRef.current) {
      waveRef.current.position.y = -1.55 + Math.sin(t * 1.4) * 0.12;
      waveRef.current.rotation.z = Math.sin(t * 0.5) * 0.03;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 8, 2]} intensity={2.5} color="#06b6d4" />

      {/* Bioluminescent Wave Grid */}
      <mesh ref={waveRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 0]}>
        <planeGeometry args={[32, 32, 24, 24]} />
        <meshBasicMaterial color="#06b6d4" wireframe transparent opacity={0.28} />
      </mesh>

      <Html center position={[0, 5.2, -3]} style={{ pointerEvents: 'none' }}>
        <div className="rounded-xl border border-cyan-400/30 bg-slate-950/80 px-4 py-2 text-center backdrop-blur">
          <div className="font-mono-tech text-[11px] uppercase tracking-widest text-cyan-400">
            Aile III · Sujet 2020 (Surfrider Foundation)
          </div>
          <div className="font-display text-sm font-bold text-white">
            Salle Océan & Surfeurs Citoyens
          </div>
        </div>
      </Html>

      {oceanExhibits.map((ex, idx) => (
        <ExhibitPedestal
          key={ex.id}
          exhibit={ex}
          position={[(idx - 0.5) * 5.2, 0, -2.5]}
        />
      ))}
    </group>
  );
}
