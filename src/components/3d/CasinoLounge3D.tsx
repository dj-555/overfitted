'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Dices, Layers, LockOpen, Sparkles } from 'lucide-react';
import { ALL_YEAR_CHAMBERS, CASINO_CARDS } from '@/lib/catalog';
import { soundEngine } from '@/lib/audio';
import { gargantuaFragmentShader, gargantuaVertexShader } from '@/shaders/gargantua.glsl';
import { useMuseumStore } from '@/store/useMuseumStore';

interface PocketSlot {
  index: number;
  shortNum: string;
  label: string;
  color: string;
  year?: number;
  wing?: 'explorer' | 'ocean';
  isJackpot?: boolean;
}

// Slot 0 = Green 2046 VIP (at 12 o'clock just like European '0'!), followed by alternating Red & Black years
const POCKETS: PocketSlot[] = [
  {
    index: 0,
    shortNum: '46',
    label: '2046 VIP',
    color: '#15803d',
    year: 2046,
    isJackpot: true,
  },
  ...ALL_YEAR_CHAMBERS.filter((c) => c.year !== 2046).map((c, idx) => ({
    index: idx + 1,
    shortNum: String(c.year).slice(2), // '06' .. '45'
    label: String(c.year),
    color: idx % 2 === 0 ? '#dc2626' : '#111111',
    year: c.year,
  })),
  { index: 41, shortNum: 'N18', label: 'NAMIB 2018', color: '#dc2626', wing: 'explorer' },
  { index: 42, shortNum: 'O20', label: 'OCÉAN 2020', color: '#111111', wing: 'ocean' },
];

/**
 * Generates a high-resolution 2048x2048 photorealistic Monte-Carlo European Roulette dial
 * matching the reference image: polished mahogany outer border, double gold rings,
 * crisp white radial numbers on red/black/green wedges, inner pockets, and radial wood cone.
 */
function createRouletteDialTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 2048;
  const cx = size / 2;
  const cy = size / 2;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // 1. Base polished mahogany wood grain
  const woodGrad = ctx.createRadialGradient(cx, cy, 80, cx, cy, 1020);
  woodGrad.addColorStop(0, '#7c3613');
  woodGrad.addColorStop(0.45, '#4a1d08');
  woodGrad.addColorStop(0.85, '#682b0e');
  woodGrad.addColorStop(1, '#2b0e03');
  ctx.fillStyle = woodGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle radial wood grain lines on outer rim
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 16; i++) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.strokeStyle = 'rgba(20, 6, 0, 0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(780, 0);
    ctx.lineTo(1024, 0);
    ctx.stroke();
  }
  ctx.restore();

  const count = POCKETS.length;
  const sliceAngle = (Math.PI * 2) / count;

  // Radii matching classic European Roulette proportions
  const rOuterGold = 790;
  const rNumOuter = 774;
  const rMidGold = 628;
  const rPocketInner = 492;
  const rInnerGold = 476;

  // 2. Outer Gold Bezel Ring
  ctx.beginPath();
  ctx.arc(cx, cy, rOuterGold, 0, Math.PI * 2);
  ctx.fillStyle = '#f59e0b';
  ctx.fill();

  // 3. Draw 43 Radial Wedges (Numbers + Inner Pockets)
  for (let i = 0; i < count; i++) {
    const slot = POCKETS[i];
    // Center slot 0 at top (-Math.PI / 2)
    const aStart = i * sliceAngle - sliceAngle / 2;
    const aEnd = aStart + sliceAngle;

    // Number ring + Pocket wedge
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rNumOuter, aStart, aEnd);
    ctx.closePath();
    ctx.fillStyle = slot.color;
    ctx.fill();

    // Radial Gold Fret Line
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(aStart);
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(rInnerGold, 0);
    ctx.lineTo(rNumOuter, 0);
    ctx.stroke();
    ctx.restore();

    // Crisp White Radial Number facing inward!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(i * sliceAngle + Math.PI / 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = slot.shortNum.length > 2 ? '800 32px Poppins, sans-serif' : '800 44px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(slot.shortNum, 0, -700);
    ctx.restore();
  }

  // 4. Concentric Gold Separator Track between Number Ring & Inner Pockets
  ctx.beginPath();
  ctx.arc(cx, cy, rMidGold + 9, 0, Math.PI * 2);
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, rOuterGold - 6, 0, Math.PI * 2);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 10;
  ctx.stroke();

  // 5. Inner Gold Collar & Domed Mahogany Center Cone
  ctx.beginPath();
  ctx.arc(cx, cy, rPocketInner, 0, Math.PI * 2);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();

  const coneGrad = ctx.createRadialGradient(cx - 90, cy - 90, 30, cx, cy, rInnerGold);
  coneGrad.addColorStop(0, '#9a461d');
  coneGrad.addColorStop(0.45, '#5c2409');
  coneGrad.addColorStop(1, '#290d02');
  ctx.beginPath();
  ctx.arc(cx, cy, rInnerGold, 0, Math.PI * 2);
  ctx.fillStyle = coneGrad;
  ctx.fill();

  // Radial wood marquetry lines on center cone
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(150, 0);
    ctx.lineTo(rInnerGold, 0);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCardFaceTexture(
  title: string,
  year: number,
  wing: string,
  pitch: string
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 740;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 512, 740);
  grad.addColorStop(0, '#f8fafc');
  grad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 740);

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 704);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 448, 676);

  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 36px Poppins, sans-serif';
  ctx.fillText(String(year), 48, 78);
  ctx.fillText('♦', 48, 118);

  ctx.save();
  ctx.translate(512 - 48, 740 - 48);
  ctx.rotate(Math.PI);
  ctx.fillText(String(year), 0, 30);
  ctx.restore();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(256, 210, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`SECTEUR : ${wing.toUpperCase()}`, 256, 308);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 25px Poppins, sans-serif';
  const words = title.split(' ');
  let line = '';
  let y = 358;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > 395 && line) {
      ctx.fillText(line.trim(), 256, y);
      line = w + ' ';
      y += 33;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line.trim(), 256, y);

  ctx.fillStyle = '#334155';
  ctx.font = '18px Poppins, sans-serif';
  const pWords = pitch.split(' ');
  let pLine = '';
  let py = y + 48;
  for (const w of pWords) {
    const test = pLine + w + ' ';
    if (ctx.measureText(test).width > 405 && pLine) {
      ctx.fillText(pLine.trim(), 256, py);
      pLine = w + ' ';
      py += 26;
      if (py > 635) break;
    } else {
      pLine = test;
    }
  }
  if (pLine && py <= 645) ctx.fillText(pLine.trim(), 256, py);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCardBackTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 740;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 512, 740);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, 468, 696);

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
  ctx.lineWidth = 2;
  for (let i = -740; i < 740; i += 26) {
    ctx.beginPath();
    ctx.moveTo(36, i);
    ctx.lineTo(476, i + 440);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(476, i);
    ctx.lineTo(36, i + 440);
    ctx.stroke();
  }

  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.arc(256, 370, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 26px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CASINO', 256, 362);
  ctx.fillText('2046', 256, 398);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function CasinoLounge3D() {
  const { camera } = useThree();
  const chronoTokens = useMuseumStore((s) => s.chronoTokens);
  const winStreak = useMuseumStore((s) => s.winStreak);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);

  const returnToHub = useMuseumStore((s) => s.returnToHub);
  const addTokens = useMuseumStore((s) => s.addTokens);
  const unlock2046Vip = useMuseumStore((s) => s.unlock2046Vip);
  const recordCasinoResult = useMuseumStore((s) => s.recordCasinoResult);
  const sendP2PBluffChallenge = useMuseumStore((s) => s.sendP2PBluffChallenge);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);

  const [mode, setMode] = useState<'roulette' | 'cards'>('roulette');

  const wheelGroupRef = useRef<THREE.Group>(null);
  const ballRef = useRef<THREE.Mesh>(null);
  const bgShaderRef = useRef<THREE.ShaderMaterial>(null);

  const spinState = useRef<{
    active: boolean;
    elapsed: number;
    duration: number;
    startWheelAngle: number;
    targetPocketIdx: number;
    lastTickPocket: number;
  }>({
    active: false,
    elapsed: 0,
    duration: 4.5,
    startWheelAngle: 0,
    targetPocketIdx: 0,
    lastTickPocket: -1,
  });

  const [spinning, setSpinning] = useState(false);
  const [settledSlot, setSettledSlot] = useState<PocketSlot | null>(null);

  const [deckOffset, setDeckOffset] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [curatorPitch, setCuratorPitch] = useState<string | null>(null);
  const [loadingPitch, setLoadingPitch] = useState(false);
  const [reveal, setReveal] = useState<{ won: boolean; text: string } | null>(null);
  const cardRefs = useRef<Array<THREE.Group | null>>([null, null, null]);

  const bgUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWarpIntensity: { value: 0 },
    }),
    []
  );

  const dialTexture = useMemo(() => createRouletteDialTexture(), []);
  const backTex = useMemo(() => createCardBackTexture(), []);

  const threeCards = useMemo(() => {
    return [0, 1, 2].map((i) => {
      const card = CASINO_CARDS[(deckOffset + i) % CASINO_CARDS.length];
      return {
        card,
        faceTex: createCardFaceTexture(card.title, card.year, card.wing, card.pitch),
      };
    });
  }, [deckOffset]);

  // Crisp top-angled Monte-Carlo camera so every pocket number & ball bounce is crystal clear!
  useEffect(() => {
    if (mode === 'roulette') {
      camera.position.set(0, 6.2, 3.85);
      camera.lookAt(0, 0.1, 0.15);
    } else {
      camera.position.set(0, 4.8, 5.2);
      camera.lookAt(0, 0.4, 0.1);
    }
  }, [camera, mode]);

  const triggerSpin = () => {
    if (spinning) return;
    const winnerIdx = Math.floor(Math.random() * POCKETS.length);
    setSettledSlot(null);
    setSpinning(true);
    soundEngine.playChip();

    spinState.current = {
      active: true,
      elapsed: 0,
      duration: 4.5,
      startWheelAngle: wheelGroupRef.current?.rotation.y ?? 0,
      targetPocketIdx: winnerIdx,
      lastTickPocket: -1,
    };
  };

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (bgShaderRef.current) {
      bgShaderRef.current.uniforms.uTime.value = t;
    }

    if (mode === 'roulette' && wheelGroupRef.current && ballRef.current) {
      const st = spinState.current;
      if (st.active) {
        st.elapsed += dt;
        const p = Math.min(1, st.elapsed / st.duration);
        const easeOut = 1 - Math.pow(1 - p, 3);

        const wheelRot = st.startWheelAngle + easeOut * Math.PI * 6;
        wheelGroupRef.current.rotation.y = wheelRot;

        // Canvas UV maps angle so pocket i sits at -wheelRot + (i / POCKETS.length) * 2PI
        const pocketAngleLocal = -(st.targetPocketIdx / POCKETS.length) * Math.PI * 2;
        const finalWorldBallAngle = -wheelRot - pocketAngleLocal;
        const ballAngle = finalWorldBallAngle - Math.pow(1 - p, 2.6) * Math.PI * 14;

        const approxPocket = Math.floor(
          ((Math.abs(ballAngle) % (Math.PI * 2)) / (Math.PI * 2)) * 24
        );
        if (p < 0.86 && approxPocket !== st.lastTickPocket) {
          st.lastTickPocket = approxPocket;
          soundEngine.playChip();
        }

        // Outer mahogany track (2.42) -> inner numbered pocket ring (1.58)
        const dropFactor = smoothstep(0.5, 0.92, p);
        const radius = THREE.MathUtils.lerp(2.42, 1.56, dropFactor);
        const bounce =
          p > 0.52 && p < 0.95
            ? Math.abs(Math.sin((p - 0.52) * 30.0)) * (1 - p) * 0.38
            : 0;

        ballRef.current.position.set(
          Math.cos(ballAngle) * radius,
          0.32 - dropFactor * 0.08 + bounce,
          Math.sin(ballAngle) * radius
        );

        if (p >= 1) {
          st.active = false;
          const winner = POCKETS[st.targetPocketIdx];
          setSpinning(false);
          setSettledSlot(winner);
          addTokens(winner.isJackpot ? 75 : 30);
          if (winner.isJackpot) unlock2046Vip();
          soundEngine.playWin();

          // Return to Galaxy Hub first for 150ms then launch smooth Black Hole Journey!
          setTimeout(() => {
            if (winner.wing) {
              enterWing(winner.wing);
            } else if (winner.year) {
              jumpToYear(winner.year);
            }
          }, 1500);
        }
      } else {
        wheelGroupRef.current.rotation.y += dt * 0.22;
        if (settledSlot) {
          const pocketAngleLocal = -(settledSlot.index / POCKETS.length) * Math.PI * 2;
          const a = -wheelGroupRef.current.rotation.y - pocketAngleLocal;
          ballRef.current.position.set(Math.cos(a) * 1.56, 0.24, Math.sin(a) * 1.56);
        } else {
          ballRef.current.position.set(
            Math.cos(-t * 0.85) * 2.4,
            0.32,
            Math.sin(-t * 0.85) * 2.4
          );
        }
      }
    }

    if (mode === 'cards') {
      [0, 1, 2].forEach((idx) => {
        const grp = cardRefs.current[idx];
        if (!grp) return;
        const isPicked = selectedSlot === idx;
        const targetX = isPicked ? 0 : (idx - 1) * 1.75;
        const targetY = isPicked ? 1.45 : 0.14;
        const targetZ = isPicked ? 1.5 : 0.2;
        const targetRotY = isPicked ? 0 : Math.PI;
        const targetRotX = isPicked ? -0.55 : -Math.PI / 2 + 0.05;

        grp.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.14);
        grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, targetRotX, 0.14);
        grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetRotY, 0.14);
      });
    }
  });

  const activeCard = selectedSlot !== null ? threeCards[selectedSlot]?.card : null;

  const askCurator = async () => {
    if (!activeCard) return;
    setLoadingPitch(true);
    soundEngine.playChip();
    try {
      const res = await fetch('/api/curator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'bluff', cardId: activeCard.id }),
      });
      const data = (await res.json()) as { reply?: string };
      setCuratorPitch(data.reply ?? activeCard.pitch);
    } catch {
      setCuratorPitch(activeCard.pitch);
    } finally {
      setLoadingPitch(false);
    }
  };

  const submitCardGuess = (guessReal: boolean) => {
    if (!activeCard) return;
    soundEngine.playChip();
    const won = guessReal === activeCard.isRealInvention;
    recordCasinoResult(won);
    setReveal({ won, text: activeCard.revealExplanation });
  };

  const dealNewHand = () => {
    soundEngine.playChip();
    setSelectedSlot(null);
    setReveal(null);
    setCuratorPitch(null);
    setDeckOffset((d) => d + 3);
  };

  return (
    <group>
      {/* Studio-Bright Decay-Free Casino Table Lighting so every number shines! */}
      <ambientLight intensity={1.55} />
      <directionalLight position={[3, 10, 5]} intensity={2.6} color="#fffbeb" />
      <pointLight position={[0, 4.5, 1.5]} intensity={2.2} decay={0} color="#fef3c7" />
      <pointLight position={[-3.5, 3, -1]} intensity={1.1} decay={0} color="#fbbf24" />

      {/* Background Coherent Golden Gargantua Window */}
      <mesh position={[0, 2.2, -10.5]} rotation={[-0.35, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <shaderMaterial
          ref={bgShaderRef}
          vertexShader={gargantuaVertexShader}
          fragmentShader={gargantuaFragmentShader}
          uniforms={bgUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Rich Monte-Carlo Emerald Felt Table */}
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[4.4, 4.0, 0.7, 64]} />
        <meshStandardMaterial color="#065f46" roughness={0.7} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.1, 4.42, 64]} />
        <meshStandardMaterial color="#78350f" roughness={0.3} metalness={0.35} />
      </mesh>

      {mode === 'roulette' ? (
        <group position={[0, 0.02, 0]}>
          {/* Outer Sculpted Mahogany Bowl Rim */}
          <mesh position={[0, 0.18, 0]}>
            <torusGeometry args={[2.76, 0.24, 24, 96]} />
            <meshStandardMaterial color="#5c2409" roughness={0.22} metalness={0.25} />
          </mesh>

          {/* 8 Chrome/Gold Diamond Ball Deflectors ("Canoes") on Bowl Track */}
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 2.48, 0.26, Math.sin(a) * 2.48]}
                rotation={[0, -a + Math.PI / 4, 0]}
              >
                <boxGeometry args={[0.16, 0.08, 0.08]} />
                <meshStandardMaterial color="#fde68a" metalness={0.92} roughness={0.14} />
              </mesh>
            );
          })}

          {/* Spinning Photorealistic Numbered Roulette Rotor */}
          <group ref={wheelGroupRef}>
            {/* Main High-Res Numbered Dial Surface */}
            <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[2.72, 96]} />
              {dialTexture ? (
                <meshStandardMaterial
                  map={dialTexture}
                  roughness={0.24}
                  metalness={0.18}
                />
              ) : (
                <meshStandardMaterial color="#78350f" />
              )}
            </mesh>

            {/* 43 Raised 3D Golden Pocket Divider Frets */}
            {POCKETS.map((slot, idx) => {
              const angle = (idx / POCKETS.length) * Math.PI * 2 + Math.PI / POCKETS.length;
              const r = 1.56;
              return (
                <mesh
                  key={slot.index}
                  position={[Math.cos(angle) * r, 0.2, Math.sin(angle) * r]}
                  rotation={[0, -angle, 0]}
                >
                  <boxGeometry args={[0.38, 0.06, 0.018]} />
                  <meshStandardMaterial color="#fbbf24" metalness={0.92} roughness={0.16} />
                </mesh>
              );
            })}

            {/* Raised Mahogany Center Dome */}
            <mesh position={[0, 0.28, 0]}>
              <coneGeometry args={[1.22, 0.26, 64]} />
              <meshStandardMaterial color="#682b0e" roughness={0.22} metalness={0.25} />
            </mesh>

            {/* Gleaming 3-Tier Solid Gold Center Turret (Exact match to Screenshot 2!) */}
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.46, 0.54, 0.14, 48]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.95} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <cylinderGeometry args={[0.24, 0.34, 0.22, 48]} />
              <meshStandardMaterial color="#fde047" metalness={0.96} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <sphereGeometry args={[0.18, 32, 32]} />
              <meshStandardMaterial color="#fef08a" metalness={0.96} roughness={0.08} />
            </mesh>

            {/* 4 Golden Turret Cross Spokes + Finial Balls */}
            {[0, 1, 2, 3].map((k) => {
              const a = (k * Math.PI) / 2;
              return (
                <group key={k} rotation={[0, a, 0]} position={[0, 0.58, 0]}>
                  <mesh position={[0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.032, 0.032, 0.52, 16]} />
                    <meshStandardMaterial color="#fde047" metalness={0.95} roughness={0.12} />
                  </mesh>
                  <mesh position={[0.64, 0, 0]}>
                    <sphereGeometry args={[0.065, 20, 20]} />
                    <meshStandardMaterial color="#fef08a" metalness={0.96} roughness={0.1} />
                  </mesh>
                </group>
              );
            })}
          </group>

          {/* Gleaming White Ivory Roulette Ball */}
          <mesh ref={ballRef} position={[2.4, 0.32, 0]}>
            <sphereGeometry args={[0.105, 28, 28]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={0.35}
              roughness={0.08}
              metalness={0.05}
            />
          </mesh>
        </group>
      ) : (
        /* 3 Real Bevelled Playing Cards on Emerald Felt */
        <group position={[0, 0.05, 0.3]}>
          {threeCards.map((item, idx) => (
            <group
              key={item.card.id + idx}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              position={[(idx - 1) * 1.75, 0.14, 0.2]}
              rotation={[-Math.PI / 2 + 0.05, Math.PI, 0]}
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playChip();
                setSelectedSlot(idx);
                setReveal(null);
                setCuratorPitch(null);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh>
                <boxGeometry args={[1.38, 2.02, 0.03]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.017]}>
                <planeGeometry args={[1.34, 1.98]} />
                {item.faceTex ? (
                  <meshStandardMaterial map={item.faceTex} roughness={0.25} />
                ) : (
                  <meshStandardMaterial color="#ffffff" />
                )}
              </mesh>
              <mesh position={[0, 0, -0.017]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.34, 1.98]} />
                {backTex ? (
                  <meshStandardMaterial map={backTex} roughness={0.25} />
                ) : (
                  <meshStandardMaterial color="#7f1d1d" />
                )}
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Casino HUD */}
      <Html fullscreen style={{ pointerEvents: 'none' }}>
        <div className="flex h-full w-full flex-col justify-between p-4 pb-6 pt-22">
          <div className="pointer-events-auto mx-auto flex flex-wrap items-center gap-2 rounded-full border border-amber-300/40 bg-[#120b0a]/90 px-4 py-2 shadow-2xl backdrop-blur-xl">
            <button
              type="button"
              onClick={returnToHub}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Galaxie
            </button>
            <button
              type="button"
              onClick={() => setMode('roulette')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                mode === 'roulette'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/5 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Dices className="h-3.5 w-3.5" />
              Roulette Européenne 3D
            </button>
            <button
              type="button"
              onClick={() => setMode('cards')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                mode === 'cards'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/5 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Cartes &amp; Bluff IA
            </button>
            <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 font-mono-tech text-xs font-bold text-amber-200">
              {chronoTokens} 🪙 · {unlocked2046 ? '2046 VIP 🔓' : `Série ${winStreak}/3`}
            </span>
          </div>

          <div className="pointer-events-auto mx-auto w-full max-w-lg">
            {mode === 'roulette' ? (
              <div className="rounded-3xl border border-amber-300/35 bg-[#120b0a]/90 p-4 text-center shadow-2xl backdrop-blur-xl">
                {settledSlot ? (
                  <div className="space-y-1">
                    <div className="font-mono-tech text-xs uppercase tracking-widest text-emerald-300">
                      Numéro gagnant : {settledSlot.shortNum} · +{settledSlot.isJackpot ? 75 : 30} 🪙
                    </div>
                    <div className="font-display text-xl font-bold text-amber-300">
                      Terre-{settledSlot.label} — Traversée de Gargantua...
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-left">
                      <div className="font-display text-sm font-bold text-white">
                        Roulette Temporelle (06–46 + Namib + Océan)
                      </div>
                      <div className="text-[11px] text-slate-300">
                        La case où la bille s&apos;arrête vous propulse dans son Musée !
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={triggerSpin}
                      disabled={spinning}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      {spinning ? 'Rotation en cours...' : 'Lancer la Bille'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-amber-300/35 bg-[#120b0a]/90 p-4 shadow-2xl backdrop-blur-xl">
                {!activeCard ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs text-slate-200">
                      Cliquez sur l&apos;une des <strong>3 cartes sur le tapis</strong> pour la
                      retourner !
                    </div>
                    <button
                      type="button"
                      onClick={dealNewHand}
                      className="shrink-0 rounded-full border border-amber-300/40 bg-amber-500/20 px-4 py-1.5 text-xs font-bold text-amber-200"
                    >
                      Nouvelle donne
                    </button>
                  </div>
                ) : !reveal ? (
                  <div className="space-y-2.5">
                    {curatorPitch && (
                      <div className="rounded-xl border border-violet-400/30 bg-violet-500/15 p-2.5 text-xs text-violet-100">
                        <strong className="text-violet-300">Conservateur IA :</strong> {curatorPitch}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={askCurator}
                          disabled={loadingPitch}
                          className="rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/30"
                        >
                          {loadingPitch ? 'Analyse...' : 'Indice IA'}
                        </button>
                        <button
                          type="button"
                          onClick={() => sendP2PBluffChallenge(activeCard)}
                          className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                        >
                          Défier P2P
                        </button>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => submitCardGuess(true)}
                          className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950"
                        >
                          Vraie Archive
                        </button>
                        <button
                          type="button"
                          onClick={() => submitCardGuess(false)}
                          className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          Hallucination IA
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div
                        className={`font-display text-sm font-bold ${
                          reveal.won ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {reveal.won ? 'Gagné ! (+35 🪙)' : 'Bluff réussi par l’IA ! (-10 🪙)'}
                      </div>
                      <p className="text-xs text-slate-200">{reveal.text}</p>
                      {unlocked2046 && (
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-300">
                          <LockOpen className="h-3.5 w-3.5" /> Archive VIP 2046 déverrouillée !
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={dealNewHand}
                      className="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-bold text-slate-950"
                    >
                      Nouvelle donne
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Html>
    </group>
  );
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
