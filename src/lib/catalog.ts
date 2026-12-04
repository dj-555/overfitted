import rawExhibits from '@/data/exhibits.json';
import rawGlitches from '@/data/glitches.json';
import rawCards from '@/data/casino-cards.json';
import rawAnomalies from '@/data/detective-anomalies.json';
import rawVerifiedMedia from '@/data/verified-media.json';
import { getHistoryEventsForYear, toEnrichedMedia } from '@/lib/history';
import type { EnrichedMedia, KnowledgePayload } from '@/types/knowledge';
import type {
  CasinoCard,
  DetectiveAnomaly,
  EraId,
  ExhibitArtifact,
  MatrixGlitch,
  WingType,
  YearChamberMeta,
} from '@/types/museum';

const VERIFIED_MEDIA = rawVerifiedMedia as {
  years: Record<string, EnrichedMedia[]>;
  wings: Record<'explorer' | 'ocean', EnrichedMedia[]>;
};

export const SEED_EXHIBITS = rawExhibits as ExhibitArtifact[];
export const MATRIX_GLITCHES = rawGlitches as MatrixGlitch[];
export const CASINO_CARDS = rawCards as CasinoCard[];
export const DETECTIVE_ANOMALIES = rawAnomalies as DetectiveAnomaly[];

/**
 * Returns 4 distinct, HTTP-200 verified real web photographs (NASA & Wikipedia)
 * with official reference URLs in 0ms synchronously — zero black screens!
 */
export function getVerifiedMediaForRoom(year: number, wing: WingType = 'main'): EnrichedMedia[] {
  const safeYear = Math.min(2046, Math.max(2006, Math.round(year)));
  if (wing === 'explorer') return VERIFIED_MEDIA.wings.explorer ?? [];
  if (wing === 'ocean') return VERIFIED_MEDIA.wings.ocean ?? [];
  const historyEvents = getHistoryEventsForYear(safeYear);
  if (historyEvents.length >= 3) {
    return historyEvents.map(toEnrichedMedia);
  }
  return VERIFIED_MEDIA.years[String(safeYear)] ?? VERIFIED_MEDIA.years['2026'] ?? [];
}

/**
 * Instantaneous 0ms KnowledgePayload pre-populated with verified referenced web images
 * before live Open-Meteo / Groq API enrichment completes in the background.
 */
export function getInstantKnowledge(year: number, wing: WingType = 'main'): KnowledgePayload {
  const safeYear = Math.min(2046, Math.max(2006, Math.round(year)));
  const meta = getChamberMeta(safeYear);
  const media = getVerifiedMediaForRoom(safeYear, wing);
  return {
    year: safeYear,
    wing,
    topicTitle: meta.breakthrough,
    media,
    telemetry: null,
    aiSynthesis: `Archive historique ${safeYear} (${meta.planetName}) : ${meta.breakthrough}. Explorez les photographies référencées NASA & Wikipédia ou écoutez l'explication en direct du Professeur Chronos.`,
    cachedAt: new Date().toISOString(),
  };
}

export function getEraForYear(year: number): {
  era: EraId;
  eraIndex: number;
  label: string;
  accentColor: string;
  multiplier: number;
} {
  if (year <= 2015) {
    return {
      era: 'digital-dawn',
      eraIndex: 0,
      label: 'Aube Numérique (2006–2015)',
      accentColor: '#38BDF8',
      multiplier: 1.0,
    };
  }
  if (year <= 2026) {
    return {
      era: 'acceleration',
      eraIndex: 1,
      label: 'Accélération & Terrain (2016–2026)',
      accentColor: '#A855F7',
      multiplier: 1.25,
    };
  }
  return {
    era: 'speculative-horizon',
    eraIndex: 2,
    label: 'Horizon Solarpunk (2027–2046)',
    accentColor: '#10B981',
    multiplier: 1.5,
  };
}

/**
 * Curated real-world & speculative planetary topics for all 41 Earths (2006–2046)
 * powering Wikipedia REST, Wikimedia Commons, and NASA Images queries.
 */
const YEAR_TOPICS: Record<
  number,
  { planetName: string; breakthrough: string; wiki: string; nasa: string }
