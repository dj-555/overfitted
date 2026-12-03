'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { EnrichedMedia } from '@/types/knowledge';
import { useMuseumStore } from '@/store/useMuseumStore';

interface HolographicWallScreenProps {
  media: EnrichedMedia;
  position: [number, number, number];
  rotation: [number, number, number];
  accentColor: string;
  isGlitched?: boolean;
}

function toProxyUrl(rawUrl: string): string {
  if (rawUrl.startsWith('data:') || rawUrl.startsWith('/')) return rawUrl;
  return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
}

/**
 * Renders a bright, Iconic-Mints-style museum gallery frame + wall plaque
 * directly on the curved gallery wall using our CORS-safe /api/image-proxy.
 */
export function HolographicWallScreen({
  media,
  position,
  rotation,
  accentColor,
  isGlitched = false,
}: HolographicWallScreenProps) {
  const selectWallMedia = useMuseumStore((s) => s.selectWallMedia);
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  const canvas = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 896;
    c.height = 600;
    return c;
  }, []);

  useEffect(() => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawMuseumWallExhibit = (img: HTMLImageElement | null) => {
      // Warm dark gallery matte background
      ctx.fillStyle = '#0b101d';
      ctx.fillRect(0, 0, 896, 600);

      if (img) {
        const targetW = 856;
        const targetH = 420;
        const scale = Math.max(targetW / img.width, targetH / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const ox = 20 + (targetW - w) / 2;
        const oy = 20 + (targetH - h) / 2;

        ctx.save();
        ctx.beginPath();
        ctx.rect(20, 20, targetW, targetH);
        ctx.clip();
        if (isGlitched) {
          ctx.translate(896, 460);
          ctx.scale(-1, -1);
        }
        ctx.drawImage(img, ox, oy, w, h);
        ctx.restore();
      } else {
        // Luminous architectural loading / fallback artwork
        const grad = ctx.createLinearGradient(20, 20, 876, 440);
        grad.addColorStop(0, '#111827');
        grad.addColorStop(0.5, `${accentColor}33`);
        grad.addColorStop(1, '#090d16');
        ctx.fillStyle = grad;
        ctx.fillRect(20, 20, 856, 420);

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(448, 230, 88, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crisp Wall Museum Plaque beneath the artwork
      ctx.fillStyle = '#070a12';
      ctx.fillRect(20, 452, 856, 128);

      ctx.fillStyle = isGlitched ? '#f43f5e' : accentColor;
      ctx.fillRect(20, 452, 856, 3);

      // Source & Year pill
      ctx.font = '600 17px monospace';
      ctx.fillStyle = isGlitched ? '#fda4af' : accentColor;
      ctx.fillText(
        `${media.sourceName.toUpperCase()}  ·  ARCHIVE ${media.year}${
          isGlitched ? '  ·  ⚠ ANOMALIE' : ''
        }`,
        38,
        486
      );

      // Artwork Title
      ctx.font = '700 26px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(media.title.slice(0, 52), 38, 522);

      // Description line
      ctx.font = '400 17px sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(media.description.slice(0, 86) + '…', 38, 556);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setTexture(tex);
    };

    drawMuseumWallExhibit(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawMuseumWallExhibit(img);
    img.onerror = () => drawMuseumWallExhibit(null);
    img.src = toProxyUrl(media.imageUrl);
  }, [canvas, media, accentColor, isGlitched]);

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        selectWallMedia(media);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Architectural Brushed-Metal Gallery Frame */}
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[4.45, 3.05, 0.14]} />
        <meshStandardMaterial
          color={hovered ? '#1e293b' : '#0f172a'}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Subtle Warm Backlit Halo Rim */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[4.3, 2.9]} />
        <meshBasicMaterial
          color={isGlitched ? '#f43f5e' : accentColor}
          transparent
          opacity={hovered ? 0.85 : 0.38}
        />
      </mesh>

      {/* Bright Illuminated Wall Photograph + Plaque */}
      <mesh position={[0, 0, 0.01]} scale={hovered ? 1.02 : 1.0}>
        <planeGeometry args={[4.16, 2.78]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#111827" />
        )}
      </mesh>
    </group>
  );
}
