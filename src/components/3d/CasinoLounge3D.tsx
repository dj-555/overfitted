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
  label: string;
  color: string;
  year?: number;
  wing?: 'explorer' | 'ocean';
  isJackpot?: boolean;
}

const POCKETS: PocketSlot[] = [
  ...ALL_YEAR_CHAMBERS.map((c, idx) => ({
    index: idx,
    label: String(c.year),
    color:
      c.year === 2046
        ? '#10b981'
        : idx % 2 === 0
          ? '#b91c1c'
          : '#0f172a',
    year: c.year,
    isJackpot: c.year === 2046,
  })),
  { index: 41, label: 'NAMIB 18', color: '#d97706', wing: 'explorer' },
  { index: 42, label: 'OCÉAN 20', color: '#0891b2', wing: 'ocean' },
];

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

  // Ivory & obsidian luxury card stock
  const grad = ctx.createLinearGradient(0, 0, 512, 740);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1e1b4b');
  grad.addColorStop(1, '#090d16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 740);

  // Double gold foil border
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 704);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 448, 676);

  // Corner indices (like a real playing card!)
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(String(year), 48, 78);
  ctx.fillText('♦', 48, 114);

  ctx.save();
  ctx.translate(512 - 48, 740 - 48);
  ctx.rotate(Math.PI);
  ctx.fillText(String(year), 0, 30);
  ctx.restore();

  // Center emblem
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 215, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#03050a';
  ctx.beginPath();
  ctx.arc(256, 215, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`AILE : ${wing.toUpperCase()}`, 256, 322);

  // Word-wrapped Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  const words = title.split(' ');
  let line = '';
  let y = 372;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > 400 && line) {
      ctx.fillText(line.trim(), 256, y);
      line = w + ' ';
      y += 34;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line.trim(), 256, y);

  // Word-wrapped Pitch
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '19px sans-serif';
  const pWords = pitch.split(' ');
  let pLine = '';
  let py = y + 52;
  for (const w of pWords) {
    const test = pLine + w + ' ';
    if (ctx.measureText(test).width > 410 && pLine) {
      ctx.fillText(pLine.trim(), 256, py);
      pLine = w + ' ';
      py += 27;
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

  ctx.fillStyle = '#1e1035';
  ctx.fillRect(0, 0, 512, 740);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, 472, 700);

  // Geometric guilloche diamond lattice
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
  ctx.lineWidth = 2;
  for (let i = -740; i < 740; i += 28) {
    ctx.beginPath();
    ctx.moveTo(40, i);
    ctx.lineTo(472, i + 432);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(472, i);
    ctx.lineTo(40, i + 432);
    ctx.stroke();
  }

  ctx.fillStyle = '#090614';
  ctx.beginPath();
  ctx.arc(256, 370, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CHRONO', 256, 364);
  ctx.fillText('2046', 256, 396);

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

  // Physical 3D Roulette State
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
    duration: 4.4,
    startWheelAngle: 0,
    targetPocketIdx: 0,
    lastTickPocket: -1,
  });

  const [spinning, setSpinning] = useState(false);
  const [settledSlot, setSettledSlot] = useState<PocketSlot | null>(null);

  // Physical 3D Cards State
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

  // Position camera cleanly above the VIP 3D Table
  useEffect(() => {
    camera.position.set(0, 5.2, 5.8);
    camera.lookAt(0, 0.3, -0.4);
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
      duration: 4.3,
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

    // Roulette Wheel & Ivory Ball Physics
    if (mode === 'roulette' && wheelGroupRef.current && ballRef.current) {
      const st = spinState.current;
      if (st.active) {
        st.elapsed += dt;
        const p = Math.min(1, st.elapsed / st.duration);
        const easeOut = 1 - Math.pow(1 - p, 3);

        // Wheel rotates smoothly clockwise
        const wheelRot = st.startWheelAngle + easeOut * Math.PI * 6;
        wheelGroupRef.current.rotation.y = wheelRot;

        // Ivory ball races counter-clockwise and drops radially into exact target pocket!
        const pocketAngleLocal = (st.targetPocketIdx / POCKETS.length) * Math.PI * 2;
        const finalWorldBallAngle = wheelRot + pocketAngleLocal;
        const ballAngle = finalWorldBallAngle - Math.pow(1 - p, 2.6) * Math.PI * 14;

        // Tick sound on pocket crossings while spinning fast
        const approxPocket = Math.floor(((Math.abs(ballAngle) % (Math.PI * 2)) / (Math.PI * 2)) * 22);
        if (p < 0.85 && approxPocket !== st.lastTickPocket) {
          st.lastTickPocket = approxPocket;
          soundEngine.playChip();
        }

        // Radial drop from outer rim (2.35) into pocket ring (1.58) + realistic vertical bounce
        const dropFactor = smoothstep(0.52, 0.92, p);
        const radius = THREE.MathUtils.lerp(2.36, 1.58, dropFactor);
        const bounce =
          p > 0.55 && p < 0.95
            ? Math.abs(Math.sin((p - 0.55) * 28.0)) * (1 - p) * 0.42
            : 0;

        ballRef.current.position.set(
          Math.cos(ballAngle) * radius,
          0.36 - dropFactor * 0.14 + bounce,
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

          // Direct Black Hole Launch into that random Earth-year after 1.35s!
          setTimeout(() => {
            if (winner.wing) {
              enterWing(winner.wing);
            } else if (winner.year) {
              jumpToYear(winner.year);
            }
          }, 1350);
        }
      } else {
        // Idle majestic wheel rotation
        wheelGroupRef.current.rotation.y += dt * 0.22;
        if (settledSlot) {
          const a =
            wheelGroupRef.current.rotation.y +
            (settledSlot.index / POCKETS.length) * Math.PI * 2;
          ballRef.current.position.set(Math.cos(a) * 1.58, 0.22, Math.sin(a) * 1.58);
        } else {
          ballRef.current.position.set(Math.cos(-t * 0.8) * 2.32, 0.36, Math.sin(-t * 0.8) * 2.32);
        }
      }
    }

    // 3D Mystery Cards Flip & Hover Lift Animation
    if (mode === 'cards') {
      [0, 1, 2].forEach((idx) => {
        const grp = cardRefs.current[idx];
        if (!grp) return;
        const isPicked = selectedSlot === idx;
        const targetX = isPicked ? 0 : (idx - 1) * 1.85;
        const targetY = isPicked ? 1.55 : 0.16;
        const targetZ = isPicked ? 1.65 : 0;
        // Face-down = Math.PI around Y; Flipped face-up = 0
        const targetRotY = isPicked ? 0 : Math.PI;
        const targetRotX = isPicked ? -0.45 : -Math.PI / 2 + 0.08;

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
      {/* Warm Casino Spotlights */}
      <ambientLight intensity={0.55} />
      <spotLight position={[0, 8, 2]} intensity={4.5} angle={0.65} penumbra={0.5} color="#fde68a" />
      <pointLight position={[-4, 4, -2]} intensity={1.8} color="#a855f7" />
      <pointLight position={[4, 4, -2]} intensity={1.8} color="#38bdf8" />

      {/* Background Gargantua Window View */}
      <mesh position={[0, 2.8, -11]}>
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
      <mesh position={[0, 2.8, -11.1]}>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Luxury Emerald Felt & Brushed-Gold Casino Table */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[4.2, 3.8, 0.7, 64]} />
        <meshStandardMaterial color="#064e3b" roughness={0.65} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.95, 4.22, 64]} />
        <meshStandardMaterial color="#d97706" metalness={0.88} roughness={0.22} />
      </mesh>

      {mode === 'roulette' ? (
        <group position={[0, 0.05, 0]}>
          {/* Outer Mahogany Roulette Bowl */}
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[2.75, 2.55, 0.42, 64]} />
            <meshStandardMaterial color="#451a03" roughness={0.28} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.42, 2.75, 64]} />
            <meshStandardMaterial color="#78350f" roughness={0.25} metalness={0.5} />
          </mesh>

          {/* Spinning Rotor with 43 Year/Wing Pockets */}
          <group ref={wheelGroupRef}>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[2.15, 2.15, 0.22, 64]} />
              <meshStandardMaterial color="#0b1120" metalness={0.7} roughness={0.3} />
            </mesh>

            {/* 43 Physical Colored Pockets + Brass Frets */}
            {POCKETS.map((slot, idx) => {
              const angle = (idx / POCKETS.length) * Math.PI * 2;
              const r = 1.62;
              return (
                <group
                  key={slot.index}
                  position={[Math.cos(angle) * r, 0.26, Math.sin(angle) * r]}
                  rotation={[0, -angle, 0]}
                >
                  <mesh>
                    <boxGeometry args={[0.62, 0.05, 0.21]} />
                    <meshStandardMaterial
                      color={slot.color}
                      roughness={0.35}
                      metalness={0.4}
                    />
                  </mesh>
                  {/* Brass Pocket Separator Fret */}
                  <mesh position={[0, 0.03, 0.11]}>
                    <boxGeometry args={[0.62, 0.06, 0.018]} />
                    <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
                  </mesh>
                </group>
              );
            })}

            {/* Center Brushed-Gold Turret Spindle */}
            <mesh position={[0, 0.42, 0]}>
              <coneGeometry args={[0.55, 0.65, 32]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <boxGeometry args={[0.95, 0.07, 0.07]} />
              <meshStandardMaterial color="#fde68a" metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.68, 0]} rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[0.95, 0.07, 0.07]} />
              <meshStandardMaterial color="#fde68a" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>

          {/* Physics-Driven Ivory Roulette Ball */}
          <mesh ref={ballRef} position={[2.32, 0.36, 0]}>
            <sphereGeometry args={[0.095, 24, 24]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.12} metalness={0.1} />
          </mesh>
        </group>
      ) : (
        /* 3 Physical 3D Mystery Cards on Emerald Felt */
        <group position={[0, 0.05, 0.3]}>
          {threeCards.map((item, idx) => (
            <group
              key={item.card.id + idx}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              position={[(idx - 1) * 1.85, 0.16, 0]}
              rotation={[-Math.PI / 2 + 0.08, Math.PI, 0]}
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
              {/* Gold Edge Card Core */}
              <mesh>
                <boxGeometry args={[1.38, 2.02, 0.028]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.22} />
              </mesh>
              {/* Card Front Face (+Z) */}
              <mesh position={[0, 0, 0.016]}>
                <planeGeometry args={[1.34, 1.98]} />
                {item.faceTex ? (
                  <meshStandardMaterial map={item.faceTex} roughness={0.3} />
                ) : (
                  <meshStandardMaterial color="#0f172a" />
                )}
              </mesh>
              {/* Card Ornate Back (-Z) */}
              <mesh position={[0, 0, -0.016]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.34, 1.98]} />
                {backTex ? (
                  <meshStandardMaterial map={backTex} roughness={0.3} />
                ) : (
                  <meshStandardMaterial color="#1e1035" />
                )}
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Interactive 3D Casino HUD Overlay */}
      <Html fullscreen style={{ pointerEvents: 'none' }}>
        <div className="flex h-full w-full flex-col justify-between p-4 pt-20 pb-6">
          {/* Mode Switcher Bar */}
          <div className="pointer-events-auto mx-auto flex flex-wrap items-center gap-2 rounded-2xl border border-amber-300/35 bg-slate-950/85 px-4 py-2 shadow-2xl backdrop-blur-xl">
            <button
              type="button"
              onClick={returnToHub}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Galaxie
            </button>
            <button
              type="button"
              onClick={() => setMode('roulette')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                mode === 'roulette'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/5 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Dices className="h-3.5 w-3.5" />
              Roulette 3D Physique
            </button>
            <button
              type="button"
              onClick={() => setMode('cards')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                mode === 'cards'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/5 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Cartes 3D &amp; Bluff IA
            </button>
            <span className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 font-mono-tech text-xs font-bold text-amber-200">
              {chronoTokens} 🪙 · {unlocked2046 ? '2046 VIP 🔓' : `Série ${winStreak}/3`}
            </span>
          </div>

          {/* Bottom Action Dock */}
          <div className="pointer-events-auto mx-auto w-full max-w-xl">
            {mode === 'roulette' ? (
              <div className="rounded-3xl border border-amber-300/35 bg-slate-950/85 p-5 text-center shadow-2xl backdrop-blur-xl">
                {settledSlot ? (
                  <div className="space-y-2">
                    <div className="font-mono-tech text-xs uppercase tracking-widest text-emerald-300">
                      Bille stabilisée · +{settledSlot.isJackpot ? 75 : 30} 🪙
                    </div>
                    <div className="font-display text-2xl font-bold text-amber-300">
                      Destination : Terre-{settledSlot.label} — Plongée Trou Noir !
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="font-display text-base font-bold text-white">
                      Roulette Temporelle 3D (41 Terres + Namib + Océan)
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      Lancez la bille d&apos;ivoire : l&apos;époque où elle s&apos;arrête vous
                      propulse directement à travers Gargantua !
                    </p>
                    <button
                      type="button"
                      onClick={triggerSpin}
                      disabled={spinning}
                      className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 px-6 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      {spinning
                        ? 'Bille en rotation orbitale...'
                        : 'Lancer la Bille & Traverser Gargantua'}
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-violet-400/35 bg-slate-950/85 p-5 shadow-2xl backdrop-blur-xl">
                {!activeCard ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs text-slate-200">
                      Cliquez directement sur l&apos;une des <strong>3 vraies cartes 3D</strong> sur
                      le tapis pour la retourner !
                    </div>
                    <button
                      type="button"
                      onClick={dealNewHand}
                      className="shrink-0 rounded-xl border border-amber-300/40 bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-200"
                    >
                      Nouvelle donne
                    </button>
                  </div>
                ) : !reveal ? (
                  <div className="space-y-3">
                    {curatorPitch && (
                      <div className="rounded-xl border border-violet-400/30 bg-violet-500/15 p-2.5 text-xs text-violet-100">
                        <strong className="text-violet-300">Conservateur IA :</strong> {curatorPitch}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={askCurator}
                        disabled={loadingPitch}
                        className="rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/30"
                      >
                        {loadingPitch ? 'Analyse Groq...' : 'Indice IA'}
                      </button>
                      <button
                        type="button"
                        onClick={() => sendP2PBluffChallenge(activeCard)}
                        className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                      >
                        Défier en P2P
                      </button>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => submitCardGuess(true)}
                          className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          Vraie Archive (+35 🪙)
                        </button>
                        <button
                          type="button"
                          onClick={() => submitCardGuess(false)}
                          className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400"
                        >
                          Hallucination IA (+35 🪙)
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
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
                      className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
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
