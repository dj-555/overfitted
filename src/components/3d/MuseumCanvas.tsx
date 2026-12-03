'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useMuseumStore } from '@/store/useMuseumStore';
import { GargantuaHub } from './GargantuaHub';
import { WormholeWarp } from './WormholeWarp';
import { TesseractChamber } from './TesseractChamber';
import { WingExplorer } from './WingExplorer';
import { WingOcean } from './WingOcean';
import { P2PAvatars } from './P2PAvatars';

export function MuseumCanvas() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);

  const isHub = viewMode === 'hub';

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={lowGpuMode ? [1, 1] : [1, 1.75]}
        camera={{
          position: isHub ? [0, 8, 26] : [0, 2.2, 10],
          fov: 45,
        }}
        gl={{ antialias: !lowGpuMode, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#03050a']} />

        {viewMode === 'hub' && <GargantuaHub />}
        {viewMode === 'warping' && <WormholeWarp />}
        {viewMode === 'chamber' && <TesseractChamber />}
        {viewMode === 'wing-explorer' && <WingExplorer />}
        {viewMode === 'wing-ocean' && <WingOcean />}

        <P2PAvatars />

        <OrbitControls
          enableDamping
          dampingFactor={0.06}
          minDistance={isHub ? 9 : 3}
          maxDistance={isHub ? 42 : 18}
          maxPolarAngle={Math.PI * 0.78}
        />

        {!lowGpuMode && (
          <EffectComposer>
            <Bloom luminanceThreshold={0.75} mipmapBlur intensity={0.85} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
