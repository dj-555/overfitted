'use client';

import React, { Suspense, lazy, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import type * as THREE from 'three';

const LazySpline = lazy(() => import('@splinetool/react-spline'));

/**
 * Optional Spline 3D HTML overlay wrapper (when NEXT_PUBLIC_SPLINE_SCENE_URL is set)
 * paired with a kinetic sunlit glass-and-gold Iconic-Mints-style floating sculpture inside R3F.
 */
export function SplineHtmlPortal() {
  const splineUrl = process.env.NEXT_PUBLIC_SPLINE_SCENE_URL;
  if (!splineUrl) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 opacity-90">
      <Suspense fallback={null}>
        <LazySpline scene={splineUrl} />
      </Suspense>
    </div>
  );
}

export function KineticMuseumSculpture({ accentColor }: { accentColor: string }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const midRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerRef.current) {
      outerRef.current.rotation.z = t * 0.22;
      outerRef.current.rotation.y = Math.sin(t * 0.3) * 0.25;
    }
    if (midRef.current) {
      midRef.current.rotation.z = -t * 0.34;
      midRef.current.rotation.x = Math.cos(t * 0.28) * 0.3;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y = t * 0.5;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.35}>
      <group position={[0, 4.1, -13.2]}>
        <mesh ref={outerRef} castShadow>
          <torusGeometry args={[2.3, 0.08, 16, 4]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh ref={midRef} castShadow>
          <torusGeometry args={[1.65, 0.07, 16, 4]} />
          <meshStandardMaterial color={accentColor} metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh ref={innerRef} castShadow>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color="#fef3c7"
            metalness={0.92}
            roughness={0.1}
            emissive={accentColor}
            emissiveIntensity={0.25}
          />
        </mesh>
      </group>
    </Float>
  );
}
