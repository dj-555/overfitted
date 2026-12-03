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
 * Iconic-Mints-inspired museum artwork mounted flush on sunlit limestone walls,
 * paired with crisp architectural wall-painted caption text directly below/beside it.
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
  const [photoTex, setPhotoTex] = useState<THREE.CanvasTexture | null>(null);
  const [wallTextTex, setWallTextTex] = useState<THREE.CanvasTexture | null>(null);

  const photoCanvas = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 576;
    return c;
  }, []);

  const textCanvas = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 240;
    return c;
  }, []);

  // Draw crisp architectural museum typography directly onto a transparent wall decal canvas
  useEffect(() => {
    if (!textCanvas) return;
    const ctx = textCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 768, 240);

    // Bold Title (Poppins-style clean sans on sunlit plaster wall)
    ctx.fillStyle = isGlitched ? '#be123c' : '#18181b';
    ctx.font = '600 32px Poppins, sans-serif';
    ctx.fillText(media.title.slice(0, 34), 0, 42);

    ctx.fillStyle = '#52525b';
    ctx.font = '600 17px monospace';
    ctx.fillText(
      `${media.sourceName.toUpperCase()}  ·  ARCHIVE ${media.year}${
        isGlitched ? '  ·  ⚠ ANOMALIE' : ''
      }`,
      0,
      74
    );

    // Word-wrapped wall gallery caption
    ctx.fillStyle = '#27272a';
    ctx.font = '400 21px Poppins, sans-serif';
    const words = media.description.split(' ');
    let line = '';
    let y = 114;
    for (const w of words) {
      const test = line + w + ' ';
      if (ctx.measureText(test).width > 740 && line) {
        ctx.fillText(line.trim(), 0, y);
        line = w + ' ';
        y += 30;
        if (y > 220) break;
      } else {
        line = test;
      }
    }
    if (line && y <= 225) ctx.fillText(line.trim(), 0, y);

    const tex = new THREE.CanvasTexture(textCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    setWallTextTex(tex);
  }, [textCanvas, media, isGlitched]);

  // Draw bright real photograph inside gallery frame
  useEffect(() => {
    if (!photoCanvas) return;
    const ctx = photoCanvas.getContext('2d');
    if (!ctx) return;

    const drawPhoto = (img: HTMLImageElement | null) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 768, 576);

      if (img) {
        const scale = Math.max(768 / img.width, 576 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const ox = (768 - w) / 2;
        const oy = (576 - h) / 2;
        ctx.save();
        if (isGlitched) {
          ctx.translate(768, 576);
          ctx.scale(-1, -1);
        }
        ctx.drawImage(img, ox, oy, w, h);
        ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(0, 0, 768, 576);
        grad.addColorStop(0, '#e2e8f0');
        grad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 768, 576);

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(384, 288, 95, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${media.sourceName} · ${media.year}`, 384, 298);
      }

      const tex = new THREE.CanvasTexture(photoCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setPhotoTex(tex);
    };

    drawPhoto(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawPhoto(img);
    img.onerror = () => drawPhoto(null);
    img.src = toProxyUrl(media.imageUrl);
  }, [photoCanvas, media, accentColor, isGlitched]);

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
      {/* Crisp White / Iridescent Museum Gallery Outer Frame */}
      <mesh position={[0, 0.35, -0.04]} castShadow receiveShadow>
        <boxGeometry args={[3.95, 3.0, 0.12]} />
        <meshStandardMaterial
          color={hovered ? '#ffffff' : '#f1f5f9'}
          roughness={0.2}
          metalness={0.15}
        />
      </mesh>

      {/* Luminous Artwork Canvas */}
      <mesh position={[0, 0.35, 0.03]} scale={hovered ? 1.02 : 1.0}>
        <planeGeometry args={[3.65, 2.74]} />
        {photoTex ? (
          <meshBasicMaterial map={photoTex} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#e2e8f0" />
        )}
      </mesh>

      {/* Architectural Typography Painted Directly on the Wall Below Frame */}
      {wallTextTex && (
        <mesh position={[0, -1.78, 0.01]}>
          <planeGeometry args={[3.85, 1.2]} />
          <meshBasicMaterial map={wallTextTex} transparent toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
