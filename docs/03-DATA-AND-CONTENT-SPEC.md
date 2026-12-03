# 03 — Data, Schemas & Content Specification (`ChronoMusée 2046`)

> **Companion to:** [`APP_CONCEPT.md`](../APP_CONCEPT.md) & [`01-ARCHITECTURE.md`](./01-ARCHITECTURE.md)  
> **Goal:** Provide exact TypeScript types, Zod validation schemas, deterministic metrics formulas, and curated seed content so coding `src/types/museum.ts`, `src/lib/metrics.ts`, and `src/data/*.json` is plug-and-play.

---

## 1. Exact TypeScript Contracts (`src/types/museum.ts`)

```typescript
import { z } from 'zod';

export type WingType = 'main' | 'explorer' | 'ocean';
export type EraId = 'digital-dawn' | 'acceleration' | 'speculative-horizon';
export type ArtifactShape = 'icosahedron' | 'torusKnot' | 'octahedron' | 'helix' | 'prism';
export type GlitchType = 'anachronism' | 'inverted-blueprint' | 'curator-contradiction';

export interface ExhibitArtifact {
  id: string;
  year: number; // 2006..2046
  wing: WingType;
  era: EraId;
  title: string;
  subtitle: string;
  summary: string;
  impactScore: number; // Base impact points used by Data Detective
  eraMultiplier: number; // 1.0 (2006-2015), 1.25 (2016-2026), 1.5 (2027-2046)
  shape: ArtifactShape;
  accentColor: string;
  vipLocked?: boolean; // True for 2046 VIP Horizon exhibits
  tags: string[];
  glitchId?: string; // Links to glitches.json if planted
}

export interface YearChamberMeta {
  year: number; // 2006..2046
  era: EraId;
  title: string;
  tagline: string;
  accentColor: string;
  isMilestone: boolean;
  vipLocked: boolean;
}

export interface MatrixGlitch {
  id: string;
  exhibitId: string;
  year: number;
  type: GlitchType;
  visualCue: string; // e.g., "mirror-flipped", "crimson-flicker"
  clueText: string;
  expectedReason: string;
  rewardTokens: number;
}

export interface CasinoCard {
  id: string;
  year: number;
  wing: WingType;
  title: string;
  pitch: string; // Shown before reveal
  isRealInvention: boolean; // True = real 2006-2046 exhibit; False = AI Hallucination
  revealExplanation: string;
}

export interface DetectiveAnomaly {
  id: string;
  label: string;
  description: string;
  affectedExhibitId: string;
  corruptedImpactScore: number; // e.g., 2x duplicated or 0 missing
  isDuplicate: boolean;
  expectedFixLabel: string;
}

export interface AuditDecision {
  anomalyId: string;
  action: 'accepted-fix' | 'flagged';
  reason: string;
  timestamp: number;
}

// Zod schema for MCP propose_exhibit tool (prompt-injection & bounds safe)
export const ProposeExhibitSchema = z.object({
  year: z.number().int().min(2006).max(2046),
  wing: z.enum(['main', 'explorer', 'ocean']),
  title: z.string().trim().min(3).max(80),
  summary: z.string().trim().min(15).max(400),
  confirmSubmission: z.boolean(),
});
```

---

## 2. Deterministic Data Detective Formula (`src/lib/metrics.ts`)

Every exhibit contributes to the station's **Impact Global** counter displayed in `TopTelemetryBar`:

$$\text{Impact Global} = \sum_{e \in \text{ActiveExhibits}} \text{round}\big(\text{effectiveScore}(e) \times e.\text{eraMultiplier}\big)$$

- **Normal State:** `effectiveScore(e) = e.impactScore`.
- **Simulated Anomaly State (`simulatedAnomalyId` active):**
  - If `anomaly.isDuplicate === true`: adds an extra duplicate record with `anomaly.corruptedImpactScore`.
  - If `anomaly.isDuplicate === false`: replaces the affected exhibit's `impactScore` with `anomaly.corruptedImpactScore` (e.g. `0`).
- **Audited State:** Once the user clicks **"Accepter la correction"** in `DataDetectiveModal`, the decision is stored in IndexedDB (`auditDecisions`), restoring the clean deterministic sum and marking the anomaly as `RESOLVED`.

---

## 3. Curated Content Blueprint (`src/data/*.json`)

