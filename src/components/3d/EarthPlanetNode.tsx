'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { livePlanetPositions } from '@/lib/controls';
import { earthFragmentShader, earthVertexShader } from '@/shaders/earth.glsl';

interface EarthPlanetNodeProps {
  planetKey: string;
  label: string;
  sublabel: string;
  orbitRadius: number;
  orbitSpeed: number;
  initialAngle: number;
  inclination?: number;
  radius: number;
  eraValue: number; // 0, 1, 2, 3 (Namib), 4 (Ocean)
  seed: number;
  accentColor: string;
  hasRing?: boolean;
  isMilestone?: boolean;
  isLocked?: boolean;
  isFocused: boolean;
  lowGpuMode: boolean;
  onSelect: () => void;
  onDoubleSelect: () => void;
}

export function EarthPlanetNode({
  planetKey,
  label,
  sublabel,
  orbitRadius,
  orbitSpeed,
  initialAngle,
  inclination = 0,
  radius,
  eraValue,
  seed,
  accentColor,
  hasRing = false,
  isMilestone = false,
  isLocked = false,
  isFocused,
  lowGpuMode,
  onSelect,
  onDoubleSelect,
}: EarthPlanetNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const planetRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEra: { value: eraValue },
      uSeed: { value: seed },
      uSelected: { value: 0 },
    }),
    [eraValue, seed]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Slow down orbital motion slightly when focused so inspection feels calm & majestic
    const speedFactor = isFocused ? 0.18 : 1.0;
    const angle = initialAngle + t * orbitSpeed * speedFactor;

    const x = Math.cos(angle) * orbitRadius;
    const z = Math.sin(angle) * orbitRadius;
    const y = Math.sin(angle + seed) * inclination;

    if (groupRef.current) {
      groupRef.current.position.set(x, y, z);
    }
    livePlanetPositions.set(planetKey, [x, y, z]);

    if (planetRef.current) {
      planetRef.current.rotation.y = t * 0.32 + seed;
    }
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uSelected.value = isFocused || hovered ? 1.0 : 0.0;
    }
  });

  const segments = lowGpuMode ? 18 : isFocused || isMilestone ? 36 : 24;
  const showLabel = hovered || isFocused || isMilestone;

  return (
    <group>
      {/* Subtle Orbital Track Ring when Hovered or Focused */}
      {(hovered || isFocused) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[orbitRadius - 0.04, orbitRadius + 0.04, 96]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={isFocused ? 0.55 : 0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      <group ref={groupRef}>
        {/* Planet Sphere with Procedural Continents, Clouds, Night Lights & Fresnel */}
        <mesh
          ref={planetRef}
          scale={hovered ? 1.22 : isFocused ? 1.3 : 1.0}
          onClick={(e) => {
            e.stopPropagation();
            if (isFocused) {
              onDoubleSelect();
            } else {
              onSelect();
            }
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
          <sphereGeometry args={[radius, segments, segments]} />
          <shaderMaterial
            ref={matRef}
            vertexShader={earthVertexShader}
            fragmentShader={earthFragmentShader}
            uniforms={uniforms}
          />
        </mesh>

        {/* Outer Atmosphere Halo */}
        <mesh scale={hovered || isFocused ? 1.44 : 1.16}>
          <sphereGeometry args={[radius, 16, 16]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={isFocused ? 0.24 : hovered ? 0.18 : 0.08}
            depthWrite={false}
          />
        </mesh>

        {/* Future Orbital Ring / Station Ring */}
        {hasRing && (
          <mesh rotation={[Math.PI * 0.38, 0.2, 0]}>
            <ringGeometry args={[radius * 1.45, radius * 1.85, 48]} />
            <meshBasicMaterial
              color={accentColor}
              transparent
              opacity={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Dynamic Planetary Tag */}
        {showLabel && (
          <Html center position={[0, radius * 1.75 + 0.35, 0]} style={{ pointerEvents: 'none' }}>
            <div
              className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-center backdrop-blur-md transition ${
                isFocused
                  ? 'border-amber-300/70 bg-slate-950/90 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                  : hovered
                    ? 'border-white/40 bg-slate-950/85'
                    : 'border-white/15 bg-slate-950/60'
              }`}
            >
              <span className="font-mono-tech text-[11px] font-bold text-white">
                {label}
                {isLocked ? ' 🔒' : ''}
              </span>
              {(hovered || isFocused) && (
                <span className="ml-1.5 text-[10px] text-amber-200">{sublabel}</span>
              )}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
