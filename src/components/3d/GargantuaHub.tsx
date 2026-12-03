'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ALL_YEAR_CHAMBERS, getEraForYear } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';
import { gargantuaFragmentShader, gargantuaVertexShader } from '@/shaders/gargantua.glsl';
import { EarthPlanetNode } from './EarthPlanetNode';

export function GargantuaHub() {
  const focusedPlanet = useMuseumStore((s) => s.focusedPlanet);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);
  const viewMode = useMuseumStore((s) => s.viewMode);

  const focusPlanet = useMuseumStore((s) => s.focusPlanet);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);

  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const billboardRef = useRef<THREE.Mesh>(null);
  const galaxyRef = useRef<THREE.Points>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWarpIntensity: { value: 0 },
    }),
    []
  );

  // Coherent Golden-Core to Deep-Space Spiral Galaxy Dust
  const galaxyGeo = useMemo(() => {
    const count = lowGpuMode ? 3500 : 9000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const innerGold = new THREE.Color('#ffb347');
    const warmAmber = new THREE.Color('#ea580c');
    const cosmicBlue = new THREE.Color('#60a5fa');
    const outerViolet = new THREE.Color('#c084fc');
    const temp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      if (i < count * 0.75) {
        const radius = 7.2 + Math.pow(Math.random(), 0.85) * 40.0;
        const armAngle = ((i % 4) / 4) * Math.PI * 2;
        const spinAngle = radius * 0.24;
        const spread = (Math.random() - 0.5) * 2.5;
        const angle = armAngle + spinAngle + (Math.random() - 0.5) * 0.42;

        positions[i * 3] = Math.cos(angle) * radius + spread;
        positions[i * 3 + 1] = (Math.random() - 0.5) * (1.4 + radius * 0.035);
        positions[i * 3 + 2] = Math.sin(angle) * radius + spread;

        const t = Math.min(1, (radius - 7.2) / 38.0);
        if (t < 0.28) {
          temp.copy(innerGold).lerp(warmAmber, t / 0.28);
        } else if (t < 0.65) {
          temp.copy(warmAmber).lerp(cosmicBlue, (t - 0.28) / 0.37);
        } else {
          temp.copy(cosmicBlue).lerp(outerViolet, (t - 0.65) / 0.35);
        }
      } else {
        const r = 50 + Math.random() * 65;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
        temp.set('#f1f5f9');
      }

      colors[i * 3] = temp.r;
      colors[i * 3 + 1] = temp.g;
      colors[i * 3 + 2] = temp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [lowGpuMode]);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = t;
      shaderRef.current.uniforms.uWarpIntensity.value = viewMode === 'plunging' ? 0.9 : 0.0;
    }
    if (billboardRef.current) {
      billboardRef.current.quaternion.copy(camera.quaternion);
    }
    if (galaxyRef.current) {
      galaxyRef.current.rotation.y = t * 0.012;
    }
  });

  return (
    <group
      onPointerMissed={() => {
        if (focusedPlanet) focusPlanet(null);
      }}
    >
      {/* Spiral Galaxy & Starfield */}
      <points ref={galaxyRef} geometry={galaxyGeo}>
        <pointsMaterial
          size={0.16}
          vertexColors
          transparent
          opacity={0.88}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Central Gargantua Hit Sphere */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          if (focusedPlanet) {
            if (focusedPlanet.kind === 'year') jumpToYear(focusedPlanet.year);
            else enterWing(focusedPlanet.wing);
          } else {
            jumpToYear(2026);
          }
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[2.9, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Unified Seamless Gargantua Gravitational Lensing + Golden Accretion Disk */}
      <mesh ref={billboardRef}>
        <planeGeometry args={[26, 26]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={gargantuaVertexShader}
          fragmentShader={gargantuaFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* 41 Realistic Orbiting Earths (2006 - 2046) */}
      {ALL_YEAR_CHAMBERS.map((meta, idx) => {
        const era = getEraForYear(meta.year);
        const isFocused =
          focusedPlanet?.kind === 'year' && focusedPlanet.year === meta.year;
        const radius = meta.year === 2046 ? 0.72 : meta.isMilestone ? 0.56 : 0.42;

        return (
          <EarthPlanetNode
            key={meta.year}
            planetKey={`year-${meta.year}`}
            label={String(meta.year)}
            sublabel={meta.breakthrough.slice(0, 28)}
            orbitRadius={meta.orbitRadius}
            orbitSpeed={meta.orbitSpeed}
            initialAngle={meta.initialAngle}
            inclination={((idx % 5) - 2) * 0.65}
            radius={radius}
            eraValue={era.eraIndex}
            seed={idx * 1.37 + 0.5}
            accentColor={meta.accentColor}
            hasRing={meta.year >= 2038 || meta.year === 2026}
            isMilestone={meta.isMilestone}
            isLocked={meta.year === 2046 && !unlocked2046}
            isFocused={isFocused}
            lowGpuMode={lowGpuMode}
            onSelect={() => focusPlanet({ kind: 'year', year: meta.year })}
            onDoubleSelect={() => jumpToYear(meta.year)}
          />
        );
      })}

      {/* Specialized Planet — Wing II: Namib Extreme Desert World (2018) */}
      <EarthPlanetNode
        planetKey="wing-explorer"
        label="Aile II · Namib (2018)"
        sublabel="Explorateurs Extrêmes"
        orbitRadius={22.5}
        orbitSpeed={0.032}
        initialAngle={0.95}
        inclination={3.4}
        radius={0.82}
        eraValue={3}
        seed={77.2}
        accentColor="#f59e0b"
        hasRing
        isMilestone
        isFocused={focusedPlanet?.kind === 'wing' && focusedPlanet.wing === 'explorer'}
        lowGpuMode={lowGpuMode}
        onSelect={() => focusPlanet({ kind: 'wing', wing: 'explorer' })}
        onDoubleSelect={() => enterWing('explorer')}
      />

      {/* Specialized Planet — Wing III: Surfrider Ocean World (2020) */}
      <EarthPlanetNode
        planetKey="wing-ocean"
        label="Aile III · Surfrider (2020)"
        sublabel="Océan & Surfeurs Citoyens"
        orbitRadius={24.5}
        orbitSpeed={0.028}
        initialAngle={4.1}
        inclination={-3.4}
        radius={0.84}
        eraValue={4}
        seed={91.6}
        accentColor="#06b6d4"
        hasRing
        isMilestone
        isFocused={focusedPlanet?.kind === 'wing' && focusedPlanet.wing === 'ocean'}
        lowGpuMode={lowGpuMode}
        onSelect={() => focusPlanet({ kind: 'wing', wing: 'ocean' })}
        onDoubleSelect={() => enterWing('ocean')}
      />
    </group>
  );
}