### 3.1 `src/data/exhibits.json` — 41 Years + Milestone Exhibits + Wings II & III
Every year from `2006` to `2046` has a `YearChamberMeta` entry (generated cleanly in JSON so all 41 ring nodes are valid and enterable), plus **16+ rich milestone exhibits** across the 3 wings:

| Year | Wing | Title | Era | Shape |
| :--- | :--- | :--- | :--- | :--- |
| **2006** | `main` | *L'Aube du Cloud & Open Web* | `digital-dawn` | `icosahedron` |
| **2008** | `main` | *Registres Distribués & Cryptographie* | `digital-dawn` | `prism` |
| **2010** | `main` | *Protéines Repliées par Citoyens (Foldit)* | `digital-dawn` | `helix` |
| **2012** | `main` | *Révolution des Réseaux Profonds* | `digital-dawn` | `octahedron` |
| **2015** | `main` | *Accords Climatiques & Télémétrie Orbitale* | `digital-dawn` | `torusKnot` |
| **2018** | `explorer` | *Capsule Survie Namib — Stéphane Lévin* | `acceleration` | `octahedron` |
| **2018** | `explorer` | *Mule Autonome QrX16 & Capteurs Physio* | `acceleration` | `prism` |
| **2020** | `ocean` | *Bouée Surfrider & Prévision Houle Citoyenne* | `acceleration` | `torusKnot` |
| **2020** | `ocean` | *Journal d'Exposition & Carto Littorale* | `acceleration` | `helix` |
| **2022** | `main` | *Télescope James Webb & Imagerie Profonde* | `acceleration` | `icosahedron` |
| **2026** | `main` | *Le Prompt Obscur (Point d'Ancrage 2026)* | `acceleration` | `torusKnot` |
| **2030** | `main` | *Micro-Réseaux Solaires Auto-Cicatrisants* | `speculative-horizon` | `prism` |
| **2035** | `main` | *Dessalement Membranaire Zéro-Rejet* | `speculative-horizon` | `helix` |
| **2038** | `main` | *Réacteur à Fusion Compacte Tokamak-IX* | `speculative-horizon` | `torusKnot` |
| **2042** | `main` | *Habitats Lunaires Fermés (Héritage Namib)* | `speculative-horizon` | `octahedron` |
| **2046** | `main` | *L'Archive Quantique de Gargantua (VIP 🔒)* | `speculative-horizon` | `icosahedron` |

> [!NOTE]
> For non-milestone years (e.g., `2007`, `2014`, `2033`), `TesseractChamber.tsx` renders a **procedural era-themed capsule** with 2–3 curated micro-exhibits or era-bridging artifacts so **every single year from 2006 to 2046** feels alive when entered!

### 3.2 `src/data/glitches.json` — 3 Planted *Bug dans la matrice* Anomalies
1. **`glitch-2035-anachronism`:** The *Dessalement Membranaire (2035)* plaque cites *"les traités océaniques ratifiés en 2041"* — impossible chronologically. (`visualCue: "crimson-flicker"`, `+25 🪙`).
2. **`glitch-2018-mirror`:** In Wing II (*Namib 2018*), the *QrX16 Rover* wireframe blueprint rotates backwards (`scale.x = -1`) and displays mirrored coordinates (`S 23°` vs `N 23°`). (`visualCue: "inverted-blueprint"`, `+25 🪙`).
3. **`glitch-2026-contradiction`:** The *Prompt Obscur (2026)* plaque states *"0 serveurs centraux utilisés"*, while the glitched Curator hint claims *"hébergé sur un datacenter lunaire en 2026"*. (`visualCue: "phase-shift"`, `+25 🪙`).

### 3.3 `src/data/detective-anomalies.json` — 2 Reproducible *Data Detective* Scenarios
1. **`anom-fusion-2038-dup`:** *"Doublon Fusion 2038"* — Simulates a memory echo duplicating *Tokamak-IX* (`+14,500` phantom impact pts).
2. **`anom-ocean-2020-null`:** *"Perte Télémétrie Surfrider 2020"* — Simulates a dropped sensor packet setting *Bouée Surfrider* impact to `0`.

### 3.4 `src/data/casino-cards.json` — 8 Mystery Cards (4 Real, 4 AI Hallucinations)
- Mixes real museum breakthroughs (`2010 Foldit`, `2018 Namib QrX16`, `2020 Surfrider`, `2038 Fusion`) with plausible-sounding AI hallucinations (e.g., *"2031 — Ascenseur Orbital en Graphène de Brest"*, *"2019 — Surfboards à Propulsion Ionique"*).
