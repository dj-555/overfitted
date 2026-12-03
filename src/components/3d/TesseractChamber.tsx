'use client';

import { useMemo } from 'react';
import { getEraForYear, getExhibitsForYear } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ExhibitPedestal } from './ExhibitPedestal';

export function TesseractChamber() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);

  const era = getEraForYear(activeYear);
  const yearExhibits = useMemo(
    () => getExhibitsForYear(activeYear, exhibits),
    [activeYear, exhibits]
  );

  return (
    <group>
      {/* Ambient & Era Lighting */}
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 7, 4]} intensity={2.2} color={era.accentColor} />
      <pointLight position={[-6, 3, -4]} intensity={1.2} color="#ffffff" />

      {/* Tesseract Architectural Grid */}
      <gridHelper args={[36, 36, era.accentColor, '#1e293b']} position={[0, -1.5, 0]} />
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[22, 11, 22]} />
        <meshBasicMaterial color={era.accentColor} wireframe transparent opacity={0.1} />
      </mesh>

      {/* Semi-circle Exhibit Pedestals */}
      {yearExhibits.map((ex, idx) => {
        const count = yearExhibits.length;
        const angle = count === 1 ? 0 : ((idx / (count - 1)) - 0.5) * Math.PI * 0.72;
        const radius = 6.2;
        const x = Math.sin(angle) * radius;
        const z = -Math.cos(angle) * radius + 2.0;
        return <ExhibitPedestal key={ex.id} exhibit={ex} position={[x, 0, z]} />;
      })}
    </group>
  );
}
