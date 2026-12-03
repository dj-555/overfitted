'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerInput } from '@/lib/controls';
import type { ExhibitArtifact } from '@/types/museum';
import { useMuseumStore } from '@/store/useMuseumStore';

interface PedestalSpot {
  exhibit: ExhibitArtifact;
  position: [number, number, number];
}

interface PlayerControllerProps {
  pedestals: PedestalSpot[];
}

export function PlayerController({ pedestals }: PlayerControllerProps) {
  const { camera, gl } = useThree();
  const activeModal = useMuseumStore((s) => s.activeModal);
  const selectedWallMedia = useMuseumStore((s) => s.selectedWallMedia);
  const setNearbyExhibitId = useMuseumStore((s) => s.setNearbyExhibitId);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);

  const keys = useRef<Record<string, boolean>>({});
  const yaw = useRef(0);
  const pitch = useRef(-0.02);
  // Start elevated at [0, 2.8, 11.0] and smoothly glide down to eye-level [0, 1.75, 8.8]
  const pos = useRef(new THREE.Vector3(0, 2.85, 11.0));
  const introGlide = useRef(0);
  const velY = useRef(0);
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const nearestRef = useRef<string | null>(null);

  useEffect(() => {
    pos.current.set(0, 2.85, 11.0);
    introGlide.current = 0;
    yaw.current = 0;
    pitch.current = -0.02;
    velY.current = 0;
    camera.position.copy(pos.current);
  }, [camera]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      keys.current[e.code] = true;

      if (e.code === 'KeyE' && nearestRef.current && !useMuseumStore.getState().activeModal) {
        e.preventDefault();
        selectExhibit(nearestRef.current);
      }
      if (e.code === 'Space' && pos.current.y <= 1.78) {
        velY.current = 3.6;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragging.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      yaw.current -= dx * 0.0038;
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * 0.0032, -0.85, 0.85);
    };
    const onPointerUp = () => {
      dragging.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      setNearbyExhibitId(null);
    };
  }, [gl, selectExhibit, setNearbyExhibitId]);

  useFrame((_, delta) => {
    if (activeModal || selectedWallMedia) return;
    const dt = Math.min(delta, 0.05);

    // Smooth gallery glide-in on arrival from Gargantua
    if (introGlide.current < 1) {
      introGlide.current = Math.min(1, introGlide.current + dt * 1.5);
      const ease = 1 - Math.pow(1 - introGlide.current, 3);
      pos.current.y = THREE.MathUtils.lerp(2.85, 1.75, ease);
      pos.current.z = THREE.MathUtils.lerp(11.0, 8.8, ease);
    }

    if (playerInput.yawDelta !== 0 || playerInput.pitchDelta !== 0) {
      yaw.current -= playerInput.yawDelta * dt * 2.2;
      pitch.current = THREE.MathUtils.clamp(
        pitch.current - playerInput.pitchDelta * dt * 1.8,
        -0.85,
        0.85
      );
    }

    const k = keys.current;
    let moveForward = playerInput.forward;
    let moveStrafe = playerInput.strafe;

    if (k['KeyW'] || k['KeyZ'] || k['ArrowUp']) moveForward += 1;
    if (k['KeyS'] || k['ArrowDown']) moveForward -= 1;
    if (k['KeyD'] || k['ArrowRight']) moveStrafe += 1;
    if (k['KeyA'] || k['KeyQ'] || k['ArrowLeft']) moveStrafe -= 1;

    const isSprint = Boolean(k['ShiftLeft'] || k['ShiftRight'] || playerInput.sprint);
    const speed = isSprint ? 8.2 : 5.2;

    const forwardVec = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const rightVec = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));

    const moveDir = new THREE.Vector3()
      .addScaledVector(forwardVec, moveForward)
      .addScaledVector(rightVec, moveStrafe);

    if (moveDir.lengthSq() > 1) moveDir.normalize();
    pos.current.addScaledVector(moveDir, speed * dt);

    if (introGlide.current >= 1 && (pos.current.y > 1.75 || velY.current !== 0)) {
      pos.current.y += velY.current * dt;
      velY.current -= 7.5 * dt;
      if (pos.current.y <= 1.75) {
        pos.current.y = 1.75;
        velY.current = 0;
      }
    }

    const radialDist = Math.hypot(pos.current.x, pos.current.z);
    if (radialDist > 12.6) {
      const scale = 12.6 / radialDist;
      pos.current.x *= scale;
      pos.current.z *= scale;
    }

    const dxCenter = pos.current.x;
    const dzCenter = pos.current.z + 1.0;
    const dCenter = Math.hypot(dxCenter, dzCenter);
    if (dCenter < 1.65 && dCenter > 0.001) {
      pos.current.x = (dxCenter / dCenter) * 1.65;
      pos.current.z = -1.0 + (dzCenter / dCenter) * 1.65;
    }

    let closestId: string | null = null;
    let closestDist = 3.2;

    for (const p of pedestals) {
      const dx = pos.current.x - p.position[0];
      const dz = pos.current.z - p.position[2];
      const dist = Math.hypot(dx, dz);

      if (dist < 1.25 && dist > 0.001) {
        pos.current.x = p.position[0] + (dx / dist) * 1.25;
        pos.current.z = p.position[2] + (dz / dist) * 1.25;
      }

      if (dist < closestDist) {
        closestDist = dist;
        closestId = p.exhibit.id;
      }
    }

    if (nearestRef.current !== closestId) {
      nearestRef.current = closestId;
      setNearbyExhibitId(closestId);
    }

    const bob =
      moveDir.lengthSq() > 0.05 && pos.current.y <= 1.76
        ? Math.sin(performance.now() * 0.01) * 0.04
        : 0;

    camera.position.set(pos.current.x, pos.current.y + bob, pos.current.z);
    const euler = new THREE.Euler(pitch.current, yaw.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
  });

  return null;
}
