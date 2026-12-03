'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getEraForYear } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';
import { wormholeFragmentShader, wormholeVertexShader } from '@/shaders/wormhole.glsl';

export function WormholeWarp() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const era = getEraForYear(activeYear);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAccentColor: { value: new THREE.Color(era.accentColor) },
    }),
    [era.accentColor]
  );

  useFrame(({ clock, camera }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
    if (meshRef.current) {
      meshRef.current.position.copy(camera.position);
      meshRef.current.quaternion.copy(camera.quaternion);
      meshRef.current.translateZ(-4);
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[16, 12]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={wormholeVertexShader}
        fragmentShader={wormholeFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
