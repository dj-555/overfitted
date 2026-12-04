'use client';

import { useEffect, useState } from 'react';

/**
 * Smoothly animates leading/embedded numeric values when an exhibition card opens,
 * while respecting `prefers-reduced-motion`.
 */
export function AnimatedMetricValue({ value }: { value: string }) {
  const match = value.match(/^([^\d-]*)(-?\d+(?:[.,]\d+)?)(.*)$/);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!match) {
      setDisplay(value);
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(value);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const hasComma = numStr.includes(',');
    const decimals = (numStr.split(/[.,]/)[1] ?? '').length;
    const target = Number(numStr.replace(',', '.'));
    if (!Number.isFinite(target) || Math.abs(target) > 1_000_000) {
      setDisplay(value);
      return;
    }

    const duration = 520;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = target * eased;
      const formatted =
        decimals > 0 ? cur.toFixed(decimals) : String(Math.round(cur));
      setDisplay(`${prefix}${hasComma ? formatted.replace('.', ',') : formatted}${suffix}`);
      if (p < 1) rafId = requestAnimationFrame(tick);
      else setDisplay(value);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span>{display}</span>;
}
