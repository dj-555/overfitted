'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { EnrichedMedia } from '@/types/knowledge';
import { getDisplayImageUrl, getProxyImageUrl } from '@/lib/media-url';
import { useMuseumStore } from '@/store/useMuseumStore';

interface HolographicWallScreenProps {
  media: EnrichedMedia;
  position: [number, number, number];
  rotation: [number, number, number];
  accentColor: string;
  isGlitched?: boolean;
}

/**
 * Generates a rich, vivid procedural sci-fi/museum painting immediately
 * while external NASA / Wikipedia / AI photography loads, then upgrades seamlessly.
 */
function drawProceduralMasterpiece(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  year: number,
  accent: string
) {
  const sky = ctx.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, '#09152b');
  sky.addColorStop(0.5, '#1e293b');
  sky.addColorStop(1, '#3b1d14');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Glowing atmospheric planet / sun horizon
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.52, 20, w * 0.5, h * 0.52, 260);
  glow.addColorStop(0, '#fff7ed');
  glow.addColorStop(0.3, accent);
  glow.addColorStop(1, 'rgba(9,21,43,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Planet silhouette + golden orbital rings
  ctx.fillStyle = '#060c18';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.52, 92, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.52, 185, 42, -0.22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 24px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`COLLECTION ${year}`, w * 0.5, h - 34);
  ctx.textAlign = 'left';
}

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
    c.height = 250;
    return c;
  }, []);

  useEffect(() => {
    if (!textCanvas) return;
    const ctx = textCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 768, 250);

    // Subtle brass museum plaque card with crisp dark typography
    ctx.fillStyle = 'rgba(252, 249, 244, 0.96)';
    ctx.fillRect(0, 0, 768, 244);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, 760, 236);

    ctx.fillStyle = isGlitched ? '#be123c' : '#18181b';
    ctx.font = '700 29px Poppins, sans-serif';
    ctx.fillText(media.title.slice(0, 36), 24, 48);

    ctx.fillStyle = '#92400e';
    ctx.font = '700 17px monospace';
    ctx.fillText(
      `${media.sourceName.toUpperCase()}  ·  ARCHIVE ${media.year}  ·  CLIQUER POUR PROJETER EN 3D`,
      24,
      80
    );

    ctx.fillStyle = '#3f3f46';
    ctx.font = '400 20px Poppins, sans-serif';
    const words = media.description.split(' ');
    let line = '';
    let y = 122;
    for (const w of words) {
      const test = line + w + ' ';
      if (ctx.measureText(test).width > 716 && line) {
        ctx.fillText(line.trim(), 24, y);
        line = w + ' ';
        y += 29;
        if (y > 215) break;
      } else {
        line = test;
      }
    }
    if (line && y <= 222) ctx.fillText(line.trim(), 24, y);

    const tex = new THREE.CanvasTexture(textCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    setWallTextTex(tex);
  }, [textCanvas, media, isGlitched]);

  useEffect(() => {
    if (!photoCanvas) return;
    const ctx = photoCanvas.getContext('2d');
    if (!ctx) return;

    const drawPhoto = (img: HTMLImageElement | null) => {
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
        drawProceduralMasterpiece(ctx, 768, 576, media.year, accentColor);
      }

      const tex = new THREE.CanvasTexture(photoCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setPhotoTex(tex);
    };

    drawPhoto(null);

    let cancelled = false;
    const directUrl = getDisplayImageUrl(media.imageUrl);
    const proxyUrl = getProxyImageUrl(media.imageUrl);

    if (directUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (!cancelled) drawPhoto(img);
      };
      img.onerror = () => {
        if (cancelled || !proxyUrl || proxyUrl === directUrl) {
          if (!cancelled) drawPhoto(null);
          return;
        }
        const fallbackImg = new Image();
        fallbackImg.crossOrigin = 'anonymous';
        fallbackImg.onload = () => {
          if (!cancelled) drawPhoto(fallbackImg);
        };
        fallbackImg.onerror = () => {
          if (!cancelled) drawPhoto(null);
        };
        fallbackImg.src = proxyUrl;
      };
      img.src = directUrl;
    }

    return () => {
      cancelled = true;
    };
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
      {/* Overhead Museum Brass Gallery Picture Lamp */}
      <mesh position={[0, 2.02, 0.22]}>
        <boxGeometry args={[1.4, 0.08, 0.18]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Soft Warm Picture Spotlight Glow */}
      <mesh position={[0, 0.65, 0.14]} rotation={[0, 0, 0]}>
        <coneGeometry args={[2.1, 2.8, 32, 1, true]} />
        <meshBasicMaterial
          color="#fef3c7"
          transparent
          opacity={hovered ? 0.14 : 0.07}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Ornate Brushed-Gold & Gallery White Passe-Partout Frame */}
      <mesh position={[0, 0.35, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[4.05, 3.1, 0.14]} />
        <meshStandardMaterial
          color={hovered ? '#fbbf24' : '#b48a3e'}
          roughness={0.28}
          metalness={0.78}
        />
      </mesh>
      <mesh position={[0, 0.35, 0.025]}>
        <planeGeometry args={[3.82, 2.88]} />
        <meshStandardMaterial color="#faf8f5" roughness={0.6} />
      </mesh>

      {/* High-Res Artwork Canvas */}
      <mesh position={[0, 0.35, 0.035]} scale={hovered ? 1.015 : 1.0}>
        <planeGeometry args={[3.52, 2.62]} />
        {photoTex ? (
          <meshBasicMaterial map={photoTex} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#1e293b" />
        )}
      </mesh>

      {/* Museum Brass-Bordered Plaque Mounted Directly Below Artwork */}
      {wallTextTex && (
        <mesh position={[0, -1.78, 0.02]}>
          <planeGeometry args={[3.65, 1.18]} />
          <meshBasicMaterial map={wallTextTex} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
