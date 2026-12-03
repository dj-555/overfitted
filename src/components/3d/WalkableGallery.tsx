'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { getChamberMeta, getEraForYear, getExhibitsForYear } from '@/lib/catalog';
import { earthFragmentShader, earthVertexShader } from '@/shaders/earth.glsl';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ExhibitPedestal } from './ExhibitPedestal';
import { HolographicWallScreen } from './HolographicWallScreen';
import { PlayerController } from './PlayerController';

export function WalkableGallery() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);

  const centerGlobeRef = useRef<THREE.Mesh>(null);
  const globeMatRef = useRef<THREE.ShaderMaterial>(null);
  const roverRef = useRef<THREE.Mesh>(null);

  const wing =
    viewMode === 'wing-explorer' ? 'explorer' : viewMode === 'wing-ocean' ? 'ocean' : 'main';

  const era = getEraForYear(activeYear);
  const chamberMeta = getChamberMeta(activeYear);

  const accentColor =
    wing === 'explorer'
      ? '#f59e0b'
      : wing === 'ocean'
        ? '#06b6d4'
        : chamberMeta.accentColor;

  const activeExhibits = useMemo(() => {
    if (wing === 'explorer') return exhibits.filter((e) => e.wing === 'explorer');
    if (wing === 'ocean') return exhibits.filter((e) => e.wing === 'ocean');
    return getExhibitsForYear(activeYear, exhibits);
  }, [wing, activeYear, exhibits]);

  // Place pedestals in an open walkable arc so the visitor can stroll freely
  const pedestals = useMemo(() => {
    const count = activeExhibits.length;
    return activeExhibits.map((ex, idx) => {
      const angle =
        count === 1 ? 0 : ((idx / (count - 1)) - 0.5) * Math.PI * 0.95;
      const r = 6.8;
      const x = Math.sin(angle) * r;
      const z = -Math.cos(angle) * r + 1.5;
      return {
        exhibit: ex,
        position: [x, 0, z] as [number, number, number],
      };
    });
  }, [activeExhibits]);

  const globeUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEra: { value: wing === 'explorer' ? 3 : wing === 'ocean' ? 4 : era.eraIndex },
      uSeed: { value: activeYear * 0.73 },
      uSelected: { value: 1.0 },
    }),
    [wing, era.eraIndex, activeYear]
  );

  // 12 Architectural Museum Columns around radius 13.8m
  const columns = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return {
          x: Math.cos(a) * 13.8,
          z: Math.sin(a) * 13.8,
          rotY: -a + Math.PI / 2,
        };
      }),
    []
  );

  // Wall screens mounted around the northern museum perimeter for NASA/Wikipedia images
  const mediaScreens = useMemo(() => {
    const mediaList = activeKnowledge?.media ?? [];
    const wallAngles = [-0.72, -0.24, 0.24, 0.72];
    return mediaList.slice(0, 4).map((m, i) => {
      const a = wallAngles[i] * Math.PI * 0.68;
      const r = 12.6;
      const x = Math.sin(a) * r;
      const z = -Math.cos(a) * r;
      return {
        media: m,
        position: [x, 2.75, z] as [number, number, number],
        rotation: [0, -a, 0] as [number, number, number],
      };
    });
  }, [activeKnowledge]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (centerGlobeRef.current) {
      centerGlobeRef.current.rotation.y = t * 0.28;
    }
    if (globeMatRef.current) {
      globeMatRef.current.uniforms.uTime.value = t;
    }
    if (roverRef.current) {
      roverRef.current.position.x = Math.cos(t * 0.5) * 3.2;
      roverRef.current.position.z = -1.0 + Math.sin(t * 0.5) * 3.2;
      roverRef.current.rotation.y = -t * 0.5;
    }
  });

  return (
    <group>
      {/* WASD / ZQSD + MouseLook Walkable Game Controller */}
      <PlayerController pedestals={pedestals} />

      {/* Museum Architectural Lighting */}
      <ambientLight intensity={0.55} />
      <pointLight position={[0, 8.5, 0]} intensity={3.2} color={accentColor} distance={28} />
      <pointLight position={[-7, 5, 5]} intensity={1.5} color="#ffffff" distance={22} />
      <pointLight position={[7, 5, 5]} intensity={1.5} color="#ffffff" distance={22} />

      {/* Reflective Obsidian-Marble Museum Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[14.5, 64]} />
        {lowGpuMode ? (
          <meshStandardMaterial color="#070b14" roughness={0.35} metalness={0.6} />
        ) : (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.85}
            mixStrength={18}
            roughness={0.35}
            depthScale={0.8}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.25}
            color="#070c18"
            metalness={0.65}
            mirror={0.45}
          />
        )}
      </mesh>

      {/* Luminous Concentric Museum Floor Inlays */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[6.65, 6.75, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[13.3, 13.45, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.65} />
      </mesh>

      {/* Vaulted Geodesic Glass Skylight Dome */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[14.6, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.12} />
      </mesh>

      {/* 12 Soaring Museum Columns + Vertical Light Strips */}
      {columns.map((col, idx) => (
        <group key={idx} position={[col.x, 3.8, col.z]} rotation={[0, col.rotY, 0]}>
          <mesh>
            <cylinderGeometry args={[0.28, 0.34, 7.6, 16]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.3]}>
            <boxGeometry args={[0.07, 7.2, 0.04]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
        </group>
      ))}

      {/* Central Planetary Hologram Core */}
      <group position={[0, 0, -1.0]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[1.35, 1.6, 0.5, 36]} />
          <meshStandardMaterial color="#0b1120" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh ref={centerGlobeRef} position={[0, 2.05, 0]}>
          <sphereGeometry args={[1.05, 36, 36]} />
          <shaderMaterial
            ref={globeMatRef}
            vertexShader={earthVertexShader}
            fragmentShader={earthFragmentShader}
            uniforms={globeUniforms}
          />
        </mesh>
        <Html center position={[0, 3.65, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-2xl border border-white/15 bg-slate-950/85 px-4 py-1.5 text-center backdrop-blur-md">
            <div className="font-mono-tech text-[10px] uppercase tracking-widest text-amber-300">
              {wing === 'explorer'
                ? 'AILE II · SUJET 2018 (NAMIB)'
                : wing === 'ocean'
                  ? 'AILE III · SUJET 2020 (SURFRIDER)'
                  : `${chamberMeta.planetName} · ${chamberMeta.timeDilation}`}
            </div>
            <div className="font-display text-sm font-bold text-white">
              {wing === 'explorer'
                ? 'Observatoire Survie Extrême — Stéphane Lévin'
                : wing === 'ocean'
                  ? 'Observatoire Littoral & Surfeurs Citoyens'
                  : chamberMeta.breakthrough}
            </div>
          </div>
        </Html>
      </group>

      {/* Wing II Autonomous QrX16 Rover Patrol */}
      {wing === 'explorer' && (
        <mesh ref={roverRef} position={[3.2, 0.28, -1.0]}>
          <boxGeometry args={[0.85, 0.42, 1.15]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.25} />
        </mesh>
      )}

      {/* Live Open-Meteo Telemetry Hologram Board (Wing II Namib & Wing III Ocean) */}
      {activeKnowledge?.telemetry && (
        <Html center position={[0, 4.4, -8.5]} style={{ pointerEvents: 'none' }}>
          <div className="w-[340px] rounded-2xl border border-cyan-400/35 bg-slate-950/90 p-3.5 text-left shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase tracking-wider text-cyan-300">
                OPEN-METEO CAPTEURS {activeKnowledge.telemetry.isLive ? '● LIVE' : '● ARCHIVE'}
              </span>
              <span className="font-mono-tech text-[10px] text-slate-400">
                {activeKnowledge.telemetry.coordinates}
              </span>
            </div>
            <div className="mt-0.5 font-display text-xs font-bold text-white">
              {activeKnowledge.telemetry.locationLabel}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {activeKnowledge.telemetry.metrics.map((m) => (
                <div key={m.label} className="rounded-lg bg-white/5 px-2.5 py-1.5">
                  <div className="text-[10px] text-slate-400">{m.label}</div>
                  <div className="font-mono-tech text-sm font-bold text-amber-300">
                    {m.value} <span className="text-[10px] text-slate-300">{m.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Html>
      )}

      {/* Real NASA & Wikipedia Holographic Wall Screens */}
      {mediaScreens.map((s, idx) => (
        <HolographicWallScreen
          key={s.media.id + idx}
          media={s.media}
          position={s.position}
          rotation={s.rotation}
          accentColor={accentColor}
          isGlitched={activeYear === 2035 && idx === 0}
        />
      ))}

      {/* Interactive Exhibit Pedestals */}
      {pedestals.map((p) => (
        <ExhibitPedestal key={p.exhibit.id} exhibit={p.exhibit} position={p.position} />
      ))}
    </group>
  );
}
