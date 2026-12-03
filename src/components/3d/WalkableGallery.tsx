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

  const pedestals = useMemo(() => {
    const count = activeExhibits.length;
    return activeExhibits.map((ex, idx) => {
      const angle = count === 1 ? 0 : ((idx / (count - 1)) - 0.5) * Math.PI * 0.85;
      const r = 6.2;
      return {
        exhibit: ex,
        position: [Math.sin(angle) * r, 0, -Math.cos(angle) * r + 1.5] as [
          number,
          number,
          number,
        ],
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

  // 10 Architectural Stone & Brushed-Metal Columns
  const columns = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return {
          x: Math.cos(a) * 14.1,
          z: Math.sin(a) * 14.1,
          rotY: -a + Math.PI / 2,
        };
      }),
    []
  );

  // Iconic Mints style: Mount up to 5 real-photo exhibits directly on the curved gallery wall!
  const wallExhibits = useMemo(() => {
    const mediaList = activeKnowledge?.media ?? [];
    const count = Math.min(5, mediaList.length);
    return mediaList.slice(0, count).map((m, i) => {
      const span = count === 1 ? 0 : (i / (count - 1) - 0.5) * 1.48; // radians around front/side arc
      const r = 13.35;
      const x = Math.sin(span) * r;
      const z = -Math.cos(span) * r;
      return {
        media: m,
        position: [x, 2.75, z] as [number, number, number],
        rotation: [0, -span, 0] as [number, number, number],
      };
    });
  }, [activeKnowledge]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (centerGlobeRef.current) {
      centerGlobeRef.current.rotation.y = t * 0.25;
    }
    if (globeMatRef.current) {
      globeMatRef.current.uniforms.uTime.value = t;
    }
    if (roverRef.current) {
      roverRef.current.position.x = Math.cos(t * 0.5) * 3.1;
      roverRef.current.position.z = -1.0 + Math.sin(t * 0.5) * 3.1;
      roverRef.current.rotation.y = -t * 0.5;
    }
  });

  return (
    <group>
      <PlayerController pedestals={pedestals} />

      {/* Warm Museum Gallery Lighting */}
      <ambientLight intensity={0.65} />
      <pointLight position={[0, 7.5, 0]} intensity={2.8} color="#fff7ed" distance={26} />
      <pointLight position={[0, 5.5, -7]} intensity={2.4} color={accentColor} distance={22} />
      <pointLight position={[-8, 4.5, 4]} intensity={1.4} color="#e2e8f0" distance={20} />
      <pointLight position={[8, 4.5, 4]} intensity={1.4} color="#e2e8f0" distance={20} />

      {/* Reflective Dark Obsidian-Marble Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[14.8, 64]} />
        {lowGpuMode ? (
          <meshStandardMaterial color="#090d16" roughness={0.3} metalness={0.65} />
        ) : (
          <MeshReflectorMaterial
            blur={[280, 90]}
            resolution={512}
            mixBlur={0.85}
            mixStrength={16}
            roughness={0.3}
            depthScale={0.7}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.25}
            color="#080c16"
            metalness={0.68}
            mirror={0.42}
          />
        )}
      </mesh>

      {/* Smooth Curved Matte-Stone Museum Gallery Wall (No Ugly Wireframe Dome!) */}
      <mesh position={[0, 3.6, 0]}>
        <cylinderGeometry args={[14.6, 14.6, 7.2, 64, 1, true]} />
        <meshStandardMaterial
          color="#0b101c"
          roughness={0.85}
          metalness={0.18}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Recessed Architectural Ceiling Halo */}
      <mesh position={[0, 7.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.5, 14.6, 64]} />
        <meshStandardMaterial color="#070a12" roughness={0.8} />
      </mesh>
      <mesh position={[0, 7.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.4, 6.65, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Subtle Floor Brass/Accent Trim Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[6.1, 6.18, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.38} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[13.7, 13.8, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
      </mesh>

      {/* 10 Matte-Titanium Architectural Columns */}
      {columns.map((col, idx) => (
        <group key={idx} position={[col.x, 3.6, col.z]} rotation={[0, col.rotY, 0]}>
          <mesh>
            <boxGeometry args={[0.45, 7.2, 0.55]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.29]}>
            <boxGeometry args={[0.04, 6.8, 0.02]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.6} />
          </mesh>
        </group>
      ))}

      {/* Central Planetary Sculpture */}
      <group position={[0, 0, -1.0]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[1.3, 1.55, 0.5, 36]} />
          <meshStandardMaterial color="#0b1120" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh ref={centerGlobeRef} position={[0, 2.0, 0]}>
          <sphereGeometry args={[1.0, 36, 36]} />
          <shaderMaterial
            ref={globeMatRef}
            vertexShader={earthVertexShader}
            fragmentShader={earthFragmentShader}
            uniforms={globeUniforms}
          />
        </mesh>
        <Html center position={[0, 3.55, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-xl border border-white/15 bg-[#060913]/90 px-4 py-1.5 text-center backdrop-blur-xl">
            <div className="font-mono-tech text-[10px] uppercase tracking-widest text-amber-300">
              {wing === 'explorer'
                ? 'AILE II · SUJET 2018 (NAMIB)'
                : wing === 'ocean'
                  ? 'AILE III · SUJET 2020 (SURFRIDER)'
                  : `${chamberMeta.planetName} · ${chamberMeta.timeDilation}`}
            </div>
            <div className="font-display text-sm font-semibold text-white">
              {wing === 'explorer'
                ? 'Galerie Explorateurs Extrêmes — Stéphane Lévin'
                : wing === 'ocean'
                  ? 'Galerie Océan & Surfeurs Citoyens'
                  : chamberMeta.breakthrough}
            </div>
          </div>
        </Html>
      </group>

      {/* Wing II Rover */}
      {wing === 'explorer' && (
        <mesh ref={roverRef} position={[3.1, 0.28, -1.0]}>
          <boxGeometry args={[0.85, 0.42, 1.15]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.25} />
        </mesh>
      )}

      {/* Live Open-Meteo Telemetry Wall Plaque (Wings II & III) */}
      {activeKnowledge?.telemetry && (
        <Html center position={[0, 4.9, -11.5]} style={{ pointerEvents: 'none' }}>
          <div className="w-[340px] rounded-xl border border-cyan-400/35 bg-[#060913]/90 p-3.5 text-left shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase tracking-wider text-cyan-300">
                OPEN-METEO {activeKnowledge.telemetry.isLive ? '● LIVE' : '● ARCHIVE'}
              </span>
              <span className="font-mono-tech text-[10px] text-slate-400">
                {activeKnowledge.telemetry.coordinates}
              </span>
            </div>
            <div className="mt-0.5 font-display text-xs font-semibold text-white">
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

      {/* Real NASA & Wikipedia Wall-Mounted Museum Exhibits */}
      {wallExhibits.map((s, idx) => (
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
