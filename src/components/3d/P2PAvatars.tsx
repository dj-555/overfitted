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

  useFrame(({ camera }) => {
    // Broadcast our camera position throttled at 10 Hz
    p2pManager.broadcastPose({
      x: Number(camera.position.x.toFixed(2)),
      y: Number(camera.position.y.toFixed(2)),
      z: Number(camera.position.z.toFixed(2)),
      name: localPeerName,
      color: localPeerColor,
      room: roomLabel,
    });

    // Smoothly interpolate remote peer orbs
    Object.keys(peers).forEach((peerId) => {
      const pose = livePeerPoses.get(peerId);
      const grp = groupRefs.current[peerId];
      if (pose && grp) {
        grp.position.lerp(new THREE.Vector3(pose.x * 0.35, Math.max(0.5, pose.y * 0.25), pose.z * 0.35), 0.12);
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
          position={[0, 1.5, 4]}
        >
          <mesh>
            <sphereGeometry args={[0.32, 16, 16]} />
            <meshStandardMaterial
              color={peer.color}
              emissive={peer.color}
              emissiveIntensity={1.3}
            />
          </mesh>
          <Html center position={[0, 0.7, 0]} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-white/20 bg-slate-950/85 px-2 py-0.5 text-[10px] text-slate-200 backdrop-blur">
              {peer.name}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}
