'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { EnrichedMedia } from '@/types/knowledge';

interface HolographicWallScreenProps {
  media: EnrichedMedia;
  position: [number, number, number];
  rotation: [number, number, number];
  accentColor: string;
  isGlitched?: boolean;
}

/**
 * Renders real NASA / Wikipedia photographs onto a 3D museum gallery frame.
 * Draws onto an offscreen HTML5 Canvas so text captions, source badges, and
 * CORS/offline fallbacks always render crisply in WebGL with zero errors.
 */
export function HolographicWallScreen({
  media,
  position,
  rotation,
  accentColor,
  isGlitched = false,
}: HolographicWallScreenProps) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  const baseCanvas = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 480;
    return c;
  }, []);

  useEffect(() => {
    if (!baseCanvas) return;
    const ctx = baseCanvas.getContext('2d');
    if (!ctx) return;

    const drawFrame = (img: HTMLImageElement | null) => {
      ctx.fillStyle = '#050914';
      ctx.fillRect(0, 0, 768, 480);

      if (img) {
        // Cover-fit image in upper 365px
        const scale = Math.max(768 / img.width, 365 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const ox = (768 - w) / 2;
        const oy = (365 - h) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 768, 365);
        ctx.clip();
        if (isGlitched) {
          // Upside-down / mirror glitch effect on frame!
          ctx.translate(768, 365);
          ctx.scale(-1, -1);
        }
        ctx.drawImage(img, ox, oy, w, h);
        ctx.restore();
      } else {
        // Futuristic procedural schematic fallback
        const grad = ctx.createRadialGradient(384, 182, 20, 384, 182, 260);
        grad.addColorStop(0, `${accentColor}55`);
        grad.addColorStop(1, '#050914');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 768, 365);

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(384, 182, 85, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Bottom museum plaque bar
      ctx.fillStyle = 'rgba(3, 7, 18, 0.94)';
      ctx.fillRect(0, 365, 768, 115);

      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 363, 768, 3);

      // Source badge
      ctx.font = 'bold 18px monospace';
      ctx.fillStyle = accentColor;
      ctx.fillText(`SOURCE LIVE : ${media.sourceName.toUpperCase()} · ${media.year}`, 26, 398);

      // Title
      ctx.font = 'bold 24px sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(media.title.slice(0, 48), 26, 432);

      // Description snippet
      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(media.description.slice(0, 74) + '...', 26, 460);

      const tex = new THREE.CanvasTexture(baseCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setTexture(tex);
    };

    drawFrame(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawFrame(img);
    img.onerror = () => drawFrame(null);
    img.src = media.imageUrl;
  }, [baseCanvas, media, accentColor, isGlitched]);

  return (
    <group position={position} rotation={rotation}>
      {/* Sleek Museum Backing Frame */}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[4.3, 2.75, 0.1]} />
        <meshStandardMaterial color="#0b1120" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Luminous Trim Border */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[4.18, 2.63]} />
        <meshBasicMaterial color={isGlitched ? '#f43f5e' : accentColor} transparent opacity={0.45} />
      </mesh>

      {/* Live API Image Canvas Screen */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[4.08, 2.54]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#0f172a" />
        )}
      </mesh>
    </group>
  );
}
