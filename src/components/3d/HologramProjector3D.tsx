'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AlertTriangle, ExternalLink, Maximize2, Square, Volume2, X } from 'lucide-react';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';

function toProxyUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('data:') || rawUrl.startsWith('/')) return rawUrl;
  return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
}

/**
 * MCU Stark-Expo / DC Batcave Volumetric 3D Hologram Projector inside the Museum Room!
 * Fires volumetric cyan-gold light beams, counter-rotating telemetry rings, floating
 * energy particles, and a curved 3D holographic projection display with automatic voice narration.
 */
export function HologramProjector3D() {
  const activeHologram = useMuseumStore((s) => s.activeHologram);
  const projectHologram = useMuseumStore((s) => s.projectHologram);
  const openExhibitDetailsModal = useMuseumStore((s) => s.openExhibitDetailsModal);

  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const screenGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const [holoTex, setHoloTex] = useState<THREE.CanvasTexture | null>(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((s) => setSpeaking(s));
  }, []);

  const particleGeo = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.25 + Math.random() * 2.1;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = Math.random() * 4.2;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  const screenCanvas = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 640;
    return c;
  }, []);

  useEffect(() => {
    if (!activeHologram || !screenCanvas) return;
    const ctx = screenCanvas.getContext('2d');
    if (!ctx) return;

    const drawHolo = (img: HTMLImageElement | null) => {
      ctx.clearRect(0, 0, 1024, 640);

      // Translucent Stark-Tech sapphire-cyan holographic glass backing
      const bgGrad = ctx.createLinearGradient(0, 0, 1024, 640);
      bgGrad.addColorStop(0, 'rgba(4, 19, 38, 0.92)');
      bgGrad.addColorStop(0.5, 'rgba(8, 47, 73, 0.88)');
      bgGrad.addColorStop(1, 'rgba(4, 19, 38, 0.94)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(16, 16, 992, 608);

      // Left side: Projected Image (or procedural sci-fi hologram blueprint)
      if (img) {
        const tw = 490;
        const th = 520;
        const scale = Math.max(tw / img.width, th / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.save();
        ctx.beginPath();
        ctx.rect(44, 60, tw, th);
        ctx.clip();
        ctx.drawImage(img, 44 + (tw - w) / 2, 60 + (th - h) / 2, w, h);
        // Subtle cyan hologram tint overlay
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(44, 60, tw, th);
        ctx.restore();
      } else {
        const pGrad = ctx.createRadialGradient(289, 320, 20, 289, 320, 240);
        pGrad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
        pGrad.addColorStop(0.6, 'rgba(245, 158, 11, 0.25)');
        pGrad.addColorStop(1, 'rgba(6, 24, 44, 0.95)');
        ctx.fillStyle = pGrad;
        ctx.fillRect(44, 60, 490, 520);

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(289, 320, 130, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(289, 320, 82, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crisp cyan frame around image
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(44, 60, 490, 520);

      // Right side: Holographic Telemetry & Story Readout
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`PROJECTION HOLOGRAPHIQUE · ${activeHologram.year}`, 566, 92);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 17px monospace';
      ctx.fillText(`SOURCE : ${activeHologram.sourceName.toUpperCase()}`, 566, 122);

      // Title word wrap
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 31px Poppins, sans-serif';
      const tWords = activeHologram.title.split(' ');
      let tLine = '';
      let ty = 174;
      for (const w of tWords) {
        const test = tLine + w + ' ';
        if (ctx.measureText(test).width > 410 && tLine) {
          ctx.fillText(tLine.trim(), 566, ty);
          tLine = w + ' ';
          ty += 38;
        } else {
          tLine = test;
        }
      }
      if (tLine) ctx.fillText(tLine.trim(), 566, ty);

      // Divider
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.fillRect(566, ty + 20, 395, 2);

      // Description word wrap
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '400 21px Poppins, sans-serif';
      const dWords = activeHologram.description.split(' ');
      let dLine = '';
      let dy = ty + 62;
      for (const w of dWords) {
        const test = dLine + w + ' ';
        if (ctx.measureText(test).width > 405 && dLine) {
          ctx.fillText(dLine.trim(), 566, dy);
          dLine = w + ' ';
          dy += 31;
          if (dy > 545) break;
        } else {
          dLine = test;
        }
      }
      if (dLine && dy <= 555) ctx.fillText(dLine.trim(), 566, dy);

      // Hologram scanlines across entire display
      ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
      for (let sy = 20; sy < 620; sy += 6) {
        ctx.fillRect(20, sy, 984, 2);
      }

      // Outer Stark-HUD Corner Brackets
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      const b = 42;
      // Top-left
      ctx.beginPath();
      ctx.moveTo(16, 16 + b);
      ctx.lineTo(16, 16);
      ctx.lineTo(16 + b, 16);
      ctx.stroke();
      // Top-right
      ctx.beginPath();
      ctx.moveTo(1008 - b, 16);
      ctx.lineTo(1008, 16);
      ctx.lineTo(1008, 16 + b);
      ctx.stroke();
      // Bottom-left
      ctx.beginPath();
      ctx.moveTo(16, 624 - b);
      ctx.lineTo(16, 624);
      ctx.lineTo(16 + b, 624);
      ctx.stroke();
      // Bottom-right
      ctx.beginPath();
      ctx.moveTo(1008 - b, 624);
      ctx.lineTo(1008, 624);
      ctx.lineTo(1008, 624 - b);
      ctx.stroke();

      const tex = new THREE.CanvasTexture(screenCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setHoloTex(tex);
    };

    drawHolo(null);

    const proxied = toProxyUrl(activeHologram.imageUrl);
    if (proxied) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => drawHolo(img);
      img.onerror = () => drawHolo(null);
      img.src = proxied;
    }
  }, [activeHologram, screenCanvas]);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.9;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 1.35;
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y = t * 0.8;
      ring3Ref.current.position.y = 1.3 + Math.sin(t * 2.5) * 0.25;
    }
    if (beamRef.current) {
      const pulse = speaking ? 0.26 + Math.sin(t * 14) * 0.06 : 0.18;
      (beamRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.35;
    }
    if (screenGroupRef.current) {
      screenGroupRef.current.position.y = 2.65 + Math.sin(t * 2.0) * 0.06;
      // Gently face toward visitor on Y axis
      const dx = camera.position.x - screenGroupRef.current.position.x;
      const dz = camera.position.z - screenGroupRef.current.position.z;
      screenGroupRef.current.rotation.y = Math.atan2(dx, dz) * 0.45;
    }
  });

  if (!activeHologram) return null;

  return (
    <group position={[0, 0, -4.2]}>
      {/* Brass & Titanium Stark-Tech Floor Emitter Pad */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.75, 0.1, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.95, 1.05, 0.04, 48]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.6}
        />
      </mesh>

      {/* Spinning Floor Hologram Telemetry Rings */}
      <mesh ref={ring1Ref} position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.18, 1.28, 6]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.38, 1.44, 32]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Rising Mid-Air Orbital Energy Ring */}
      <mesh ref={ring3Ref} position={[0, 1.3, 0]}>
        <torusGeometry args={[1.65, 0.02, 12, 64]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Volumetric Upward Light Projection Cone */}
      <mesh ref={beamRef} position={[0, 2.1, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[2.6, 4.1, 48, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Rising Volumetric Hologram Dust Particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={0.06}
          color="#7dd3fc"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Floating 3D Hologram Projection Screen */}
      <group ref={screenGroupRef} position={[0, 2.65, 0]}>
        <mesh>
          <planeGeometry args={[4.9, 3.06]} />
          {holoTex ? (
            <meshBasicMaterial
              map={holoTex}
              transparent
              opacity={0.96}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          ) : (
            <meshBasicMaterial color="#082f49" transparent opacity={0.85} />
          )}
        </mesh>

        {/* Outer Glowing Hologram Rim */}
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[5.05, 3.2]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Interactive Hologram Control Dock Floating Below Screen */}
        <Html center position={[0, -1.85, 0.1]}>
          <div className="flex flex-wrap items-center justify-center gap-2 whitespace-nowrap rounded-full border border-cyan-400/50 bg-[#041326]/90 px-4 py-2 text-xs text-white shadow-[0_0_35px_rgba(56,189,248,0.45)] backdrop-blur-xl">
            <button
              type="button"
              onClick={() => {
                if (speaking) {
                  narratorEngine.stop();
                } else {
                  void narratorEngine.narrateYearOrExhibit({
                    year: activeHologram.year,
                    title: activeHologram.title,
                    summary: activeHologram.description,
                  });
                }
              }}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition ${
                speaking
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-cyan-500/25 text-cyan-200 hover:bg-cyan-500/40'
              }`}
            >
              {speaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {speaking ? 'Voix en cours (Stop)' : 'Relancer Voix IA'}
            </button>

            {activeHologram.exhibitId && (
              <button
                type="button"
                onClick={() => openExhibitDetailsModal(activeHologram.exhibitId!)}
                className="flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 font-semibold text-rose-200 hover:bg-rose-500/35"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Inspecter / Anomalie
              </button>
            )}

            {activeHologram.sourceUrl && (
              <a
                href={activeHologram.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-cyan-200 hover:bg-white/20"
              >
                <Maximize2 className="h-3 w-3" />
                Source <ExternalLink className="h-3 w-3" />
              </a>
            )}

            <button
              type="button"
              onClick={() => projectHologram(null)}
              className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-slate-200 hover:bg-white/25"
            >
              <X className="h-3.5 w-3.5" />
              Fermer
            </button>
          </div>
        </Html>
      </group>
    </group>
  );
}
