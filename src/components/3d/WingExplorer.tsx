'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ExhibitPedestal } from './ExhibitPedestal';

export function WingExplorer() {
  const exhibits = useMuseumStore((s) => s.exhibits);
  const roverRef = useRef<THREE.Mesh>(null);

  const explorerExhibits = useMemo(
    () => exhibits.filter((e) => e.wing === 'explorer'),
    [exhibits]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (roverRef.current) {
      roverRef.current.position.x = Math.cos(t * 0.45) * 4.5;
      roverRef.current.position.z = Math.sin(t * 0.45) * 4.5;
      roverRef.current.rotation.y = -t * 0.45;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 8, 2]} intensity={2.5} color="#f59e0b" />

      {/* Namib Solar Dome */}
      <gridHelper args={[32, 28, '#f59e0b', '#291a05']} position={[0, -1.5, 0]} />
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[14, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshBasicMaterial color="#f59e0b" wireframe transparent opacity={0.14} />
      </mesh>

      {/* Orbiting Miniature QrX16 Rover */}
      <mesh ref={roverRef} position={[4.5, -1.1, 0]}>
        <boxGeometry args={[0.9, 0.45, 1.3]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.6} roughness={0.3} />
      </mesh>

      <Html center position={[0, 5.2, -3]} style={{ pointerEvents: 'none' }}>
        <div className="rounded-xl border border-amber-400/30 bg-slate-950/80 px-4 py-2 text-center backdrop-blur">
          <div className="font-mono-tech text-[11px] uppercase tracking-widest text-amber-400">
            Aile II · Sujet 2018 (Stéphane Lévin)
          </div>
          <div className="font-display text-sm font-bold text-white">
            Salle des Explorateurs Extrêmes — Namib
          </div>
        </div>
      </Html>

      {explorerExhibits.map((ex, idx) => (
        <ExhibitPedestal
          key={ex.id}
          exhibit={ex}
          position={[(idx - 0.5) * 5.2, 0, -2.5]}
        />
      ))}
    </group>
  );
}