> = {
  2006: { planetName: 'Terra-06 · Cloud', breakthrough: 'Aube du Cloud & Sonde New Horizons', wiki: 'Cloud_computing', nasa: 'new horizons launch 2006' },
  2007: { planetName: 'Terra-07 · Mobile', breakthrough: 'Révolution tactile & Informatique ubiquitaire', wiki: 'Smartphone', nasa: 'earth from space blue marble' },
  2008: { planetName: 'Terra-08 · Collisionneur', breakthrough: 'Activation du LHC & Registres distribués', wiki: 'Grand_collisionneur_de_hadrons', nasa: 'particle physics supernova' },
  2009: { planetName: 'Terra-09 · Kepler', breakthrough: 'Télescope chasseur d’exoplanètes Kepler', wiki: 'Kepler_(télescope_spatial)', nasa: 'kepler space telescope exoplanet' },
  2010: { planetName: 'Terra-10 · Foldit', breakthrough: 'Repliement protéique par science citoyenne', wiki: 'Foldit', nasa: 'international space station cupola 2010' },
  2011: { planetName: 'Terra-11 · Curiosity', breakthrough: 'Lancement du laboratoire martien Curiosity', wiki: 'Curiosity_(astromobile)', nasa: 'mars science laboratory curiosity' },
  2012: { planetName: 'Terra-12 · Boson & IA', breakthrough: 'Découverte du Boson de Higgs & Deep Learning', wiki: 'Boson_de_Higgs', nasa: 'curiosity mars landing 2012' },
  2013: { planetName: 'Terra-13 · Génome', breakthrough: 'Édition génomique de précision CRISPR-Cas9', wiki: 'CRISPR-Cas9', nasa: 'gaia star map milky way' },
  2014: { planetName: 'Terra-14 · Rosetta', breakthrough: 'Atterrissage historique de Philae sur Tchouri', wiki: 'Rosetta_(sonde_spatiale)', nasa: 'rosetta comet 67p' },
  2015: { planetName: 'Terra-15 · Ondes & Climat', breakthrough: 'Ondes gravitationnelles LIGO & Accord de Paris', wiki: 'Ondes_gravitationnelles', nasa: 'pluto new horizons 2015' },
  2016: { planetName: 'Terra-16 · AlphaGo', breakthrough: 'Intuition algorithmique & Sonde jovienne Juno', wiki: 'AlphaGo', nasa: 'juno jupiter clouds' },
  2017: { planetName: 'Terra-17 · Kilonova', breakthrough: 'Architecture Transformer & Kilonova GW170817', wiki: 'Transformer_(apprentissage_automatique)', nasa: 'cassini saturn grand finale' },
  2018: { planetName: 'Terra-18 · Namib & Parker', breakthrough: 'Survie extrême Namib & Sonde solaire Parker', wiki: 'Désert_du_Namib', nasa: 'namib desert earth observation' },
  2019: { planetName: 'Terra-19 · M87* Horizon', breakthrough: 'Première photographie d’un Trou Noir (EHT)', wiki: 'Event_Horizon_Telescope', nasa: 'black hole m87 event horizon' },
  2020: { planetName: 'Terra-20 · Covid-19 & ARN', breakthrough: 'Pandémie Covid-19 : Science ouverte, Vaccins ARN & Sentinelles Océan', wiki: 'Pandémie_de_Covid-19', nasa: 'earth quarantine nitrogen dioxide 2020 satellite' },
  2021: { planetName: 'Terra-21 · Ingenuity', breakthrough: 'Premier vol motorisé sur Mars (Ingenuity)', wiki: 'Ingenuity_(hélicoptère)', nasa: 'ingenuity mars helicopter perseverance' },
  2022: { planetName: 'Terra-22 · James Webb', breakthrough: 'Premières lumières cosmiques du télescope JWST', wiki: 'James-Webb_(télescope_spatial)', nasa: 'james webb space telescope carina nebula' },
  2023: { planetName: 'Terra-23 · Bennu', breakthrough: 'Retour d’échantillons d’astéroïde OSIRIS-REx', wiki: 'OSIRIS-REx', nasa: 'osiris rex bennu sample' },
  2024: { planetName: 'Terra-24 · Europa', breakthrough: 'Protéomique IA & Départ vers l’océan d’Europe', wiki: 'Europa_Clipper', nasa: 'europa clipper jupiter icy moon' },
  2025: { planetName: 'Terra-25 · Vera Rubin', breakthrough: 'Cartographie temporelle du ciel & Plasma ITER', wiki: 'Observatoire_Vera-C.-Rubin', nasa: 'earth night lights aurora iss' },
  2026: { planetName: 'Terra-26 · Ancrage NDI', breakthrough: 'Le Prompt Obscur & Station P2P ChronoMusée', wiki: 'Artémis_II', nasa: 'artemis moon earthrise orion' },
  2027: { planetName: 'Terra-27 · Voiles Solaires', breakthrough: 'Essaims de voiles photoniques interplanétaires', wiki: 'Voile_solaire', nasa: 'solar sail space propulsion' },
  2028: { planetName: 'Terra-28 · Coraux Bio', breakthrough: 'Récifs coralliens thermorésistants régénérés', wiki: 'Récif_corallien', nasa: 'coral reef satellite earth' },
  2029: { planetName: 'Terra-29 · Apophis', breakthrough: 'Rendez-vous planétaire de défense astéroïdale', wiki: '(99942)_Apophis', nasa: 'asteroid planetary defense dart' },
  2030: { planetName: 'Terra-30 · Micro-Grids', breakthrough: 'Micro-réseaux solaires auto-cicatrisants', wiki: 'Réseau_électrique_intelligent', nasa: 'solar panels earth renewable' },
  2031: { planetName: 'Terra-31 · Glaciers', breakthrough: 'Boucliers albédo polaires & Cryo-capteurs', wiki: 'Glacier', nasa: 'antarctica glacier satellite ice' },
  2032: { planetName: 'Terra-32 · Batterie Sodium', breakthrough: 'Stockage stationnaire abondant sans cobalt', wiki: 'Accumulateur_sodium-ion', nasa: 'aurora borealis earth horizon' },
  2033: { planetName: 'Terra-33 · Agro-Forêts', breakthrough: 'Agroforesterie autonome guidée par essaims', wiki: 'Agroforesterie', nasa: 'amazon rainforest satellite river' },
  2034: { planetName: 'Terra-34 · Titan Dragonfly', breakthrough: 'Exploration aérienne des dunes organiques de Titan', wiki: 'Dragonfly_(sonde_spatiale)', nasa: 'titan saturn moon dragonfly' },
  2035: { planetName: 'Terra-35 · Eau Pure', breakthrough: 'Dessalement membranaire biomimétique zéro-rejet', wiki: 'Dessalement', nasa: 'coastal delta ocean satellite' },
  2036: { planetName: 'Terra-36 · Rail Magnétique', breakthrough: 'Corridors continentaux à sustentation bas-carbone', wiki: 'Train_à_sustentation_magnétique', nasa: 'europe night lights iss' },
  2037: { planetName: 'Terra-37 · Enzymes Océan', breakthrough: 'Dépollution enzymatique des gyres plastiques', wiki: 'Plastisphère', nasa: 'pacific ocean clouds sun glint' },
  2038: { planetName: 'Terra-38 · Tokamak-IX', breakthrough: 'Fusion compacte supraconductrice Q > 15', wiki: 'Fusion_nucléaire', nasa: 'sun corona magnetic plasma sdo' },
  2039: { planetName: 'Terra-39 · Calcul Optique', breakthrough: 'Processeurs photoniques à consommation infime', wiki: 'Ordinateur_optique', nasa: 'laser optical communication space' },
  2040: { planetName: 'Terra-40 · Anneau Solaire', breakthrough: 'Premières fermes solaires orbitales par micro-ondes', wiki: 'Centrale_solaire_orbitale', nasa: 'international space station solar arrays' },
  2041: { planetName: 'Terra-41 · Pacte Bleu', breakthrough: 'Régénération halieutique & Sanctuaires hauturiers', wiki: 'Aire_marine_protégée', nasa: 'mediterranean sea satellite earth' },
  2042: { planetName: 'Terra-42 · Base Lunaire', breakthrough: 'Habitats lunaires fermés à 99,4 % (Héritage Namib)', wiki: 'Colonisation_de_la_Lune', nasa: 'moon south pole shackleton crater' },
  2043: { planetName: 'Terra-43 · Médecine ARN', breakthrough: 'Thérapies cellulaires universelles personnalisées', wiki: 'Thérapie_génique', nasa: 'microgravity protein crystal iss' },
  2044: { planetName: 'Terra-44 · Ascenseur Lunaire', breakthrough: 'Câble d’amarrage cislunaire au point L1', wiki: 'Point_de_Lagrange', nasa: 'earth moon system deep space' },
  2045: { planetName: 'Terra-45 · Biosphère Unie', breakthrough: 'Neutralité carbone planétaire négative atteinte', wiki: 'Biosphère', nasa: 'earth full disk epic dscovr' },
  2046: { planetName: 'Terra-46 · Archive Gargantua', breakthrough: 'Horizon VIP : Mémoire quantique de l’Humanité', wiki: 'Trou_noir_supermassif', nasa: 'gargantua black hole gravitational lensing' },
};

