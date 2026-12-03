import rawExhibits from '@/data/exhibits.json';
import rawGlitches from '@/data/glitches.json';
import rawCards from '@/data/casino-cards.json';
import rawAnomalies from '@/data/detective-anomalies.json';
import type {
  CasinoCard,
  DetectiveAnomaly,
  EraId,
  ExhibitArtifact,
  MatrixGlitch,
  YearChamberMeta,
} from '@/types/museum';

export const SEED_EXHIBITS = rawExhibits as ExhibitArtifact[];
export const MATRIX_GLITCHES = rawGlitches as MatrixGlitch[];
export const CASINO_CARDS = rawCards as CasinoCard[];
export const DETECTIVE_ANOMALIES = rawAnomalies as DetectiveAnomaly[];

export function getEraForYear(year: number): {
  era: EraId;
  label: string;
  accentColor: string;
  multiplier: number;
} {
  if (year <= 2015) {
    return {
      era: 'digital-dawn',
      label: 'Aube Numérique (2006–2015)',
      accentColor: '#38BDF8',
      multiplier: 1.0,
    };
  }
  if (year <= 2026) {
    return {
      era: 'acceleration',
      label: 'Accélération & Terrain (2016–2026)',
      accentColor: '#A855F7',
      multiplier: 1.25,
    };
  }
  return {
    era: 'speculative-horizon',
    label: 'Horizon Spéculatif (2027–2046)',
    accentColor: '#10B981',
    multiplier: 1.5,
  };
}

const MILESTONE_YEARS = new Set([2006, 2008, 2010, 2012, 2015, 2018, 2020, 2022, 2026, 2030, 2035, 2038, 2042, 2046]);

export const ALL_YEAR_CHAMBERS: YearChamberMeta[] = Array.from({ length: 41 }, (_, i) => {
  const year = 2006 + i;
  const eraInfo = getEraForYear(year);
  return {
    year,
    era: eraInfo.era,
    title: `Chambre Temporelle ${year}`,
    tagline: eraInfo.label,
    accentColor: year === 2046 ? '#E879F9' : eraInfo.accentColor,
    isMilestone: MILESTONE_YEARS.has(year),
    vipLocked: year === 2046,
  };
});

/**
 * Returns exhibits for a specific year, synthesizing a procedural capsule if
 * the year is a non-milestone year so all 41 years (2006-2046) are rich & enterable.
 */
export function getExhibitsForYear(year: number, allExhibits: ExhibitArtifact[]): ExhibitArtifact[] {
  const direct = allExhibits.filter((e) => e.year === year && e.wing === 'main');
  if (direct.length > 0) return direct;

  const eraInfo = getEraForYear(year);
  return [
    {
      id: `proc-${year}-pulse`,
      year,
      wing: 'main',
      era: eraInfo.era,
      title: `Capsule Temporelle ${year}`,
      subtitle: `Transition · ${eraInfo.label}`,
      summary: `Secteur d'archive ${year} stabilisé autour de Gargantua. Les capteurs enregistrent la continuité des percées scientifiques et citoyennes de cette année charnière.`,
      impactScore: 3000 + (year - 2006) * 120,
      eraMultiplier: eraInfo.multiplier,
      shape: year % 2 === 0 ? 'icosahedron' : 'octahedron',
      accentColor: eraInfo.accentColor,
      tags: ['archive', String(year), eraInfo.era],
    },
    {
      id: `proc-${year}-echo`,
      year,
      wing: 'main',
      era: eraInfo.era,
      title: `Écho Mémoriel ${year}`,
      subtitle: 'Fragment du Tesseract',
      summary: `Données reconstructibles de ${year} reliées aux ailes Explorateurs (2018) et Océan (2020) via le réseau pair-à-pair.`,
      impactScore: 2400 + (year - 2006) * 90,
      eraMultiplier: eraInfo.multiplier,
      shape: 'prism',
      accentColor: eraInfo.accentColor,
      tags: ['mémoire', 'tesseract'],
    },
  ];
}
