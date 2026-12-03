'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { getChamberMeta, getEraForYear, getExhibitsForYear } from '@/lib/catalog';
import { earthFragmentShader, earthVertexShader } from '@/shaders/earth.glsl';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ExhibitPedestal } from './ExhibitPedestal';
import { HolographicWallScreen } from './HolographicWallScreen';
import { PlayerController } from './PlayerController';
import { KineticMuseumSculpture } from './SplineCenterpiece';

function FloorWaypoint({
  position,
  onClick,
}: {
  position: [number, number, number];
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[0.68, hovered ? 0.88 : 0.78, 48]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={hovered ? 0.95 : 0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.68, 36]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={hovered ? 0.25 : 0.1} />
      </mesh>
    </group>
  );
}

/**
 * Iconic-Mints-inspired Bright, Sunlit Classical-Modern 3D Museum Exhibition Hall
 * used consistently across all 41 Earths (2006-2046), Wing II, and Wing III.
 */
export function WalkableGallery() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);
  const teleportToSpot = useMuseumStore((s) => s.teleportToSpot);

  const centerGlobeRef = useRef<THREE.Mesh>(null);
  const globeMatRef = useRef<THREE.ShaderMaterial>(null);
  const roverRef = useRef<THREE.Mesh>(null);

  const wing =
    viewMode === 'wing-explorer' ? 'explorer' : viewMode === 'wing-ocean' ? 'ocean' : 'main';

  const era = getEraForYear(activeYear);
  const chamberMeta = getChamberMeta(activeYear);

  const accentColor =
    wing === 'explorer'
      ? '#d97706'
      : wing === 'ocean'
        ? '#0891b2'
        : chamberMeta.accentColor;

  const activeExhibits = useMemo(() => {
    if (wing === 'explorer') return exhibits.filter((e) => e.wing === 'explorer');
    if (wing === 'ocean') return exhibits.filter((e) => e.wing === 'ocean');
    return getExhibitsForYear(activeYear, exhibits);
  }, [wing, activeYear, exhibits]);

  // Place pedestals cleanly in front of the far sunlit rotunda
  const pedestals = useMemo(() => {
    const count = activeExhibits.length;
    return activeExhibits.map((ex, idx) => {
      const x = count === 1 ? 0 : (idx - (count - 1) / 2) * 3.8;
      return {
        exhibit: ex,
        position: [x, 0, -9.2] as [number, number, number],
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

  // Mount up to 4 large bright gallery frames flush along the left limestone wall (Iconic Mints style!)
  const wallExhibits = useMemo(() => {
    const mediaList = activeKnowledge?.media ?? [];
    const zPositions = [7.8, 2.2, -3.4, -8.8];
    return mediaList.slice(0, 4).map((m, i) => ({
      media: m,
      position: [-9.82, 3.1, zPositions[i]] as [number, number, number],
      rotation: [0, Math.PI / 2, 0] as [number, number, number],
      waypoint: [-5.4, 0, zPositions[i]] as [number, number, number],
    }));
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
      roverRef.current.position.x = Math.cos(t * 0.5) * 2.8;
      roverRef.current.position.z = -11.5 + Math.sin(t * 0.5) * 1.8;
      roverRef.current.rotation.y = -t * 0.5;
    }
  });

  // Sunlight color subtly warms for Namib or turns crisp coastal daylight for Surfrider
  const skyBg =
    wing === 'explorer' ? '#f5e6d3' : wing === 'ocean' ? '#d4eef7' : '#dce7f3';

  return (
    <group>
      <color attach="background" args={[skyBg]} />
      <fog attach="fog" args={[skyBg, 24, 58]} />

      <PlayerController pedestals={pedestals} />

      {/* Bright Natural Skylight + Diagonal Window Sunlight with Real Soft Shadows */}
      <hemisphereLight args={['#ffffff', '#b89f9b', 0.95]} />
      <directionalLight
        position={[15, 16, 4]}
        intensity={2.4}
        color="#fff6e6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={48}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />

      {/* Polished Warm Mauve-Stone Museum Floor (Iconic Mints Signature Palette) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[21, 32]} />
        {lowGpuMode ? (
          <meshStandardMaterial color="#8c7270" roughness={0.32} metalness={0.18} />
        ) : (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.75}
            mixStrength={12}
            roughness={0.28}
            depthScale={0.5}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            color="#8c7270"
            metalness={0.22}
            mirror={0.35}
          />
        )}
      </mesh>

      {/* Left Limestone Gallery Wall (x = -10) */}
      <mesh position={[-10, 4.2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[32, 8.4]} />
        <meshStandardMaterial color="#dfd9d3" roughness={0.85} />
      </mesh>
      {/* Left Wall Baseboard */}
      <mesh position={[-9.9, 0.2, 0]} receiveShadow>
        <boxGeometry args={[0.2, 0.4, 32]} />
        <meshStandardMaterial color="#f5f2ed" roughness={0.5} />
      </mesh>
      {/* Classical Pilaster Columns along Left Wall */}
      {[-11.5, -6.1, -0.6, 5.0, 10.6].map((zPos, i) => (
        <mesh key={i} position={[-9.7, 4.2, zPos]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 8.4, 0.65]} />
          <meshStandardMaterial color="#ede8e3" roughness={0.65} />
        </mesh>
      ))}

      {/* Right Gallery Wall with Tall Sunlit Window Openings (x = +10) */}
      {[-11.5, -5.5, 0.5, 6.5, 12.5].map((zPos, i) => (
        <mesh key={i} position={[10, 4.2, zPos]} castShadow receiveShadow>
          <boxGeometry args={[0.6, 8.4, 2.4]} />
          <meshStandardMaterial color="#e8e2dc" roughness={0.75} />
        </mesh>
      ))}
      {/* Window Mullion Crossbars casting real shadows across the floor! */}
      {[-8.5, -2.5, 3.5, 9.5].map((zPos, i) => (
        <group key={i} position={[10, 3.6, zPos]}>
          <mesh castShadow>
            <boxGeometry args={[0.14, 5.8, 0.1]} />
            <meshStandardMaterial color="#f5f2ed" />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry args={[0.14, 0.1, 3.6]} />
            <meshStandardMaterial color="#f5f2ed" />
          </mesh>
          <mesh position={[0, -0.8, 0]} castShadow>
            <boxGeometry args={[0.14, 0.1, 3.6]} />
            <meshStandardMaterial color="#f5f2ed" />
          </mesh>
        </group>
      ))}
      {/* Right Wall Lower Wainscoting & Upper Cornice */}
      <mesh position={[10, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 1.4, 32]} />
        <meshStandardMaterial color="#ede8e3" roughness={0.7} />
      </mesh>
      <mesh position={[10, 7.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 1.6, 32]} />
        <meshStandardMaterial color="#ede8e3" roughness={0.7} />
      </mesh>

      {/* Back Entrance Wall (z = +15.5) */}
      <mesh position={[0, 4.2, 15.5]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[21, 8.4]} />
        <meshStandardMaterial color="#e2dcd6" roughness={0.85} />
      </mesh>

      {/* Far Grand Rotunda Backdrop Wall (z = -15.5) */}
      <mesh position={[0, 4.2, -15.5]} receiveShadow>
        <planeGeometry args={[21, 8.4]} />
        <meshStandardMaterial color="#ebe5df" roughness={0.85} />
      </mesh>

      {/* Overhead Glass Skylight Ceiling with Sunlit Lattice Beams */}
      <mesh position={[-6.5, 8.4, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 32]} />
        <meshStandardMaterial color="#f4f0eb" roughness={0.8} />
      </mesh>
      <mesh position={[6.5, 8.4, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 32]} />
        <meshStandardMaterial color="#f4f0eb" roughness={0.8} />
      </mesh>
      {/* Skylight Grid Beams casting dramatic sunlight patterns */}
      {[-12, -8, -4, 0, 4, 8, 12].map((zPos, i) => (
        <mesh key={i} position={[0, 8.32, zPos]} castShadow>
          <boxGeometry args={[6.2, 0.22, 0.22]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      ))}
      {[-1.5, 0, 1.5].map((xPos, i) => (
        <mesh key={i} position={[xPos, 8.32, 0]} castShadow>
          <boxGeometry args={[0.18, 0.22, 30]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      ))}

      {/* Minimal White Museum Benches along the Hallway */}
      {[-4.5, 2.0, 8.0].map((zPos, i) => (
        <group key={i} position={[1.4, 0, zPos]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.1, 0.72]} />
            <meshStandardMaterial color="#faf8f5" roughness={0.35} />
          </mesh>
          <mesh position={[-0.85, 0.2, 0]} castShadow>
            <boxGeometry args={[0.12, 0.4, 0.6]} />
            <meshStandardMaterial color="#e7e2dc" />
          </mesh>
          <mesh position={[0.85, 0.2, 0]} castShadow>
            <boxGeometry args={[0.12, 0.4, 0.6]} />
            <meshStandardMaterial color="#e7e2dc" />
          </mesh>
        </group>
      ))}

      {/* Kinetic Spline-Style Centerpiece Sculpture in Far Rotunda */}
      <KineticMuseumSculpture accentColor={accentColor} />

      {/* Floating Earth-Year Hologram & Sector Banner */}
      <group position={[0, 0, -13.2]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.45, 0.5, 36]} />
          <meshStandardMaterial color="#f5f2ed" roughness={0.3} />
        </mesh>
        <mesh ref={centerGlobeRef} position={[0, 1.45, 0]} castShadow>
          <sphereGeometry args={[0.78, 36, 36]} />
          <shaderMaterial
            ref={globeMatRef}
            vertexShader={earthVertexShader}
            fragmentShader={earthFragmentShader}
            uniforms={globeUniforms}
          />
        </mesh>
        <Html center position={[0, 2.7, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-xl border border-slate-900/15 bg-white/90 px-4 py-1.5 text-center text-slate-900 shadow-lg backdrop-blur-md">
            <div className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-amber-700">
              {wing === 'explorer'
                ? 'AILE II · NAMIB 2018'
                : wing === 'ocean'
                  ? 'AILE III · SURFRIDER 2020'
                  : `${chamberMeta.planetName} · ${chamberMeta.timeDilation}`}
            </div>
            <div className="font-display text-sm font-bold text-slate-950">
              {wing === 'explorer'
                ? 'Stéphane Lévin — Survie Extrême'
                : wing === 'ocean'
                  ? 'Surfrider — Océan & Citoyens'
                  : chamberMeta.breakthrough}
            </div>
          </div>
        </Html>
      </group>

      {/* Wing II Rover */}
      {wing === 'explorer' && (
        <mesh ref={roverRef} position={[2.8, 0.25, -11.5]} castShadow>
          <boxGeometry args={[0.85, 0.42, 1.15]} />
          <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.25} />
        </mesh>
      )}

      {/* Live Open-Meteo Telemetry Plaque (Wings II & III) */}
      {activeKnowledge?.telemetry && (
        <Html center position={[4.5, 3.6, -13.2]} style={{ pointerEvents: 'none' }}>
          <div className="w-[310px] rounded-2xl border border-slate-900/15 bg-white/95 p-3.5 text-left text-slate-900 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] font-bold uppercase text-cyan-700">
                OPEN-METEO {activeKnowledge.telemetry.isLive ? '● LIVE' : '● ARCHIVE'}
              </span>
              <span className="font-mono-tech text-[10px] text-slate-500">
                {activeKnowledge.telemetry.coordinates}
              </span>
            </div>
            <div className="mt-0.5 font-display text-xs font-bold">
              {activeKnowledge.telemetry.locationLabel}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {activeKnowledge.telemetry.metrics.map((m) => (
                <div key={m.label} className="rounded-lg bg-slate-100 px-2 py-1">
                  <div className="text-[10px] text-slate-500">{m.label}</div>
                  <div className="font-mono-tech text-xs font-bold text-slate-900">
                    {m.value} {m.unit}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Html>
      )}

      {/* Wall-Mounted Exhibits + Clickable Floor Waypoints */}
      {wallExhibits.map((s, idx) => (
        <group key={s.media.id + idx}>
          <HolographicWallScreen
            media={s.media}
            position={s.position}
            rotation={s.rotation}
            accentColor={accentColor}
            isGlitched={activeYear === 2035 && idx === 0}
          />
          <FloorWaypoint
            position={s.waypoint}
            onClick={() => teleportToSpot(s.waypoint)}
          />
        </group>
      ))}

      {/* Interactive Exhibit Pedestals */}
      {pedestals.map((p) => (
        <ExhibitPedestal key={p.exhibit.id} exhibit={p.exhibit} position={p.position} />
      ))}
    </group>
  );
}