const MILESTONE_YEARS = new Set([
  2006, 2008, 2010, 2012, 2015, 2018, 2019, 2020, 2022, 2026, 2030, 2035, 2038, 2042, 2046,
]);

/**
 * 41 Realistic Orbiting Earths arranged across 3 concentric galactic bands
 * around Gargantua (inspired by StarsAndPlanets + MCU Multiverse).
 */
export const ALL_YEAR_CHAMBERS: YearChamberMeta[] = Array.from({ length: 41 }, (_, i) => {
  const year = 2006 + i;
  const eraInfo = getEraForYear(year);
  const topic = YEAR_TOPICS[year];

  // Concentric galactic orbits: closer to Gargantua = higher time dilation!
  // 2046 orbits closest to the photon ring; 2006 orbits in the outer galactic arm.
  const tNorm = i / 40; // 0 (2006) -> 1 (2046)
  const orbitRadius = Number((30.0 - tNorm * 18.5).toFixed(2)); // 30.0 down to 11.5
  const orbitSpeed = Number((0.022 + tNorm * 0.055).toFixed(4));
  // Golden-angle spiral distribution so planets never overlap visually
  const initialAngle = Number(((i * 2.399963) % (Math.PI * 2)).toFixed(4));
  const gamma = (1 / Math.sqrt(Math.max(0.12, 1 - 6.8 / orbitRadius))).toFixed(2);

  return {
    year,
    era: eraInfo.era,
    title: `Terre-${year}`,
    planetName: topic.planetName,
    breakthrough: topic.breakthrough,
    tagline: eraInfo.label,
    accentColor: year === 2046 ? '#E879F9' : eraInfo.accentColor,
    orbitRadius,
    orbitSpeed,
    initialAngle,
    timeDilation: `${gamma}× (1h = ${(Number(gamma) * 1.7).toFixed(1)} ans)`,
    wikiTopic: topic.wiki,
    nasaQuery: topic.nasa,
    isMilestone: MILESTONE_YEARS.has(year),
    vipLocked: year === 2046,
  };
});

