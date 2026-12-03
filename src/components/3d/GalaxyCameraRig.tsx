'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { livePlanetPositions } from '@/lib/controls';
import { useMuseumStore } from '@/store/useMuseumStore';

export function GalaxyCameraRig() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const focusedPlanet = useMuseumStore((s) => s.focusedPlanet);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const desiredCamPos = useRef(new THREE.Vector3(0, 14, 38));
  const wasFocusedKey = useRef<string | null>(null);
  const plungeClock = useRef(0);

  useEffect(() => {
    if (viewMode === 'plunging') {
      plungeClock.current = 0;
    } else if (viewMode === 'hub') {
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = 45;
        camera.updateProjectionMatrix();
      }
    }
  }, [viewMode, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Cinematic Spaghettification Plunge into Gargantua's Event Horizon!
    if (viewMode === 'plunging') {
      plungeClock.current += dt;
      const p = Math.min(1, plungeClock.current / 0.92);
      const easeIn = p * p * p;

      camera.position.lerp(new THREE.Vector3(0, 0.2, 1.8), 0.08 + easeIn * 0.28);
      camera.lookAt(0, 0, 0);

      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(45, 92, easeIn);
        camera.updateProjectionMatrix();
      }
      return;
    }

    if (viewMode !== 'hub' || !controlsRef.current) return;

    const key = focusedPlanet
      ? focusedPlanet.kind === 'year'
        ? `year-${focusedPlanet.year}`
        : `wing-${focusedPlanet.wing}`
      : null;

    if (key) {
      const pos = livePlanetPositions.get(key);
      if (pos) {
        desiredTarget.current.set(pos[0], pos[1], pos[2]);
        controlsRef.current.target.lerp(desiredTarget.current, 0.1);

        // On initial selection of a planet, glide camera smoothly close to it (StarsAndPlanets feel)
        if (wasFocusedKey.current !== key) {
          const radial = new THREE.Vector3(pos[0], 0, pos[2]).normalize();
          desiredCamPos.current.set(
            pos[0] + radial.x * 4.8,
            pos[1] + 2.1,
            pos[2] + radial.z * 4.8
          );
          camera.position.lerp(desiredCamPos.current, 0.14);
          if (camera.position.distanceTo(desiredCamPos.current) < 0.8) {
            wasFocusedKey.current = key;
          }
        }
      }
    } else {
      wasFocusedKey.current = null;
      desiredTarget.current.set(0, 0, 0);
      controlsRef.current.target.lerp(desiredTarget.current, 0.08);
    }

    controlsRef.current.update();
  });

  if (viewMode !== 'hub') return null;

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={focusedPlanet ? 2.4 : 8}
      maxDistance={58}
      maxPolarAngle={Math.PI * 0.82}
    />
  );
}
