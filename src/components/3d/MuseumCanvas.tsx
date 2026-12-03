'use client';

import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useMuseumStore } from '@/store/useMuseumStore';
import { GargantuaHub } from './GargantuaHub';
import { GalaxyCameraRig } from './GalaxyCameraRig';
import { WormholeWarp } from './WormholeWarp';
import { WalkableGallery } from './WalkableGallery';
import { CasinoLounge3D } from './CasinoLounge3D';
import { P2PAvatars } from './P2PAvatars';

export function MuseumCanvas() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);

  const isGalaxy = viewMode === 'hub' || viewMode === 'plunging';
  const isWalkable =
    viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean';

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={lowGpuMode ? [1, 1] : [1, 1.75]}
        camera={{
          position: [0, 14, 38],
          fov: 45,
        }}
        gl={{ antialias: !lowGpuMode, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#03050a']} />

        {isGalaxy && <GargantuaHub />}
        {isGalaxy && <GalaxyCameraRig />}

        {viewMode === 'warping' && <WormholeWarp />}
        {isWalkable && <WalkableGallery />}
        {viewMode === 'casino-3d' && <CasinoLounge3D />}

        <P2PAvatars />

        {!lowGpuMode && (
          <EffectComposer>
            <Bloom luminanceThreshold={0.72} mipmapBlur intensity={0.9} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
