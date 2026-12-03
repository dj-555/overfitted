# 02 — UX, UI & 3D Spatial Design Specification (`ChronoMusée 2046`)

> **Companion to:** [`APP_CONCEPT.md`](../APP_CONCEPT.md) & [`01-ARCHITECTURE.md`](./01-ARCHITECTURE.md)  
> **Design Philosophy:** *Interstellar* awe meets razor-sharp, zero-clutter sci-fi telemetry. Every interactive element is reachable in **≤ 2 clicks** for hackathon judges.  
> **Visual & Spatial Benchmarks:**
> - **Awwwards (`https://www.awwwards.com`):** Editorial WebGL polish, intentional camera choreography, crisp typographic hierarchy, and tactile micro-interactions.
> - **Drafty (`https://drafty-app.com`):** Clean spatial canvas ergonomics, effortless node/card legibility, and distraction-free floating toolbars.
> - **Spline 3D (`https://mcp.spline.design/mcp`):** Optional hero 3D artifacts/stations authored via Spline MCP and embedded cleanly alongside the procedural R3F Gargantua Black Hole.

---

## 1. Visual Design System & Era Tokens

### Typography (Google Fonts via `next/font/google`)
- **Display / Headers:** `Space Grotesk` (weights `500, 700`) — geometric, architectural, futuristic.
- **Body / Plaques:** `Inter` (weights `400, 500, 600`) — crisp legibility over dark glassmorphism.
- **Telemetry / Years / Coordinates:** `JetBrains Mono` (weights `400, 600`) — tabular numbers for `2006–2046`, Impact counters, and Data Detective formulas.

### Color Palette & Era Themes

| Context | Primary Accent | Secondary / Glow | Background Surface |
| :--- | :--- | :--- | :--- |
| **Gargantua Hub (Default)** | `#FFBE76` (Accretion Gold) | `#FFF3D1` (Photon White) | `#03050A` (Deep Space Void) |
| **Era 1: Digital Dawn (`2006–2015`)** | `#38BDF8` (Sky Cyan) | `#F59E0B` (Warm Amber) | `#070D19` (Obsidian Blueprint) |
| **Era 2: Acceleration (`2016–2026`)** | `#A855F7` (Neural Violet) | `#22D3EE` (Electric Teal) | `#090614` (Deep Indigo) |
| **Era 3: Speculative Horizon (`2027–2046`)** | `#10B981` (Quantum Emerald) | `#E879F9` (Tesseract Magenta) | `#040B0E` (Void Emerald) |
| **Wing II: Explorateurs (`2018 Namib`)** | `#F59E0B` (Solar Sand) | `#EF4444` (Heat Alert) | `#120B05` (Arid Dusk) |
| **Wing III: Océan (`2020 Surfrider`)** | `#06B6D4` (Bioluminescent Cyan) | `#3B82F6` (Deep Swell) | `#030F18` (Abyssal Blue) |
| **Casino des Époques** | `#FACC15` (Chrono-Token Gold) | `#C084FC` (VIP Hologram) | `#0E0718` (Velvet Void) |
| **Matrix Glitch (*Bug dans la matrice*)** | `#F43F5E` (Anomaly Crimson) | `#2DD4BF` (Phase Shift) | Chromatic aberration split |

### Glassmorphism HUD Standard
```css
/* Standard floating HUD panel */
bg-slate-950/65 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl
```

---

## 2. Screen & Spatial Flow

```mermaid
flowchart LR
    HUB["Orbital Hub (Gargantua + 41-Year Ring)"] -->|Click Year / Scrub + Enter| WARP["Wormhole Warp (1.2s)"]
    WARP --> CHAMBER["Tesseract Chamber (2006–2046)"]
    HUB -->|Click Wing II Satellite| WING2["Wing II: Namib Cockpit (2018)"]
    HUB -->|Click Wing III Satellite| WING3["Wing III: Surfrider Buoy (2020)"]
    HUB -->|Click Casino Dock| CASINO["Le Casino des Époques Modal"]
    CHAMBER -->|Click Exhibit| MODAL["Exhibit Inspector + Signaler Anomalie"]
    CHAMBER -->|Return to Orbit| HUB
    WING2 -->|Return to Orbit| HUB
    WING3 -->|Return to Orbit| HUB
    HUB -->|Click 'Vérifier ce chiffre'| DETECTIVE["Data Detective Modal"]
    HUB -->|Click Anomaly Counter| JOURNAL["Bug dans la matrice Journal"]
```