export function getChamberMeta(year: number): YearChamberMeta {
  return (
    ALL_YEAR_CHAMBERS.find((c) => c.year === year) ??
    ALL_YEAR_CHAMBERS[ALL_YEAR_CHAMBERS.length - 1]
  );
}

/**
 * Returns exhibits for a specific year, synthesizing rich multi-pedestal exhibits
 * from YEAR_TOPICS so every single Earth (2006-2046) is a full walkable museum.
 */
export function getExhibitsForYear(year: number, allExhibits: ExhibitArtifact[]): ExhibitArtifact[] {
  const eraInfo = getEraForYear(year);
  const direct = allExhibits.filter((e) => e.year === year && e.wing === 'main');
  const historyEvents = getHistoryEventsForYear(year);

  if (historyEvents.length >= 3) {
    const shapes: ExhibitArtifact['shape'][] = ['icosahedron', 'torusKnot', 'octahedron'];
    return historyEvents.map((ev, idx) => {
      const legacy = direct[idx];
      return {
        id: legacy?.glitchId ? legacy.id : ev.id,
        year: ev.year,
        wing: 'main',
        era: eraInfo.era,
        title: ev.title,
        subtitle: ev.hook,
        summary: ev.story,
        impactScore: legacy?.impactScore ?? ev.impactScore,
        eraMultiplier: eraInfo.multiplier,
        shape: legacy?.shape ?? shapes[idx % shapes.length],
        accentColor: ev.accentColor,
        vipLocked: legacy?.vipLocked ?? (year === 2046 && idx === 0),
        tags: ev.tags,
        glitchId: legacy?.glitchId,
        imageUrl: ev.image?.url,
        sourceName: ev.image?.credit ?? ev.sources[0]?.name,
        sourceUrl: ev.image?.sourceUrl ?? ev.sources[0]?.url,
      };
    });
  }

  const roomMedia = getVerifiedMediaForRoom(year, 'main');
  const mappedDirect = direct.map((ex, idx) => {
    const m = roomMedia[idx % Math.max(1, roomMedia.length)];
    return {
      ...ex,
      imageUrl: ex.imageUrl || m?.imageUrl,
      sourceName: ex.sourceName || m?.sourceName,
      sourceUrl: ex.sourceUrl || m?.sourceUrl,
    };
  });
  const meta = getChamberMeta(year);

  if (mappedDirect.length >= 3) return mappedDirect;

  const m0 = roomMedia[mappedDirect.length % Math.max(1, roomMedia.length)] ?? roomMedia[0];
  const m1 = roomMedia[(mappedDirect.length + 1) % Math.max(1, roomMedia.length)] ?? roomMedia[1] ?? m0;
  const m2 = roomMedia[(mappedDirect.length + 2) % Math.max(1, roomMedia.length)] ?? roomMedia[2] ?? m0;

  const generated: ExhibitArtifact[] = [
    ...mappedDirect,
    {
      id: `proc-${year}- archive`,
      year,
      wing: 'main',
      era: eraInfo.era,
      title: meta.planetName,
      subtitle: meta.breakthrough,
      summary:
        m0?.description ||
        `Archive planétaire majeure de ${year} : ${meta.breakthrough}. Conservée en orbite relativiste (${meta.timeDilation}) et enrichie par les bases documentaires NASA & Wikipédia.`,
      impactScore: 3400 + (year - 2006) * 125,
      eraMultiplier: eraInfo.multiplier,
      shape: year % 2 === 0 ? 'icosahedron' : 'octahedron',
      accentColor: meta.accentColor,
      tags: [String(year), eraInfo.era, 'planète'],
      imageUrl: m0?.imageUrl,
      sourceName: m0?.sourceName ?? 'Wikipedia',
      sourceUrl: m0?.sourceUrl,
    },
    {
      id: `proc-${year}-society`,
      year,
      wing: 'main',
      era: eraInfo.era,
      title: m1?.title ? `${m1.title.slice(0, 44)}` : `Chronique Citoyenne ${year}`,
      subtitle: `Archive référencée ${m1?.sourceName ?? 'NASA'} · ${year}`,
      summary:
        m1?.description ||
        `Témoignage des coopérations scientifiques ouvertes de ${year}, reliant la recherche fondamentale aux initiatives de terrain.`,
      impactScore: 2600 + (year - 2006) * 95,
      eraMultiplier: eraInfo.multiplier,
      shape: 'torusKnot',
      accentColor: meta.accentColor,
      tags: ['coopération', 'science-ouverte', 'archive-web'],
      imageUrl: m1?.imageUrl,
      sourceName: m1?.sourceName ?? 'NASA',
      sourceUrl: m1?.sourceUrl,
    },
  ];

  if (generated.length < 3) {
    generated.push({
      id: `proc-${year}-telemetry`,
      year,
      wing: 'main',
      era: eraInfo.era,
      title: m2?.title ? `${m2.title.slice(0, 44)}` : `Spectre Orbital ${year}`,
      subtitle: `Observation ${m2?.sourceName ?? 'NASA'} · Dilatation ${meta.timeDilation}`,
      summary:
        m2?.description ||
        `Relevé astrophysique et climatique de la Terre en ${year} capturé depuis l'anneau d'accrétion de Gargantua.`,
      impactScore: 2200 + (year - 2006) * 80,
      eraMultiplier: eraInfo.multiplier,
      shape: 'prism',
      accentColor: meta.accentColor,
      tags: ['télémétrie', 'gargantua', 'imagerie-réelle'],
      imageUrl: m2?.imageUrl,
      sourceName: m2?.sourceName ?? 'NASA',
      sourceUrl: m2?.sourceUrl,
    });
  }

  return generated;
}
