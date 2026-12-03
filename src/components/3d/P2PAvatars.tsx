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

  useFrame(({ camera }) => {
    // Broadcast our exact walkable or orbital position throttled at 10 Hz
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
          grp.position.lerp(new THREE.Vector3(pose.x, 0, pose.z), 0.16);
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
            /* Walkable 3D Astronaut Visitor Avatar */
            <group>
              {/* Suit Torso */}
              <mesh position={[0, 0.95, 0]}>
                <capsuleGeometry args={[0.26, 0.65, 8, 16]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.4} />
              </mesh>
              {/* Helmet + Glowing Gold/Accent Visor */}
              <mesh position={[0, 1.62, 0]}>
                <sphereGeometry args={[0.24, 20, 20]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.5} />
              </mesh>
              <mesh position={[0, 1.62, 0.14]}>
                <sphereGeometry args={[0.16, 16, 16]} />
                <meshStandardMaterial
                  color={peer.color}
                  emissive={peer.color}
                  emissiveIntensity={1.2}
                />
              </mesh>
              {/* Floor Aura Ring */}
              <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.35, 0.45, 24]} />
                <meshBasicMaterial color={peer.color} transparent opacity={0.75} />
              </mesh>
            </group>
          ) : (
            /* Orbital Explorer Probe in Galaxy Hub */
            <mesh>
              <sphereGeometry args={[0.34, 16, 16]} />
              <meshStandardMaterial
                color={peer.color}
                emissive={peer.color}
                emissiveIntensity={1.4}
              />
            </mesh>
          )}

          <Html
            center
            position={[0, isWalkable ? 2.15 : 0.7, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-full border border-white/20 bg-slate-950/85 px-2.5 py-0.5 text-[10px] font-semibold text-slate-100 backdrop-blur">
              {peer.name}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}