---

## 3. 3D Scene Specifications

### 3.1 `GargantuaHub.tsx` (The Centerpiece)
- **Camera:** `fov: 45`, default position `[0, 8, 26]`, `OrbitControls` with `enableDamping`, `minDistance: 10`, `maxDistance: 42`, `maxPolarAngle: Math.PI * 0.72`.
- **Black Hole Core:** Pitch-black sphere (`radius = 3.2`) + subtle Fresnel rim (`#ffbe76`).
- **Accretion & Lensing Plane:** `18 × 18` billboarded shader quad + tilted equatorial torus (`rotation={[Math.PI * 0.44, 0, 0.12]}`) running `gargantua.glsl.ts` (gravitational bending + Doppler beaming).
- **41-Year Chrono-Ring (`radius = 12.5`):**
  - `InstancedMesh` of 41 glowing nodes (`2006`–`2046`).
  - Hovering a node scales it `1.4x` and displays a floating year tooltip + era color.
  - `2046` node has a violet-gold ring + lock badge until unlocked via *Le Casino des Époques* (`3` wins or `1` VIP Jackpot).
- **Satellite Wings (`radius = 17.5`):**
  - Wing II (Namib 2018) at `+18°` inclination — solar-gold capsule + rotating radar.
  - Wing III (Surfrider 2020) at `-18°` inclination — cyan oceanographic ring + pulse halo.

### 3.2 `TesseractChamber.tsx` (Data-Driven 41-Year Room)
- **Geometry:** Infinite-feeling wireframe tesseract grid (`BoxGeometry` ribs + glowing floor grid) whose color, fog density, and rib speed adapt automatically to the active Era (`2006–2015`, `2016–2026`, `2027–2046`).
- **Exhibits:** 3 to 5 `ExhibitPedestal` nodes arranged in a semi-circle (`radius = 6.5`), each with a procedural 3D geometric artifact (icosahedron, torus knot, octahedron, DNA helix, or holographic frame) + floating title label.
- **Matrix Glitch FX:** If an exhibit has an active planted glitch (`glitches.json`), its pedestal subtly jitters, shows a `180°` mirror-flipped wireframe, or flickers crimson every `4s`.

### 3.3 `WingExplorer.tsx` (Wing II — 2018 Namib) & `WingOcean.tsx` (Wing III — 2020 Surfrider)
- **Wing II:** Sand-gold dome cockpit with 3 interactive 3D stations: *Physio-Telemetry Console*, *Solar/Weather Dome*, and *QrX16 Autonomous Rover* (orbiting miniature rover mesh).
- **Wing III:** Deep-ocean dome with animated procedural wave-mesh floor and 3 interactive 3D stations: *Swell & Tide Aggregator*, *Pollution Exposure Logger*, and *Citizen Science Map Globe*.

---

## 4. HUD & Modal Specifications (All 5 Défis Accessible in ≤ 2 Clicks)

### 4.1 `TopTelemetryBar.tsx` (Always Visible, Top-Left to Top-Right)
- **Left:** Station Title (`CHRONOMUSÉE 2046`) + current location pill (`ORBIT GARGANTUA` | `CHAMBRE 2035` | `AILE II · NAMIB` | `AILE III · OCÉAN`).
- **Center (Data Detective Entry):**
  - `Impact Global: 84,250 pts · 12 Inventions` + prominent **"Vérifier ce chiffre"** button (opens `DataDetectiveModal`).
- **Right (Quick Controls):**
  - **P2P Peers Badge:** `● 3 Visiteurs P2P` (green dot when Trystero peers connected, shows local peer ID & room selector).
  - **Anomalies Badge:** `⚠ 0/3 Anomalies` (opens `GlitchJournalModal`).
  - **AI Curator Button:** `IA Guide` (opens `CuratorChatDrawer`).
  - **Audio Toggle** (`Volume2` / `VolumeX`), **Low-GPU Toggle**, **2D Mode Toggle** (`Mode Accessible 2D`).

