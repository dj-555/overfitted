import type { DetectiveAnomaly, ExhibitArtifact } from '@/types/museum';

export interface ImpactBreakdown {
  totalImpact: number;
  exhibitCount: number;
  isCorrupted: boolean;
  delta: number;
  rows: Array<{
    id: string;
    title: string;
    year: number;
    baseScore: number;
    multiplier: number;
    weightedScore: number;
    status: 'normal' | 'duplicated' | 'missing';
  }>;
}

/**
 * Deterministic Data Detective calculation engine.
 * Formula: sum(round(effectiveScore * eraMultiplier))
 */
export function computeGlobalImpact(
  exhibits: ExhibitArtifact[],
  activeAnomaly: DetectiveAnomaly | null = null
): ImpactBreakdown {
  const cleanRows = exhibits.map((ex) => {
    const weighted = Math.round(ex.impactScore * ex.eraMultiplier);
    return {
      id: ex.id,
      title: ex.title,
      year: ex.year,
      baseScore: ex.impactScore,
      multiplier: ex.eraMultiplier,
      weightedScore: weighted,
      status: 'normal' as const,
    };
  });

  const cleanTotal = cleanRows.reduce((acc, r) => acc + r.weightedScore, 0);

  if (!activeAnomaly) {
    return {
      totalImpact: cleanTotal,
      exhibitCount: exhibits.length,
      isCorrupted: false,
      delta: 0,
      rows: cleanRows,
    };
  }

  const rows: ImpactBreakdown['rows'] = [...cleanRows];
  const target = exhibits.find((e) => e.id === activeAnomaly.affectedExhibitId);

  if (target) {
    if (activeAnomaly.isDuplicate) {
      const dupWeighted = Math.round(activeAnomaly.corruptedImpactScore * target.eraMultiplier);
      rows.push({
        id: `${target.id}__dup`,
        title: `${target.title} [DOUBLON MÉMOIRE]`,
        year: target.year,
        baseScore: activeAnomaly.corruptedImpactScore,
        multiplier: target.eraMultiplier,
        weightedScore: dupWeighted,
        status: 'duplicated',
      });
    } else {
      const idx = rows.findIndex((r) => r.id === target.id);
      if (idx !== -1) {
        const corruptedWeighted = Math.round(
          activeAnomaly.corruptedImpactScore * target.eraMultiplier
        );
        rows[idx] = {
          ...rows[idx],
          baseScore: activeAnomaly.corruptedImpactScore,
          weightedScore: corruptedWeighted,
          status: 'missing',
        };
      }
    }
  }

  const corruptedTotal = rows.reduce((acc, r) => acc + r.weightedScore, 0);

  return {
    totalImpact: corruptedTotal,
    exhibitCount: rows.length,
    isCorrupted: corruptedTotal !== cleanTotal,
    delta: corruptedTotal - cleanTotal,
    rows,
  };
}
