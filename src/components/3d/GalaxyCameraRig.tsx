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
  const desiredCamPos = useRef(new THREE.Vector3(0, 13, 36));
  const wasFocusedKey = useRef<string | null>(null);

  // Smooth plunge curve state
  const plungeStartPos = useRef(new THREE.Vector3());
  const plungeCtrlPos = useRef(new THREE.Vector3());
  const plungeEndPos = useRef(new THREE.Vector3(0, 0.3, 2.2));
  const plungeClock = useRef(0);
  const lookTarget = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (viewMode === 'plunging') {
      plungeClock.current = 0;
      plungeStartPos.current.copy(camera.position);
      // Curved tangent arc around Gargantua so it sweeps smoothly rather than snapping
      plungeCtrlPos.current.set(
        camera.position.x * 0.45 + 3.5,
        camera.position.y * 0.35 + 1.8,
        camera.position.z * 0.45 - 2.0
      );
      plungeEndPos.current.set(0, 0.25, 2.1);
    } else if (viewMode === 'hub') {
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = 45;
        camera.updateProjectionMatrix();
      }
    }
  }, [viewMode, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (viewMode === 'plunging') {
      plungeClock.current += dt;
      const t = Math.min(1, plungeClock.current / 0.82);
      // Smooth cubic ease-in-out
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      // Quadratic Bezier curve into the photon ring
      const inv = 1 - ease;
      const bx =
        inv * inv * plungeStartPos.current.x +
        2 * inv * ease * plungeCtrlPos.current.x +
        ease * ease * plungeEndPos.current.x;
      const by =
        inv * inv * plungeStartPos.current.y +
        2 * inv * ease * plungeCtrlPos.current.y +
        ease * ease * plungeEndPos.current.y;
      const bz =
        inv * inv * plungeStartPos.current.z +
        2 * inv * ease * plungeCtrlPos.current.z +
        ease * ease * plungeEndPos.current.z;

      camera.position.set(bx, by, bz);
      lookTarget.current.lerp(new THREE.Vector3(0, 0, 0), 0.14);
      camera.lookAt(lookTarget.current);

      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(45, 68, ease);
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
        controlsRef.current.target.lerp(desiredTarget.current, 0.12);

        if (wasFocusedKey.current !== key) {
          const radial = new THREE.Vector3(pos[0], 0, pos[2]).normalize();
          desiredCamPos.current.set(
            pos[0] + radial.x * 4.5,
            pos[1] + 1.9,
            pos[2] + radial.z * 4.5
          );
          camera.position.lerp(desiredCamPos.current, 0.15);
          if (camera.position.distanceTo(desiredCamPos.current) < 0.75) {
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
      dampingFactor={0.055}
      minDistance={focusedPlanet ? 2.4 : 8}
      maxDistance={58}
      maxPolarAngle={Math.PI * 0.82}
    />
  );
}
