'use client';

import { useEffect, useState } from 'react';
import { narratorEngine, type NarratorState } from '@/lib/narrator';

/**
 * Animated 2D/SVG Portrait of "Prof. Chronos" (lip-sync mouth, blinking eyes,
 * gold-rimmed professor glasses, tailored blazer & burgundy tie) so the teacher
 * is visible and speaking inside exhibition cards & HUD panels too!
 */
export function ProfessorAvatar({ size = 48 }: { size?: number }) {
  const [speech, setSpeech] = useState<NarratorState>(() => narratorEngine.getState());
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((_s, _t, st) => setSpeech(st));
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  const mouthRy = speech.speaking ? 1.5 + speech.energy * 3.8 : 0.8;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-full border-2 ${
        speech.speaking
          ? 'border-[#fbbf24] shadow-[0_0_18px_rgba(251,191,36,0.55)]'
          : 'border-[#c59b45]/75'
      } bg-gradient-to-b from-[#1e293b] to-[#0f172a]`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        {/* Tailored Navy Professor Blazer & White Shirt & Burgundy Tie */}
        <path d="M10 64 C12 47, 52 47, 54 64 Z" fill="#172554" />
        <polygon points="26,49 38,49 32,62" fill="#faf8f5" />
        <polygon points="30,50 34,50 33,63 31,63" fill="#991b1b" />
        <circle cx="21" cy="55" r="1.6" fill="#fbbf24" />

        {/* Neck & Sculpted Face */}
        <rect x="28" y="40" width="8" height="9" rx="3" fill="#e2b091" />
        <ellipse cx="32" cy="28" rx="13" ry="15" fill="#eec1a4" />

        {/* Silver-Pepper Swept Professor Hair */}
        <path
          d="M18 26 C18 13, 46 13, 46 26 C44 19, 36 17, 26 18 C21 18.5, 19 22, 18 26 Z"
          fill="#475569"
        />
        <path d="M22 15 C28 11, 40 12, 43 18" stroke="#94a3b8" strokeWidth="2" fill="none" />

        {/* Eyebrows */}
        <line
          x1="23"
          y1={speech.speaking ? '22.5' : '23.5'}
          x2="29"
          y2="23.5"
          stroke="#334155"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line
          x1="35"
          y1="23.5"
          x2="41"
          y2={speech.speaking ? '22.5' : '23.5'}
          stroke="#334155"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Blinking Eyes */}
        {blink ? (
          <>
            <line x1="23.5" y1="27" x2="28.5" y2="27" stroke="#1e293b" strokeWidth="1.6" />
            <line x1="35.5" y1="27" x2="40.5" y2="27" stroke="#1e293b" strokeWidth="1.6" />
          </>
        ) : (
          <>
            <circle cx="26" cy="27" r="1.8" fill="#0f172a" />
            <circle cx="38" cy="27" r="1.8" fill="#0f172a" />
            <circle cx="26.6" cy="26.4" r="0.6" fill="#ffffff" />
            <circle cx="38.6" cy="26.4" r="0.6" fill="#ffffff" />
          </>
        )}

        {/* Gold-Rimmed Professor Glasses */}
        <circle cx="26" cy="27" r="4.5" fill="none" stroke="#d4af37" strokeWidth="1.4" />
        <circle cx="38" cy="27" r="4.5" fill="none" stroke="#d4af37" strokeWidth="1.4" />
        <line x1="30.5" y1="27" x2="33.5" y2="27" stroke="#d4af37" strokeWidth="1.3" />

        {/* Mustache & Lip-Sync Animated Mouth */}
        <path d="M27 35 Q32 33.5 37 35" stroke="#475569" strokeWidth="2" fill="none" />
        <ellipse cx="32" cy="37.5" rx="3.6" ry={mouthRy} fill="#7f1d1d" />
      </svg>
    </div>
  );
}