### 4.2 `ChronoRingScrubber.tsx` (Bottom Dock)
- Horizontal timeline slider `2006 ────────●──────── 2046` with clickable milestone pills (`2006`, `2010`, `2018`, `2020`, `2026`, `2035`, `2042`, `2046 🔒`).
- Primary CTA: **"Plonger dans [Année]"** (triggers Wormhole Warp).
- Flanking Quick-Dock buttons: **"Aile II · Explorateurs (2018)"**, **"Aile III · Océan (2020)"**, and **"🎰 Casino des Époques"** (highlighted in gold).

### 4.3 `CasinoModal.tsx` (*All in sur l'UX — CGI · 800 €*)
- **Header:** Chrono-Token balance (`100 🪙`), Win Streak (`0/3` toward unlocking `2046 VIP`), and **P2P Bluff Mode** toggle (challenge connected WebRTC peers!).
- **Tab 1 — Roulette Temporelle:** Spin a sleek animated wheel (`2006–2046` + `Wing II` + `Wing III` + `JACKPOT 2046`) to win tokens and jump straight to that chamber.
- **Tab 2 — Bluff de l'IA (Mystery Invention Cards):**
  - Draws a 2006–2046 invention card with 3D CSS/GSAP flip animation.
  - Calls `/api/curator` (`mode: 'bluff'`) so the AI Curator gives a persuasive pitch.
  - Player bets `10 🪙` and guesses: **"Vraie Invention"** vs. **"Hallucination IA"**.
  - Reveal shows truth + explanation; `3` correct guesses unlock the **2046 VIP Chamber**.

### 4.4 `DataDetectiveModal.tsx` (*Data Detective — BGH · 300 €*)
- Displays the exact deterministic formula: `Impact Global = Σ (baseImpact × eraMultiplier)` (excluding flagged anomalies).
- **Anomaly Replay Toggle:** One-click **"Simuler une anomalie"** (e.g., *Doublon Fusion 2038* or *Valeur manquante 2020*) showing a live **Before vs. After** diff table.
- **Action Bar:** **"Accepter la correction"** or **"Signaler / Rejeter"** with a reason input → saved immediately to IndexedDB and updates the live TopTelemetryBar counter.

### 4.5 `GlitchJournalModal.tsx` & Exhibit `"Signaler une anomalie"` (*Bug dans la matrice — CESI · 200 €*)
- Inside any `ExhibitModal`, a subtle **"Signaler une anomalie"** button lets the user pick what looks wrong (e.g., *Date anachronique*, *Plan inversé*, *Contradiction IA*) and add a note.
- Correct reports unlock badge progress (`1/3`, `2/3`, `3/3`) and award `+25 🪙` Chrono-Tokens in the Casino!

### 4.6 `src/app/not-found.tsx` (404 Easter Egg)
- Visiting any invalid route (e.g., `/year/1999` or `/lost`) renders **"Chambre Perdue dans le Temps — Erreur 404"** inside a mini void canvas with drifting debris, a cheeky AI Curator quote (*"Vous avez dépassé l'horizon des événements..."*), and a **"Retourner en orbite (Gargantua)"** button + `+10 🪙` secret Easter Egg token bonus.

---

## 5. Procedural Web Audio API (`src/lib/audio.ts` — `0 KB` Assets)
- **Muted by default** until first user click (respects browser autoplay policy).
- **Gargantua Drone:** Low-pass filtered `55 Hz` + `82.5 Hz` sine/triangle oscillators with subtle LFO modulation.
- **Warp Whoosh:** White-noise buffer swept through a bandpass filter (`200 Hz → 2400 Hz → 300 Hz`) over `1.1s`.
- **Casino Foley:** Crisp synthesized chip-click (`1800 Hz` short decay) and win chime (`C5-E5-G5-B5` arpeggio).
- **Glitch Buzz:** Brief `120 Hz` sawtooth crackle when inspecting a glitched exhibit.
