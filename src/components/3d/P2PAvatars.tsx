'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { livePeerPoses, p2pManager } from '@/lib/p2p';
import { useMuseumStore } from '@/store/useMuseumStore';

export function P2PAvatars() {
  const peers = useMuseumStore((s) => s.peers);
  const localPeerName = useMuseumStore((s) => s.localPeerName);
  const localPeerColor = useMuseumStore((s) => s.localPeerColor);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);

  const groupRefs = useRef<Record<string, THREE.Group | null>>({});

  const roomLabel = viewMode === 'chamber' ? `year-${activeYear}` : viewMode;
  const isWalkable =
    viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean';

  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime();
    p2pManager.broadcastPose({
      x: Number(camera.position.x.toFixed(2)),
      y: Number(camera.position.y.toFixed(2)),
      z: Number(camera.position.z.toFixed(2)),
      name: localPeerName,
      color: localPeerColor,
      room: roomLabel,
    });

    Object.keys(peers).forEach((peerId) => {
      const pose = livePeerPoses.get(peerId);
      const grp = groupRefs.current[peerId];
      if (pose && grp) {
        if (isWalkable) {
          grp.position.lerp(
            new THREE.Vector3(pose.x, Math.sin(t * 2.4) * 0.06, pose.z),
            0.16
          );
        } else {
          grp.position.lerp(
            new THREE.Vector3(pose.x * 0.35, Math.max(0.5, pose.y * 0.25), pose.z * 0.35),
            0.12
          );
        }
      }
    });
  });

  return (
    <group>
      {Object.values(peers).map((peer) => (
        <group
          key={peer.id}
          ref={(el) => {
            groupRefs.current[peer.id] = el;
          }}
          position={[1.5, isWalkable ? 0 : 1.5, 5]}
        >
          {isWalkable ? (
            /* Sleek Faceted Titanium Museum Explorer Drone/Avatar */
            <group>
              {/* Floating Dark Titanium Core */}
              <mesh position={[0, 1.38, 0]}>
                <octahedronGeometry args={[0.28, 1]} />
                <meshStandardMaterial color="#0f172a" metalness={0.92} roughness={0.18} />
              </mesh>
              {/* Luminous Equatorial Visor Ring */}
              <mesh position={[0, 1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.32, 0.032, 12, 36]} />
                <meshStandardMaterial
                  color={peer.color}
                  emissive={peer.color}
                  emissiveIntensity={1.6}
                />
              </mesh>
              {/* Sleek Tapered Lower Chassis */}
              <mesh position={[0, 0.88, 0]}>
                <cylinderGeometry args={[0.14, 0.05, 0.55, 8]} />
                <meshStandardMaterial color="#1e293b" metalness={0.88} roughness={0.24} />
              </mesh>
              {/* Subtle Floor Projection Ring */}
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.32, 0.4, 32]} />
                <meshBasicMaterial color={peer.color} transparent opacity={0.65} />
              </mesh>
            </group>
          ) : (
            <mesh>
              <octahedronGeometry args={[0.34, 1]} />
              <meshStandardMaterial
                color={peer.color}
                emissive={peer.color}
                emissiveIntensity={1.4}
              />
            </mesh>
          )}

          <Html
            center
            position={[0, isWalkable ? 1.95 : 0.7, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-lg border border-white/15 bg-[#060913]/90 px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-slate-100 backdrop-blur-md">
              {peer.name}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}
