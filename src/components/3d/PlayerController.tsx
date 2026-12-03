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
  const teleportSpot = useMuseumStore((s) => s.teleportSpot);
  const teleportToSpot = useMuseumStore((s) => s.teleportToSpot);
  const setNearbyExhibitId = useMuseumStore((s) => s.setNearbyExhibitId);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);

  const keys = useRef<Record<string, boolean>>({});
  // Face slightly toward the sunlit left gallery wall + far rotunda on arrival
  const yaw = useRef(0.35);
  const pitch = useRef(-0.01);
  const pos = useRef(new THREE.Vector3(1.5, 2.75, 12.2));
  const introGlide = useRef(0);
  const velY = useRef(0);
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const nearestRef = useRef<string | null>(null);

  useEffect(() => {
    pos.current.set(1.5, 2.75, 12.2);
    introGlide.current = 0;
    yaw.current = 0.35;
    pitch.current = -0.01;
    velY.current = 0;
    camera.position.copy(pos.current);
  }, [camera]);

  const targetGlidePos = useRef<THREE.Vector3 | null>(null);
  const targetGlideYaw = useRef<number | null>(null);

  // Smooth waypoint glide when user clicks a floor light-ring or activates 3D Hologram Projector
  useEffect(() => {
    if (!teleportSpot) return;
    targetGlidePos.current = new THREE.Vector3(teleportSpot[0], 1.75, teleportSpot[2]);
    // If waypoint is near left wall (x < -2), face left wall (+PI/2); otherwise face straight at Hologram (0)
    targetGlideYaw.current = teleportSpot[0] < -2 ? Math.PI / 2 : 0;
    pitch.current = 0.03;
    teleportToSpot(null);
  }, [teleportSpot, teleportToSpot]);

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

    if (introGlide.current < 1) {
      introGlide.current = Math.min(1, introGlide.current + dt * 1.45);
      const ease = 1 - Math.pow(1 - introGlide.current, 3);
      pos.current.y = THREE.MathUtils.lerp(2.75, 1.75, ease);
      pos.current.z = THREE.MathUtils.lerp(12.2, 10.2, ease);
    }

    if (targetGlidePos.current) {
      pos.current.lerp(targetGlidePos.current, 0.12);
      if (targetGlideYaw.current !== null) {
        yaw.current = THREE.MathUtils.lerp(yaw.current, targetGlideYaw.current, 0.12);
      }
      if (pos.current.distanceTo(targetGlidePos.current) < 0.15) {
        targetGlidePos.current = null;
        targetGlideYaw.current = null;
      }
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

    if (k['KeyW'] || k['KeyZ'] || k['ArrowUp']) {
      moveForward += 1;
      targetGlidePos.current = null;
    }
    if (k['KeyS'] || k['ArrowDown']) {
      moveForward -= 1;
      targetGlidePos.current = null;
    }
    if (k['KeyD'] || k['ArrowRight']) {
      moveStrafe += 1;
      targetGlidePos.current = null;
    }
    if (k['KeyA'] || k['KeyQ'] || k['ArrowLeft']) {
      moveStrafe -= 1;
      targetGlidePos.current = null;
    }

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

    // Rectangular Grand Gallery Hall Bounds (x in [-8.6, 8.6], z in [-13.2, 13.8])
    pos.current.x = THREE.MathUtils.clamp(pos.current.x, -8.6, 8.6);
    pos.current.z = THREE.MathUtils.clamp(pos.current.z, -12.6, 13.8);

    let closestId: string | null = null;
    let closestDist = 3.2;

    for (const p of pedestals) {
      const dx = pos.current.x - p.position[0];
      const dz = pos.current.z - p.position[2];
      const dist = Math.hypot(dx, dz);

      if (dist < 1.15 && dist > 0.001) {
        pos.current.x = p.position[0] + (dx / dist) * 1.15;
        pos.current.z = p.position[2] + (dz / dist) * 1.15;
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
