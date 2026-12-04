'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, MeshReflectorMaterial, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { getChamberMeta, getEraForYear, getExhibitsForYear } from '@/lib/catalog';
import { earthFragmentShader, earthVertexShader } from '@/shaders/earth.glsl';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ExhibitPedestal } from './ExhibitPedestal';
import { CuratorTeacher3D } from './CuratorTeacher3D';
import { HologramProjector3D } from './HologramProjector3D';
import { HolographicWallScreen } from './HolographicWallScreen';
import { PlayerController } from './PlayerController';
import { KineticMuseumSculpture } from './SplineCenterpiece';

/**
 * Generates a realistic veined Carrara / Travertine marble tile texture in-browser
 * so the museum floor looks like a real grand architectural museum!
 */
function createMarbleFloorTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ece6de';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble veins
  for (let i = 0; i < 28; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(148, 136, 124, 0.18)' : 'rgba(212, 175, 55, 0.10)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    let x = (i * 37) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < 512) {
      y += 32;
      x += Math.sin(y * 0.03 + i) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle stone tile grout seams + brass corner inlay
  ctx.strokeStyle = 'rgba(120, 110, 98, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 252, 252);
  ctx.strokeRect(258, 2, 252, 252);
  ctx.strokeRect(2, 258, 252, 252);
  ctx.strokeRect(258, 258, 252, 252);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <ringGeometry args={[0.62, hovered ? 0.84 : 0.74, 48]} />
        <meshBasicMaterial color="#b45309" transparent opacity={hovered ? 0.9 : 0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.62, 36]} />
        <meshBasicMaterial color="#fef3c7" transparent opacity={hovered ? 0.45 : 0.2} />
      </mesh>
    </group>
  );
}

/**
 * Real Grand Architectural Museum Room (Louvre / Iconic Mints / Stark Expo Hybrid):
 * Sunlit limestone walls, veined Carrara marble floor, fluted columns with gold capitals,
 * crimson velvet museum stanchion ropes, leather benches, AND MCU/DC 3D Hologram Projector!
 */
