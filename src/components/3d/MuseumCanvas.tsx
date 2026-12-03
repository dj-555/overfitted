'use client';

import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useMuseumStore } from '@/store/useMuseumStore';
import { GargantuaHub } from './GargantuaHub';
import { GalaxyCameraRig } from './GalaxyCameraRig';
import { WalkableGallery } from './WalkableGallery';
import { CasinoLounge3D } from './CasinoLounge3D';
import { P2PAvatars } from './P2PAvatars';

export function MuseumCanvas() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);

  const isGalaxy = viewMode === 'hub' || viewMode === 'plunging' || viewMode === 'warping';
  const isWalkable =
    viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean';

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows={!lowGpuMode}
        dpr={lowGpuMode ? [1, 1] : [1, 1.75]}
        camera={{
          position: [0, 13, 36],
          fov: 45,
        }}
        gl={{ antialias: !lowGpuMode, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#04060d']} />

        {isGalaxy && <GargantuaHub />}
        {isGalaxy && <GalaxyCameraRig />}

        {isWalkable && <WalkableGallery />}
        {viewMode === 'casino-3d' && <CasinoLounge3D />}

        <P2PAvatars />

        {/* Bloom only in Cosmic Galaxy & Casino so sunlit white Iconic Mints gallery walls stay crisp */}
        {!lowGpuMode && !isWalkable && (
          <EffectComposer>
            <Bloom
              luminanceThreshold={0.72}
              mipmapBlur
              intensity={viewMode === 'plunging' ? 2.1 : 0.85}
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
