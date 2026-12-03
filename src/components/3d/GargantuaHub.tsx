'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { ALL_YEAR_CHAMBERS } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';
import { gargantuaFragmentShader, gargantuaVertexShader } from '@/shaders/gargantua.glsl';

export function GargantuaHub() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);

  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const billboardRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.InstancedMesh>(null);
  const wing2Ref = useRef<THREE.Group>(null);
  const wing3Ref = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWarpIntensity: { value: 0 },
    }),
    []
  );

  // Starfield buffer (3,500 stars, 1 draw call)
  const starGeo = useMemo(() => {
    const count = 3500;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 35 + Math.random() * 65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorHelper = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = t;
    }
    if (billboardRef.current) {
      billboardRef.current.quaternion.copy(camera.quaternion);
    }

    // Update 41-year orbital ring instances
    if (ringRef.current) {
      const radius = 12.5;
      ALL_YEAR_CHAMBERS.forEach((meta, idx) => {
        const angle = (idx / ALL_YEAR_CHAMBERS.length) * Math.PI * 2 + t * 0.04;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(angle * 2 + t * 0.5) * 0.28;

        const isHovered = hoveredYear === meta.year;
        const isActive = activeYear === meta.year;
        const baseScale = meta.isMilestone ? 0.36 : 0.2;
        const scale = baseScale * (isHovered ? 1.55 : isActive ? 1.35 : 1.0);

        dummy.position.set(x, y, z);
        dummy.rotation.set(t * 0.6 + idx, t * 0.4, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        ringRef.current!.setMatrixAt(idx, dummy.matrix);

        colorHelper.set(isHovered ? '#FFFFFF' : meta.accentColor);
        ringRef.current!.setColorAt(idx, colorHelper);
      });
      ringRef.current.instanceMatrix.needsUpdate = true;
      if (ringRef.current.instanceColor) ringRef.current.instanceColor.needsUpdate = true;
    }

    if (wing2Ref.current) {
      const a = t * 0.08;
      wing2Ref.current.position.set(Math.cos(a) * 17.5, Math.sin(a) * 4.2, Math.sin(a) * 17.5);
    }
    if (wing3Ref.current) {
      const a = t * 0.08 + Math.PI;
      wing3Ref.current.position.set(Math.cos(a) * 17.5, -Math.sin(a) * 4.2, Math.sin(a) * 17.5);
    }
  });

  return (
    <group>
      {/* Starfield */}
      <points geometry={starGeo}>
        <pointsMaterial size={0.18} color="#dbeafe" transparent opacity={0.85} sizeAttenuation />
      </points>

      {/* Black Hole Event Horizon Core */}
      <mesh>
        <sphereGeometry args={[2.8, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Gravitational Lensing + Photon Ring Billboard */}
      <mesh ref={billboardRef}>
        <planeGeometry args={[22, 22]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={gargantuaVertexShader}
          fragmentShader={gargantuaFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Tilted Equatorial Accretion Torus */}
      <mesh rotation={[Math.PI * 0.44, 0, 0.12]}>
        <torusGeometry args={[6.2, 0.35, 16, 96]} />
        <meshBasicMaterial color="#ff9f43" transparent opacity={0.22} />
      </mesh>

      {/* 41-Year Orbital Ring (2006 - 2046) */}
      <instancedMesh
        ref={ringRef}
        args={[undefined, undefined, ALL_YEAR_CHAMBERS.length]}
        onPointerMove={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) {
            setHoveredYear(ALL_YEAR_CHAMBERS[e.instanceId].year);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHoveredYear(null);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) {
            const meta = ALL_YEAR_CHAMBERS[e.instanceId];
            jumpToYear(meta.year);
          }
        }}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.2} metalness={0.8} toneMapped={false} />
      </instancedMesh>

      {/* Hover Tooltip */}
      {hoveredYear !== null && (
        <Html center position={[0, 5.2, 0]} style={{ pointerEvents: 'none' }}>
          <div className="rounded-xl border border-amber-300/30 bg-slate-950/85 px-3 py-1.5 text-center backdrop-blur-md">
            <div className="font-mono-tech text-sm font-bold text-amber-300">
              {hoveredYear} {hoveredYear === 2046 && !unlocked2046 ? '🔒 VIP' : ''}
            </div>
            <div className="text-[11px] text-slate-300">Cliquer pour plonger</div>
          </div>
        </Html>
      )}

      {/* Wing II Satellite — 2018 Namib Explorateurs */}
      <group ref={wing2Ref}>
        <Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              enterWing('explorer');
            }}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            <icosahedronGeometry args={[0.95, 1]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={1.2}
              wireframe
            />
          </mesh>
          <Html center position={[0, 1.5, 0]} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-amber-400/40 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-medium text-amber-300 backdrop-blur">
              Aile II · Explorateurs (2018)
            </div>
          </Html>
        </Float>
      </group>

      {/* Wing III Satellite — 2020 Surfrider Océan */}
      <group ref={wing3Ref}>
        <Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              enterWing('ocean');
            }}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            <torusGeometry args={[0.85, 0.25, 16, 40]} />
            <meshStandardMaterial
              color="#06b6d4"
              emissive="#06b6d4"
              emissiveIntensity={1.2}
              wireframe
            />
          </mesh>
          <Html center position={[0, 1.5, 0]} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-cyan-400/40 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300 backdrop-blur">
              Aile III · Océan Surfrider (2020)
            </div>
          </Html>
        </Float>
      </group>
    </group>
  );
}