export function WalkableGallery() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);
  const teleportToSpot = useMuseumStore((s) => s.teleportToSpot);
  const hideBackgroundPlaques = useMuseumStore((s) =>
    Boolean(s.activeHologram || s.activeModal || s.selectedWallMedia)
  );

  const centerGlobeRef = useRef<THREE.Mesh>(null);
  const globeMatRef = useRef<THREE.ShaderMaterial>(null);
  const roverRef = useRef<THREE.Mesh>(null);
  const cosmosRef = useRef<THREE.Group>(null);

  const marbleTex = useMemo(() => createMarbleFloorTexture(), []);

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

  const pedestals = useMemo(() => {
    const count = activeExhibits.length;
    return activeExhibits.map((ex, idx) => {
      const x = count === 1 ? 0 : (idx - (count - 1) / 2) * 3.9;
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

  // 3 Grand Framed Artworks centered cleanly inside the 3 bays between the fluted columns
  const wallExhibits = useMemo(() => {
    const mediaList = activeKnowledge?.media ?? [];
    const leftZ = [7.2, 0.0, -7.2];
    return mediaList.slice(0, 3).map((m, i) => ({
      media: m,
      position: [-9.78, 3.25, leftZ[i]] as [number, number, number],
      rotation: [0, Math.PI / 2, 0] as [number, number, number],
      waypoint: [-5.2, 0, leftZ[i]] as [number, number, number],
      ropeZ: leftZ[i],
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
    if (cosmosRef.current) {
      cosmosRef.current.rotation.y = t * 0.018;
    }
  });

  const skyBg =
    wing === 'explorer' ? '#f6e7d2' : wing === 'ocean' ? '#d8eff8' : '#e2ebf5';

  return (
    <group>
      <color attach="background" args={[skyBg]} />
      <fog attach="fog" args={[skyBg, 42, 145]} />

      {/* Outer Deep-Space Panorama Visible Through the Right Museum Windows & Skylight */}
      <group ref={cosmosRef} position={[12, 4, 0]}>
        {/* Deep Space Dome Surrounding the Exterior of the Gallery */}
        <mesh>
          <sphereGeometry args={[95, 40, 40]} />
          <meshBasicMaterial color="#040816" side={THREE.BackSide} fog={false} />
        </mesh>

        {/* Dense Starfield Visible Through Windows & Atrium Skylight */}
        <Stars radius={58} depth={28} count={3600} factor={4.5} saturation={0.35} fade={false} speed={0.4} />

        {/* Distant Gargantua-Style Golden-Orange Black Hole & Accretion Ring */}
        <group position={[38, 12, -14]} rotation={[0.35, -0.6, 0.2]}>
          <mesh>
            <sphereGeometry args={[3.4, 32, 32]} />
            <meshBasicMaterial color="#020308" fog={false} />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[6.2, 0.42, 16, 64]} />
            <meshBasicMaterial color="#f59e0b" fog={false} />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[7.8, 0.18, 12, 64]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.7} fog={false} />
          </mesh>
        </group>

        {/* Orbiting Blue-Green Sister Earth Visible Right Outside the Middle Window */}
        <group position={[22, 4.8, 2.5]}>
          <mesh>
            <sphereGeometry args={[2.3, 32, 32]} />
            <meshStandardMaterial
              color="#2563eb"
              emissive="#0ea5e9"
              emissiveIntensity={0.45}
              roughness={0.4}
              fog={false}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.5, 0.25, 0]}>
            <torusGeometry args={[3.4, 0.08, 12, 48]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.75} fog={false} />
          </mesh>
        </group>

        {/* Distant Amber Desert Planet (Namib) & Violet Horizon World */}
        <mesh position={[28, 8.2, 18]}>
          <sphereGeometry args={[1.65, 28, 28]} />
          <meshStandardMaterial color="#d97706" emissive="#b45309" emissiveIntensity={0.4} fog={false} />
        </mesh>
        <mesh position={[25, 10.5, -24]}>
          <sphereGeometry args={[1.9, 28, 28]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#6d28d9" emissiveIntensity={0.45} fog={false} />
        </mesh>
      </group>

      <PlayerController pedestals={pedestals} />

      {/* 3D Articulated Speaking Museum Professor ("Prof. Chronos") Teaching the Class */}
      <CuratorTeacher3D />

      {/* MCU / DC Volumetric 3D Hologram Projector + Auto Narrator */}
      <HologramProjector3D />

      {/* Decay-Free Museum Daylight + Directional Sunbeams (Zero Dark Space!) */}
      <ambientLight intensity={1.15} color="#fffaf0" />
      <hemisphereLight args={['#ffffff', '#d6ccc2', 1.1]} />
      <directionalLight
        position={[15, 17, 5]}
        intensity={2.4}
        color="#fff6e5"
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
      {/* Warm Gallery Interior Fill Lights (decay=0 so walls & paintings are always bright!) */}
      <pointLight position={[-5, 6, 3]} intensity={0.75} decay={0} color="#fff7ed" />
      <pointLight position={[0, 6, -9]} intensity={0.85} decay={0} color="#fffbeb" />

      {/* Polished Veined Carrara Marble Museum Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[21, 32]} />
        {lowGpuMode ? (
          <meshStandardMaterial
            map={marbleTex ?? undefined}
            color="#ece6de"
            roughness={0.25}
            metalness={0.08}
          />
        ) : (
          <MeshReflectorMaterial
            map={marbleTex ?? undefined}
            blur={[220, 60]}
            resolution={512}
            mixBlur={0.65}
            mixStrength={8}
            roughness={0.24}
            depthScale={0.35}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            color="#eae3da"
            metalness={0.12}
            mirror={0.28}
          />
        )}
      </mesh>

      {/* Center Red/Burgundy Museum Runner Carpet along the Grand Aisle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.8, 0.008, 2.0]} receiveShadow>
        <planeGeometry args={[3.2, 22]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.8, 0.006, 2.0]}>
        <planeGeometry args={[3.42, 22.2]} />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Left Grand Gallery Wall + Classical Dado Wainscoting */}
      <mesh position={[-10, 4.3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[32, 8.6]} />
        <meshStandardMaterial color="#efeae2" roughness={0.82} />
      </mesh>
      <mesh position={[-9.92, 0.65, 0]} receiveShadow>
        <boxGeometry args={[0.16, 1.3, 32]} />
        <meshStandardMaterial color="#e3dcd2" roughness={0.65} />
      </mesh>
      {/* Gold Dado Molding Rail */}
      <mesh position={[-9.88, 1.32, 0]}>
        <boxGeometry args={[0.2, 0.08, 32]} />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Classical Fluted Columns with Brushed-Gold Capitals framing each painting bay */}
      {[-10.8, -3.6, 3.6, 10.8].map((zPos, i) => (
        <group key={i} position={[-9.55, 0, zPos]}>
          <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.36, 8.0, 24]} />
            <meshStandardMaterial color="#f7f4ef" roughness={0.5} />
          </mesh>
          <mesh position={[0, 8.25, 0]}>
            <boxGeometry args={[0.85, 0.32, 0.85]} />
            <meshStandardMaterial color="#d4af37" metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.85, 0.44, 0.85]} />
            <meshStandardMaterial color="#e5dfd5" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Right Sunlit Arched Window Colonnade */}
      {[-11.5, -5.5, 0.5, 6.5, 12.5].map((zPos, i) => (
        <mesh key={i} position={[10, 4.3, zPos]} castShadow receiveShadow>
          <boxGeometry args={[0.65, 8.6, 2.4]} />
          <meshStandardMaterial color="#eee9e0" roughness={0.72} />
        </mesh>
      ))}
      {[-8.5, -2.5, 3.5, 9.5].map((zPos, i) => (
        <group key={i} position={[10, 3.8, zPos]}>
          <mesh castShadow>
            <boxGeometry args={[0.14, 5.8, 0.1]} />
            <meshStandardMaterial color="#faf8f5" />
          </mesh>
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[0.14, 0.1, 3.6]} />
            <meshStandardMaterial color="#faf8f5" />
          </mesh>
          <mesh position={[0, -0.9, 0]} castShadow>
            <boxGeometry args={[0.14, 0.1, 3.6]} />
            <meshStandardMaterial color="#faf8f5" />
          </mesh>
        </group>
      ))}
      <mesh position={[10, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 1.4, 32]} />
        <meshStandardMaterial color="#e5dfd5" roughness={0.65} />
      </mesh>
      <mesh position={[10, 7.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.65, 1.6, 32]} />
        <meshStandardMaterial color="#eee9e0" roughness={0.65} />
      </mesh>

      {/* Back Entrance & Far Grand Rotunda Walls */}
      <mesh position={[0, 4.3, 15.5]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[21, 8.6]} />
        <meshStandardMaterial color="#ece6de" roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.3, -15.5]} receiveShadow>
        <planeGeometry args={[21, 8.6]} />
        <meshStandardMaterial color="#f2ede6" roughness={0.82} />
      </mesh>

      {/* Coffered Museum Ceiling + Sunlit Central Glass Skylight Atrium */}
      <mesh position={[-6.5, 8.5, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 32]} />
        <meshStandardMaterial color="#f8f5f0" roughness={0.75} />
      </mesh>
      <mesh position={[6.5, 8.5, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 32]} />
        <meshStandardMaterial color="#f8f5f0" roughness={0.75} />
      </mesh>
      {[-12, -8, -4, 0, 4, 8, 12].map((zPos, i) => (
        <mesh key={i} position={[0, 8.4, zPos]} castShadow>
          <boxGeometry args={[6.2, 0.24, 0.24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
      ))}

      {/* Tufted Cognac-Leather & Walnut Museum Benches */}
      {[-3.0, 3.5, 9.0].map((zPos, i) => (
        <group key={i} position={[1.8, 0, zPos]}>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.3, 0.16, 0.82]} />
            <meshStandardMaterial color="#5c2d16" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.37, 0]} castShadow>
            <boxGeometry args={[2.36, 0.08, 0.88]} />
            <meshStandardMaterial color="#3e1f0d" roughness={0.35} />
          </mesh>
          <mesh position={[-0.9, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.36, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.9, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.36, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Crimson Velvet Museum Stanchion Ropes ("Cordons de Musée") aligned with Column Bays */}
      {[-10.8, -3.6, 3.6, 10.8].map((zPost, idx) => (
        <group key={idx} position={[-8.3, 0, zPost]}>
          {/* Brass Post */}
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.96, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.16, 0.18, 0.06, 20]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.98, 0]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Crimson Velvet Rope segment to next post */}
          {idx < 3 && (
            <mesh position={[0, 0.78, 3.6]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 7.2, 12]} />
              <meshStandardMaterial color="#991b1b" roughness={0.75} />
            </mesh>
          )}
        </group>
      ))}

      {/* Kinetic Spline-Style Centerpiece Sculpture in Far Rotunda */}
      <KineticMuseumSculpture accentColor={accentColor} />

      {/* Far Rotunda Planetary Pedestal */}
      <group position={[0, 0, -13.2]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.48, 0.56, 36]} />
          <meshStandardMaterial color="#f5f2ed" roughness={0.3} />
        </mesh>
        <mesh ref={centerGlobeRef} position={[0, 1.5, 0]} castShadow>
          <sphereGeometry args={[0.78, 36, 36]} />
          <shaderMaterial
            ref={globeMatRef}
            vertexShader={earthVertexShader}
            fragmentShader={earthFragmentShader}
            uniforms={globeUniforms}
          />
        </mesh>
        {!hideBackgroundPlaques && (
          <Html center position={[0, 2.75, 0]} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-xl border border-amber-700/25 bg-[#fcfaf6]/95 px-4 py-1.5 text-center text-stone-900 shadow-xl backdrop-blur-md">
              <div className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-amber-800">
                {wing === 'explorer'
                  ? 'AILE II · NAMIB 2018'
                  : wing === 'ocean'
                    ? 'AILE III · SURFRIDER 2020'
                    : `${chamberMeta.planetName} · ${chamberMeta.timeDilation}`}
              </div>
              <div className="font-display text-sm font-bold text-stone-950">
                {wing === 'explorer'
                  ? 'Stéphane Lévin — Survie Extrême'
                  : wing === 'ocean'
                    ? 'Surfrider — Océan & Citoyens'
                    : chamberMeta.breakthrough}
              </div>
            </div>
          </Html>
        )}
      </group>

      {/* Wing II Rover */}
      {wing === 'explorer' && (
        <mesh ref={roverRef} position={[2.8, 0.25, -11.5]} castShadow>
          <boxGeometry args={[0.85, 0.42, 1.15]} />
          <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.25} />
        </mesh>
      )}

      {/* Live Open-Meteo Telemetry Plaque */}
      {activeKnowledge?.telemetry && !hideBackgroundPlaques && (
        <Html center position={[4.8, 3.6, -13.2]} style={{ pointerEvents: 'none' }}>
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

      {/* Ornate Framed Wall Artworks + Clickable Floor Waypoints */}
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
