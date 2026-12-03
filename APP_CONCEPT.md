# APP_CONCEPT.md — ChronoMusée 2046: Le Musée des Réussites de l'Humanité (2006–2046)

> **Event:** La Nuit de l'Info 2026 (20e édition — Sunset 16:39 to Sunrise 08:01, 14-Hour Build Scope)  
> **Architecture Paradigm:** Zero-Cost (`0 €`) Serverless + WebGL2/Three.js Procedural Time-Station + Browser-to-Browser WebRTC + Streamable HTTP MCP  
> **Unified Scope:** **All 3 Official Hackathon Subjects** + **5 High-Synergy Partner Défis** (**2,250 €** Total Prize Pool)

---

## 1. Executive Vision & Interstellar Narrative

### 1.1 The *Interstellar* Gargantua & Tesseract Metaphor (Maximum Spectacle, Minimum Scope Bloat)

In a 14-hour overnight hackathon, most 3D web projects fail for one of two reasons: either they attempt to load tens of megabytes of hand-modeled `.glb` museum halls (blowing up frame rates, Git LFS quotas, and mobile browsers), or they build a flat 2D card grid with a decorative spinning cube in the corner.

**ChronoMusée 2046** solves both problems by adopting an **orbital *Interstellar* Gargantua + Tesseract spatial architecture**:

1. **Mathematical Beauty Over Heavy Assets:** A supermassive black hole (`Gargantua`) surrounded by a relativistic accretion disk and gravitational lensing halo requires **zero external 3D textures or `.glb` downloads**—it is 100% procedural GLSL fragment math running at 60 FPS in under 4 KB of shader code.
2. **Data-Driven 41-Year Tesseract:** Instead of modeling 41 separate museum rooms for **2006–2046**, a single parametric **Tesseract Chamber component** dynamically reconfigures its geometry, lighting palette, grid density, and exhibit pedestals from a typed JSON catalog (`exhibits.json`) across three distinct visual eras.
3. **Time Dilation as UI Navigation:** In general relativity, orbiting closer to an event horizon compresses and bends time. Rotating the **Orbital Chrono-Ring** around Gargantua lets visitors scrub smoothly across 41 years of human history and future breakthroughs (`2006` → `2046`), plunging through a relativistic **Wormhole Warp** into any year or satellite wing.

> [!IMPORTANT]
> Every visual and technical choice in **ChronoMusée 2046** serves a strict dual purpose: delivering an unforgettable "waouh" effect in the first 5 seconds of jury evaluation while keeping total asset bundle weight near zero and keeping every module decoupled for parallel overnight development.

### 1.2 Narrative Cohesion: One Story Explaining 3 Subjects & 5 Défis

The 2026 national prompt states that after typing nonsense into an obscure AI prompt, you were projected 20 years into **2046**, witnessed how humanity overcame existential crises through ingenuity and solidarity, and snapped back to **2026**—with your **memories already beginning to fade**.

In **ChronoMusée 2046**, that single narrative premise justifies **every wing and every défi** without a single forced seam:

- **Why a Black Hole Station (*Sujet 1 · 2026*):** To stop your 2046 memories from evaporating, you anchored an archival space station—**ChronoMusée 2046**—in stable relativistic orbit around Gargantua, locking 41 temporal chambers (`2006–2046`) into a navigable ring.
- **Why Two Satellite Wings Orbit the Main Ring (*Sujet 2 · 2018 & Sujet 3 · 2020*):** Humanity's survival by 2046 rested on two foundational field experiments from the 20th-edition archives, preserved as full interactive habitat wings docked to the station:
  - **Wing II — Salle des Explorateurs Extrêmes (*Sujet 2 · 2018 — Stéphane Lévin / Seul dans le Namib*):** How extreme-desert solo survival cockpits, physiological telemetry, and autonomous rover mules (`QrX16`) pioneered 2040s off-world and extreme-climate resilience.
  - **Wing III — Salle Océan & Surfeurs Citoyens (*Sujet 3 · 2020 — Surfrider Foundation*):** How everyday surfers turned coastal sessions into a continent-wide citizen-science water-quality sensor network that saved Europe's littoral ecosystems.
- **Why *Le Casino des Époques* Exists (*All in sur l'UX — CGI · 800 €*):** High-energy future memories (`2046 VIP Horizon`) are quantum-locked behind probability gates. Visitors wager free **Chrono-Tokens** on the 3D Orbital Roulette and Mystery Invention Cards while an **AI Curator Hologram** tests their intuition—sometimes helping, sometimes **bluffing** with plausible hallucinations.
- **Why Glitches Haunt the Chambers (*Bug dans la matrice — CESI · 200 €*):** Because your memories of 2046 are actively degrading, subtle temporal, geometric, and narrative anomalies bleed into exhibit plaques, 3D blueprints, and Curator hints—inviting observant visitors to investigate and log clues.
- **Why Numbers Must Be Audited (*Data Detective — BGH · 300 €*):** Corrupted memory sectors introduce duplicate or missing telemetry records into the station's **Impact Global** index. Visitors open the *"Vérifier ce chiffre"* inspector to trace raw sources, replay anomalies, and record auditable corrections.
- **Why Visitors Float Together Without a Central Server (*Débranchez le serveur! — AXOPEN · 350 €*):** Central Earth servers collapsed decades ago; visitors synchronize directly browser-to-browser via **WebRTC** (`Trystero`) + local **IndexedDB**, seeing live 3D astronaut-orb avatars and playing multiplayer Casino Bluff with zero relay server.
- **Why External AIs Can Dock Directly (*IA qu'à demander 🙋 — MCP · 600 €*):** Since an obscure AI prompt launched your time jump in the first place, the station exposes an open **Model Context Protocol (`/api/mcp`)** docking port so external AI agents (Claude, Cursor, ChatGPT) can search exhibits, build guided tours, and propose verified restorations.

---

## 2. 3D Spatial Architecture & Visual Direction

### 2.1 Hub Scene: Gargantua Orbit, Accretion Disk GLSL Shader & 41-Year Ring

When the visitor loads `/`, the viewport opens directly into the **Orbital Hub** (`<Canvas dpr={[1, 1.75]} camera={{ position: [0, 8, 26], fov: 45 }}>`):

1. **Central Singularity (`GargantuaMesh`):**
   - **Event Horizon Core:** Matte pitch-black sphere (`radius = 3.2`) with depth-write enabled and fresnel photon-ring rim glow (`#ffbe76` → `#ffffff`).
   - **Relativistic Accretion Disk + Gravitational Lensing Plane:** A view-aligned billboard quad (`18 × 18` world units) coupled with a tilted equatorial torus disk (`rotation={[Math.PI * 0.44, 0, 0.12]}`). Ray-bending UV distortion warps the upper and lower halves of the disk around the shadow of the black hole, applying relativistic **Doppler beaming** (approaching left side blueshifted white-gold `#fff3d1`, receding right side redshifted deep amber-crimson `#c83e1b`).
2. **41-Year Orbital Chrono-Ring (`radius = 12.5`):**
   - Rendered via a single `THREE.InstancedMesh` (`count = 41`, 1 draw call) arranged at angular intervals $\theta_i = \frac{2\pi i}{41}$ for years `2006` through `2046`.
   - Milestone years (`2006`, `2010`, `2018`, `2020`, `2026`, `2035`, `2042`, `2046`) pulse with larger octahedral beacons and floating `@react-three/drei` `<Text>` labels.
   - `2046` glows violet-gold with a holographic padlock icon until unlocked in *Le Casino des Époques* (or unlocked via `3` earned Chrono-Wins).
3. **Wing II & Wing III Orbital Stations (`radius = 17.5`):**
   - **Wing II Station (*Namib Extreme Outpost — 2018*):** Orbiting at inclination $+18^\circ$, styled as an arid solar-gold geodesic telemetry capsule (`#f59e0b`) flanked by a miniature rotating radar dish.
   - **Wing III Station (*Surfrider Littoral Buoy — 2020*):** Orbiting at inclination $-18^\circ$, styled as a bioluminescent cyan oceanographic ring-station (`#06b6d4`) with animated wave-ring shaders.
4. **Performance-Safe Starfield:**
   - Single `THREE.Points` buffer (`3,500` vertices, custom vertex size attenuation, zero per-frame JS array mutations) + postprocessing `<Bloom luminanceThreshold={0.75} mipmapBlur intensity={0.85} />` (automatically disabled when Low-GPU mode is active).

#### Production-Ready Gargantua Accretion & Lensing Shader (`src/shaders/gargantua.glsl.ts`)

```glsl
// Vertex Shader
varying vec2 vUv;
void main() {
  vUv = uv * 2.0 - 1.0; // Normalized [-1, 1] screen-aligned quad coordinates
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// Fragment Shader (Gravitational Lensing + Doppler Beaming, 0 Textures)
uniform float uTime;
uniform float uWarpIntensity; // 0.0 idle -> 1.0 during Wormhole Plunge
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 p = vUv;
  float r = length(p);
  float rs = 0.28 - uWarpIntensity * 0.12; // Schwarzschild shadow radius

  // Photon sphere shadow
  if (r < rs) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  // Relativistic gravitational deflection: bend Y coordinate into equatorial plane
  float deflection = (rs * rs) / max(r - rs, 0.015);
  vec2 diskCoord = vec2(p.x, p.y * 3.6 - sign(p.y) * deflection * 0.85);
  float diskR = length(diskCoord);

  // Spiral turbulence in accretion plasma
  float angle = atan(diskCoord.y, diskCoord.x) + uTime * 0.65 - 3.5 / (diskR + 0.2);
  float bands = noise(vec2(diskR * 14.0, angle * 3.0)) * 0.65
              + noise(vec2(diskR * 28.0 - uTime, angle * 6.0)) * 0.35;

  // Radial mask + photon ring spike
  float diskMask = smoothstep(0.30, 0.42, diskR) * smoothstep(1.05, 0.52, diskR);
  float photonRing = exp(-48.0 * abs(r - (rs + 0.022)));

  // Relativistic Doppler beaming (left brighter/hotter, right dimmer/redder)
  float doppler = clamp(1.0 - p.x * 0.55, 0.35, 1.65);
  vec3 hotColor = vec3(1.0, 0.94, 0.82);
  vec3 midColor = vec3(0.98, 0.56, 0.18);
  vec3 redColor = vec3(0.72, 0.16, 0.06);

  vec3 col = mix(redColor, midColor, clamp(doppler * 0.7, 0.0, 1.0));
  col = mix(col, hotColor, clamp((doppler - 0.9) * 1.1 + photonRing, 0.0, 1.0));

  float intensity = (diskMask * (0.45 + 0.85 * bands) * doppler) + photonRing * 1.35;
  float alpha = clamp(intensity, 0.0, 1.0);

  gl_FragColor = vec4(col * intensity, alpha);
}
```

### 2.2 Wormhole / Tesseract Entry Transition

Clicking any year node (`2006–2046`) or satellite wing triggers a **900 ms GSAP + Shader Wormhole Transition** (`useWormholeTransition`):

1. **Phase 1 — Lock & Accelerate (`0–450 ms`):** Camera smoothly slerps toward the selected node while `camera.fov` widens from `45` → `92` and `uWarpIntensity` ramps from `0.0` → `1.0`, stretching starfield points into radial relativistic streaks.
2. **Phase 2 — Tesseract Snap (`450 ms`):** At peak white-gold photon flash (`opacity: 0.9`, respected cleanly without strobe if `prefers-reduced-motion` is enabled—fading smoothly instead), React state swaps active scene view from `'hub'` to `'chamber'` without unmounting the WebGL `<Canvas>`.
3. **Phase 3 — Decelerate & Settle (`450–900 ms`):** `camera.fov` eases back `92` → `50` inside the target **Tesseract Chamber**, settling at `[0, 1.7, 7.5]` facing the central exhibit pedestals.

### 2.3 Inside the 3D Year Chambers (2006–2046) & 3 Visual Eras

All 41 years of the **Main Wing** share one modular `<TesseractChamber year={selectedYear} />` scene powered by data-driven era presets, guaranteeing **zero duplicated scene code**:

| Visual Era | Years | Architectural Geometry & Shader Palette | Ambient Atmosphere & Thematic Focus |
|---|---|---|---|
| **I. Digital Dawn** | `2006–2015` | Brushed obsidian floor grid, warm copper-amber Tesseract ribs (`#d97706`), CRT/LCD glass monoliths | Early smartphones, CRISPR origins, renewable grid seeds, citizen open data |
| **II. Acceleration** | `2016–2026` | Specular slate hex-grid, electric cyan-blue laser struts (`#38bdf8`), volumetric floating HUD frames | mRNA vaccines, climate accords, extreme exploration (`2018`), ocean monitoring (`2020`), generative AI (`2026`) |
| **III. Speculative Horizon** | `2027–2046` | Translucent crystalline Tesseract lattice, pearlescent gold-violet light shafts (`#a855f7` / `#fbbf24`), zero-G levitating pedestals | Frugal offline AI, orbital solar, net-negative carbon concrete, modular fusion (`2038`), **2046 VIP Omega Archive** |

Each chamber renders **3 to 4 Exhibit Pedestals** arranged in a $120^\circ$ semi-arc:
- Procedural low-poly symbolic 3D artifact (`<ArtifactSculpture type={exhibit.geometryPreset} />` — e.g., tokamak torus-knot, DNA double helix, desert rover chassis, wave buoy, satellite array) rotating gently above a holographic plinth.
- Floating `<Html transform distanceFactor={6}>` diegetic glass plaque showing year, title, impact metric, and quick-action buttons: **`Inspecter`**, **`Signaler une anomalie`** (*Bug dans la matrice*), and **`Audio Synthèse`**.

### 2.4 Dedicated Spatial Layouts for Wing II & Wing III

#### Wing II — Salle des Explorateurs Extrêmes (*Sujet 2 · 2018 — Stéphane Lévin / Seul dans le Namib*)
Stepping into Wing II places the visitor inside a **3D Namib Desert Geodesic Cockpit** surrounded by heat-haze amber dunes (`fog` color `#78350f`):
- **Centerpiece 3D Artifact:** Interactive **`QrX16` Autonomous 4x4 Rover Mule** + perimeter snake-detection micro-bot **`CH2019`** patrolling a circular radar grid.
- **Interactive Telemetry HUD Wall (3 Diegetic Panels):**
  1. **Physiological & Micro-Climate Cockpit:** Live simulated sliders for Ground Temp (`+70°C`), Air Gusts (`47°C`), Hygrometry (`8%`), Wind Speed, and Explorer Fatigue/Core Temp—dynamically triggering **"ALERTE COUP DE CHALEUR — REPORTER LE RAID"** or **"ALERTE CH2019 : VIPÈRE DÉTECTÉE À 4M"**.
  2. **EVA Pre-Departure Smart Checklist:** Interactive toggle verification of water rations, solar battery charge, satellite radio link, and medical protocol completion—turning green only when survival margin $\ge 95\%$ for a 4-day / 70 kg pack trek.
  3. **2018 → 2046 Lunar Lineage Plaque:** Connects Stéphane Lévin's 121-day *Seul dans le Namib* isolation experiment directly to 2042 Lava-Tube Lunar Base life-support autonomy.

#### Wing III — Salle Océan & Surfeurs Citoyens (*Sujet 3 · 2020 — Surfrider Foundation*)
Stepping into Wing III immerses the visitor inside a **Sub-Surface Glass Ocean Observatory** beneath an animated Gerstner-wave water surface (`#0891b2` caustics):
- **Centerpiece 3D Artifact:** Interactive **3D Bathymetric Littoral Globe & Smart Surfboard Fin Sensor** showing year-round (winter + summer) European coastal monitoring stations.
- **Interactive Surfrider Citizen Station (3 Diegetic Panels):**
  1. **Pre-Session Spot Aggregator:** Unified swell height (`2.4m @ 14s`), tide phase, offshore wind, and seabed type selector (Biarritz Grande Plage, Hossegor, Capbreton, Brest).
  2. **1-Tap Post-Session Waterman Logger:** Frictionless digital replacement for Surfrider's paper sheets—logging session duration (`hh:mm`), swimmer/boat counts (fishing, leisure, sail), personal chemical footprint checkboxes (sunscreen, perfume, fuel), and visible hazards (bacteriological slicks, chemical runoff, macro-waste—including the infamous floating toilet bowl easter egg from the 2020 brief!).
  3. **2020 → 2046 European Advocacy Impact:** Visualizes how crowdsourced winter surf logs forced the 2029 EU Year-Round Bathing Water Directive.

### 2.5 3D *Casino des Époques* Lounge (*All in sur l'UX — CGI*)

Accessible from the top HUD bar or the central golden portal in the Hub, **Le Casino des Époques** floats directly above Gargantua's photon ring:

- **3D Orbital Roulette Wheel:** A 12-sector mechanical-holographic wheel divided into eras (`2006–2015`, `2016–2026`, `2027–2036`, `2037–2046`, `Wing II Explorer`, `Wing III Ocean`, `Jackpot Temporel`). Visitors spend **10 Free Chrono-Tokens** (zero real money; tokens regenerate via museum exploration and anomaly discovery) to spin with realistic angular deceleration physics.
- **3D Flipping Mystery Invention Cards:** Landing on a sector deals **3 Mystery Cards** in 3D space (`GSAP` $180^\circ$ Y-axis flip with gold foil rim shader).
- **AI Curator Hologram (`Chronos-IA`):** A hovering polyhedral wireframe head pulsing with speech amplitude. For each drawn card, the AI Curator (powered by Groq `llama-3.3-70b-versatile` with instant local fallback) delivers a dramatic pitch and challenges the player(s):
  - **Mode Bluff Temporel:** *"Cette percée de 2039 a-t-elle réellement sauvé l'humanité, ou est-ce une hallucination de ma mémoire corrompue ?"*
  - Correct calls award **+25 Chrono-Tokens**; accumulating **100 Chrono-Tokens** unlocks the **2046 VIP Omega Wing** and mints a holographic **"Conservateur Temporel"** badge on the visitor's P2P avatar.

### 2.6 3D Memory Glitches (*Bug dans la matrice*) & P2P Avatars (*Débranchez le serveur!*)

- **Visualizing Memory Glitches in 3D:** Glitches are **subtle, diegetic, and reward close observation** (never obnoxious full-screen flashing):
  1. **Geometric Inversion:** A specific 3D artifact blueprint renders mirror-inverted (`scale={[-1, 1, 1]}`) with a faint 2-pixel RGB chromatic split only visible when orbiting past $45^\circ$.
  2. **Chronological Paradox Plaque:** An exhibit dated `2035` cites validation from the *"Concours Lépine Spatial 2041"* in its technical footnote.
  3. **Cross-Modal Curator Contradiction:** Clicking *"Écouter Chronos-IA"* on a specific exhibit delivers a spoken/caption detail (`"inventé à Nouakchott en 2031"`) that contradicts the engraved plinth (`"inventé à Oslo en 2031"`).
- **Live P2P Co-Visitors (`Trystero` WebRTC):** Every connected peer in the same room/year appears as a **glowing 3D Astronaut-Orb Avatar** (`<PeerAvatar />`) with smooth `THREE.Vector3.lerp` position interpolation (`12 Hz` state broadcast over WebRTC DataChannels), floating callsign, live laser-pointer ray when inspecting an exhibit, and emoji/note bubbles.

---

## 3. UX, Controls, Accessibility & 404 Easter Egg

### 3.1 Multi-Modal Controls (Desktop, Mobile & Keyboard-First)

| Input Mode | Hub Navigation | Inside 3D Chambers & Casino |
|---|---|---|
| **Mouse / Trackpad** | Drag to orbit Gargantua; scroll to zoom ring; click any Year/Wing beacon to warp | Drag to look/orbit; click any Pedestal or HUD panel to smoothly glide camera to inspection focus |
| **Keyboard Only (`A11y`)** | `←` / `→` cycle years (`2006–2046`); `Tab` focuses Wings & HUD buttons; `Enter` warps; `C` opens Casino | `1`–`4` focus exhibits; `I` inspects; `G` opens Glitch Journal; `D` opens Data Detective; `Esc` returns to Hub |
| **Mobile Touch** | 1-finger orbit scrub around year ring; pinch zoom; bottom year-slider drawer | Swipe to rotate room; tap pedestal to inspect; responsive bottom sheet for plaques & Casino cards |

### 3.2 Accessibility & Low-GPU / 2D-Fallback Toggle ("Mode Sobriété / Lecture Accessible")

> [!TIP]
> Hackathon jury laptops often run on integrated GPUs with 30 browser tabs open. Providing an instant **Low-GPU / 2D Accessible Toggle** protects your demo from frame drops AND wins massive UX/accessibility points.

Located permanently in the top-right header (`⚡ Mode Sobriété / 2D`):
- **Low-GPU 3D Tier (Auto-triggered if FPS < 28 for 2s):** Disables `<Bloom>` postprocessing, lowers `dpr` to `1.0`, and simplifies Gargantua's ray-deflection shader pass.
- **Full 2D Accessible Archive Mode:** Replaces the WebGL canvas with a high-contrast, WCAG AA (`>= 7:1`), screen-reader-optimized (`aria-live="polite"`) interactive timeline grid where **100% of features** (all 3 Wings, Casino Roulette/Cards, P2P Room Chat, Data Detective Inspector, and Matrix Glitch reporting) remain fully playable via keyboard and assistive tech, plus **Web Speech API (`speechSynthesis`)** audio descriptions for exhibits.

### 3.3 The `"Room Lost in Time"` 404 Easter Egg (`src/app/not-found.tsx`)

Directly earning bonus points for **All in sur l'expérience utilisateur** (*+1 pt themed 404 + casino easter eggs*):
- Navigating to any invalid URL (e.g., `/2099` or `/salle-introuvable`) drops the user into **"Erreur 404 — Salle Tombée sous l'Horizon des Événements"**.
- A mini 3D scene renders floating casino chips, a broken pocket watch, and a drifting joker card (`"404 — RIEN NE VA PLUS !"`).
- Visitors can click **"Tenter le Tout pour le Tout (Quitte ou Double)"**: a single 50/50 quantum coin flip that awards a secret **+15 Chrono-Tokens** easter-egg bonus before warping them safely back to the Hub!

### 3.4 Procedural Web Audio API Spatial Soundscape (`0 KB` Audio Assets)

Instead of bundling heavy `.mp3` files, `src/lib/soundscape.ts` synthesizes all audio procedurally via the native browser **Web Audio API** (muted until first user click, with a persistent `🔊 / 🔇` HUD toggle):
- **Gargantua Sub-Bass Drone:** Filtered dual-oscillator `55 Hz` + `82.4 Hz` (perfect fifth) organ pad inspired by *Interstellar*, modulated by camera distance to the event horizon.
- **Casino Foley:** Crisp white-noise burst + resonant bandpass ticks (`1,200 Hz`) synced to each roulette peg pass, `880 Hz` → `1,320 Hz` arpeggio on Chrono-Token wins, and tactile card-snap envelopes.

---

## 4. 5-Défi Integration & Jury Verification Matrix

Every judge evaluates dozens of projects under extreme time pressure. We include a collapsible **"🎯 Mode Jury (Accès Direct Défis)"** quick-jump pill in the bottom-left corner so any judge can verify their specific défi in **under 60 seconds**:

| # | Défi & Partner | Prize & Current Odds | Exact UI / 3D Entry Point | Technical Implementation | < 60s Judge Verification Protocol |
|---|---|---|---|---|---|
| **1** | **All in sur l'expérience utilisateur** *(CGI)* | **800 €** *(500 / 200 / 100 €)* · 64 teams | Top HUD **`🎰 Casino des Époques`** button, Hub Golden Portal, & `/404` page | 3D R3F Roulette + 3D Flipping Cards + Groq `llama-3.3-70b-versatile` AI Curator Bluff (`/api/curator` + local fallback) + Web Audio casino foley + Chrono-Tokens in IndexedDB (0 real money) | 1. Click `🎰 Casino` → Spin 3D Roulette (`-10` tokens).<br>2. Flip a Mystery Card & answer Chronos-IA's *Real vs. Bluff* challenge.<br>3. Visit `/lost-room` to test the 3D Casino 404 easter egg. |
| **2** | **IA qu'à demander 🙋** *(Campus St-Denis)* | **600 €** *(1 winner)* · 39 teams | Live HTTP endpoint **`/api/mcp`** + Top HUD **`🤖 Port MCP`** copy-config modal | `@modelcontextprotocol/sdk` Streamable HTTP server + `zod` schemas + prompt-injection sanitizer + confirmation token on `propose_exhibit` | 1. Click `🤖 Port MCP` to copy the live Vercel URL config or run the 1-line `npx @modelcontextprotocol/inspector` command from `README.md`.<br>2. Call `search_exhibits`, `generate_guided_tour`, and `propose_exhibit`. |
| **3** | **Débranchez le serveur!** *(AXOPEN)* | **350 €** *(150 / 100 / 50 / 50 €)* · **10 teams** | Top HUD **`🛰️ Salon P2P (N pairs)`** pill + live 3D Astronaut-Orb avatars in scene | `trystero/nostr` WebRTC DataChannels + public STUN + `idb-keyval` local-first persistence; zero backend relay for positions, chat, or multiplayer Casino bets | 1. Open the live URL in **two browser tabs/devices**.<br>2. Watch both 3D Astronaut-Orb avatars move in real time, send a P2P note, and inspect DevTools Network tab (zero HTTP/WS chat traffic to server). |
| **4** | **Data Detective** *(BGH Experts)* | **300 €** *(1 winner)* · **12 teams** | Top Telemetry Bar **`📊 Impact Global : 94.2 pts — [🔍 Vérifier ce chiffre]`** | Deterministic calculation engine (`metrics.ts`) + interactive source table + anomaly toggle (duplicate `2038` fusion record / missing `2020` sensor) + persisted audit log in IndexedDB | 1. Click `🔍 Vérifier ce chiffre`.<br>2. View formula & raw exhibit weights → toggle **"Rejouer l'anomalie (Doublon 2038)"** to see `94.2` → `88.7`.<br>3. Click **Accepter la correction** + enter reason → reload page to verify persistence. |
| **5** | **Bug dans la matrice** *(CESI St-Nazaire)* | **200 €** *(1 winner)* · 22 teams | Subtle anomalies in Chambers `2018`, `2035`, `2042` + Plaque **`🕵️ Signaler une anomalie`** + Journal HUD | 3 discrete diegetic glitches (chronological paradox, mirror-inverted 3D mesh, AI vs. plaque mismatch) + Investigation Journal progress tracker + `README.md` anomaly key | 1. Warp to `2035` → spot the `2041` date contradiction on the plaque (or consult the Judge Spoiler toggle in README).<br>2. Click `🕵️ Signaler une anomalie`, select the contradiction, and unlock the Matrix Investigator clue. |

---
## 5. Full System & 3D Technical Architecture

### 5.1 System & 0 € Stack Architecture

```mermaid
flowchart TB
    subgraph ClientA["Visitor Browser A (Zero-Install Web Client)"]
        UI["Next.js 15 App Router UI (Tailwind + GSAP)"]
        R3F["React Three Fiber + Drei + Gargantua GLSL"]
        P2PA["Trystero WebRTC Engine (DataChannels)"]
        IDB["IndexedDB via idb-keyval (Tokens, Glitches, Audits)"]
        CAT["Static Catalog Bundle (exhibits.json)"]
    end

    subgraph ClientB["Visitor Browser B (Co-Visiting Peer)"]
        P2PB["Trystero WebRTC Peer (3D Avatar + Bluff State)"]
    end

    subgraph FreeRelays["0 EUR Public P2P Handshake Infra"]
        NOSTR["Public Nostr Signaling Relays (SDP Handshake Only)"]
        STUN["Google Public STUN (stun.l.google.com:19302)"]
    end

    subgraph VercelEdge["Vercel Hobby Tier (0 EUR Serverless)"]
        CUR["POST /api/curator (AI Bluff & Hints + Local Fallback)"]
        MCP["POST /api/mcp (Stateless Streamable HTTP MCP + Zod)"]
    end

    subgraph ExternalAI["0 EUR AI & External MCP Clients"]
        GROQ["Groq Free Tier API (llama-3.3-70b-versatile)"]
        CLAUDE["Claude Desktop / Cursor / MCP Inspector"]
    end

    UI --> R3F
    UI <--> IDB
    R3F <-- "Reads Era & Pedestals" --> CAT
    UI --> P2PA
    P2PA -. "1. Encrypted SDP Offer/Answer" .-> NOSTR
    NOSTR -. "1. Encrypted SDP Offer/Answer" .-> P2PB
    P2PA -. "2. NAT Traversal" .-> STUN
    P2PA <== "3. Direct Browser-to-Browser WebRTC (Avatars, Notes, Bluff)" ==> P2PB
    UI -- "Card Draw / Bluff Prompt" --> CUR
    CUR -- "HTTPS Inference (<150ms)" --> GROQ
    CLAUDE -- "JSON-RPC 2.0 Streamable HTTP" --> MCP
    MCP <-- "Queries & Validated Proposals" --> CAT
```

### 5.2 3D Scene Graph & Interaction State Machine

```mermaid
stateDiagram-v2
    state "Orbital Hub (Gargantua + 41-Year Ring)" as Hub
    state "Wormhole Warp Transition (900ms FOV + GLSL)" as Warp
    state "Main Wing Chamber (2006-2046 Tesseract)" as MainChamber
    state "Wing II: Namib Explorer Cockpit (2018)" as ExplorerWing
    state "Wing III: Surfrider Ocean Observatory (2020)" as OceanWing
    state "Pedestal Focus & Artifact Inspector" as Inspect
    state "Casino des Epoques (3D Roulette + AI Bluff)" as Casino
    state "VIP 2046 Omega Horizon (Secret Unlocked)" as VIP2046
    state "Data Detective Modal (Formula & Anomaly Replay)" as Detective
    state "Matrix Glitch Journal (Anomaly Investigation)" as GlitchLog

    [*] --> Hub
    Hub --> Warp : Select Year (2006-2045) or Wing
    Warp --> MainChamber : Target = Main Year
    Warp --> ExplorerWing : Target = Wing II (2018)
    Warp --> OceanWing : Target = Wing III (2020)
    Warp --> VIP2046 : Target = 2046 (Tokens >= 100)

    MainChamber --> Inspect : Click 3D Pedestal
    ExplorerWing --> Inspect : Click QrX16 / Cockpit Panel
    OceanWing --> Inspect : Click Buoy / Waterman Logger

    Inspect --> GlitchLog : Click "Signaler une anomalie"
    GlitchLog --> Inspect : Save Clue (+15 Tokens)

    Hub --> Casino : Click Golden Portal or HUD
    MainChamber --> Casino : Click Casino HUD
    Casino --> VIP2046 : Reach 100 Chrono-Tokens

    Hub --> Detective : Click "Verifier ce chiffre"
    MainChamber --> Detective : Click "Verifier ce chiffre"
    Detective --> Hub : Accept Fix or Flag Anomaly

    MainChamber --> Hub : Press Esc / Return Orbit
    ExplorerWing --> Hub : Press Esc / Return Orbit
    OceanWing --> Hub : Press Esc / Return Orbit
    VIP2046 --> Hub : Press Esc / Return Orbit
```

### 5.3 P2P Co-Visiting & Multiplayer Casino Bluff Sequence

```mermaid
sequenceDiagram
    autonumber
    participant PeerA as Visitor A Browser
    participant Signal as Public Nostr Relay (Handshake Only)
    participant PeerB as Visitor B Browser
    participant Curator as /api/curator (Groq LLM)
    participant LocalDB as IndexedDB (idb-keyval)

    PeerA->>Signal: Join room "chronomusee-2026-chamber-2035"
    PeerB->>Signal: Join room "chronomusee-2026-chamber-2035"
    Signal-->>PeerA: Exchange WebRTC SDP / ICE Candidates
    Signal-->>PeerB: Exchange WebRTC SDP / ICE Candidates
    Note over PeerA,PeerB: Direct P2P DataChannel Established (Server Disconnected)

    loop 12 Hz Spatial Telemetry
        PeerA->>PeerB: sendPose({ x, y, z, lookAtId, tokens, badge })
        PeerB->>PeerA: sendPose({ x, y, z, lookAtId, tokens, badge })
    end

    PeerA->>Curator: POST /api/curator { era: "2037-2046", seed: 8492 }
    Curator-->>PeerA: { cardTitle, pitch, isBluffHash, hint }
    PeerA->>PeerB: sendBluffRound({ cardTitle, pitch, roundId })
    PeerB->>PeerA: sendVote({ roundId, guess: "BLUFF" })
    PeerA->>LocalDB: Persist updated Chrono-Tokens & Unlocked Rooms
    PeerB->>LocalDB: Persist updated Chrono-Tokens & Unlocked Rooms
```

---

### 5.4 Exact TypeScript Data Schemas (`src/types/museum.ts`)

```typescript
export type WingType = 'main' | 'explorer' | 'ocean';

export type VisualEra =
  | 'digital-dawn'        // 2006–2015
  | 'acceleration'        // 2016–2026
  | 'speculative-horizon' // 2027–2046
  | 'vip-omega';          // 2046 Secret Casino Unlock

export type ArtifactGeometryPreset =
  | 'tokamak-torus'
  | 'dna-helix'
  | 'rover-qrx16'
  | 'littoral-buoy'
  | 'orbital-mirror'
  | 'neural-lattice'
  | 'carbon-monolith';

export interface YearChamber {
  year: number;                       // 2006..2046
  wing: WingType;
  era: VisualEra;
  title: string;
  subtitle: string;
  isLockedVip?: boolean;              // true for 2046 Omega until >= 100 Chrono-Tokens
  ambientHex: string;                 // Shader & point-light primary tint
  accentHex: string;                  // Tesseract strut emissive color
  exhibitIds: string[];               // References ExhibitArtifact.id
  curatorIntro: string;               // Spoken/caption welcome text
}

export interface ExhibitArtifact {
  id: string;                         // e.g., "ex-2038-stellarator"
  year: number;
  wing: WingType;
  title: string;
  inventors: string;                  // Collective, lab, or citizen movement
  originLocation: string;             // e.g., "Cadarache / Réseau Open-Fusion"
  summary: string;
  technicalFootnote: string;          // Used by Bug dans la matrice & deep inspection
  curatorAudioScript: string;         // Used for Web Speech synthesis & cross-modal clues
  geometryPreset: ArtifactGeometryPreset;
  mirrorInvertedMesh?: boolean;       // Visual glitch trigger when true
  impactMetrics: {
    co2AvoidedMtPerYear: number;      // Megatons CO2e/yr
    livesImprovedMillions: number;
    opennessIndex: number;            // 0.0 to 1.0 (open-source / citizen accessibility)
    confidenceWeight: number;         // 0.0 to 1.0 (0 = missing/unverified telemetry)
  };
  glitchId?: string;                  // Optional link to MatrixGlitch.id
}

export interface MatrixGlitch {
  id: string;                         // e.g., "GLITCH-01"
  exhibitId: string;
  year: number;
  wing: WingType;
  category: 'temporal-paradox' | 'geometric-inversion' | 'curator-contradiction';
  subtleSymptom: string;              // What observant visitors notice in 3D / UI
  truthExplanation: string;           // Revealed in Investigation Journal once solved
  acceptedKeywords: string[];         // Optional free-text or multiple-choice validation
  rewardTokens: number;               // e.g., 20 Chrono-Tokens
}

export interface DataAuditRecord {
  id: string;                         // UUID
  anomalyCode: 'ANOM-DUP-2038' | 'ANOM-NULL-2020';
  metricName: 'GLOBAL_IMPACT_SCORE';
  rawDisplayedValue: number;          // e.g., 94.2
  correctedEstimatedValue: number;    // e.g., 88.7
  decision: 'ACCEPTED_CORRECTION' | 'FLAGGED_FOR_REVIEW';
  userReason: string;                 // Mandatory explanation entered by visitor
  createdAtIso: string;               // Persisted in IndexedDB & viewable in Audit History
}

export interface CasinoCard {
  id: string;
  year: number;
  wing: WingType;
  title: string;
  curatorPitch: string;               // Dramatic pitch from Groq AI or deterministic deck
  isRealBreakthrough: boolean;        // false = AI Curator Bluff / Hallucination
  debriefExplanation: string;         // Shown after visitor locks in REAL vs. BLUFF
  tokenPayout: number;                // Default: 25
  rarity: 'common' | 'rare' | 'singularity';
}

export interface PeerPresence {
  peerId: string;
  callsign: string;                   // e.g., "Nuitudiant-42"
  colorHex: string;
  activeWing: WingType;
  activeYear: number;
  position: [number, number, number]; // Interpolated in R3F useFrame
  inspectingExhibitId: string | null;
  chronoTokens: number;
  hasOmegaBadge: boolean;
}
```

---

### 5.5 Data Detective Calculation Engine (`src/lib/metrics.ts`)

To make **Data Detective** (*BGH Experts & Conseils*) crystal clear and mathematically verifiable by judges, the HUD's **Impact Global** score $S \in [0, 100]$ is computed transparently over the active dataset $E$:

$$S(E) = \text{round}_1\!\left( \frac{1}{|E_{\text{valid}}|} \sum_{e \in E_{\text{valid}}} w_e \cdot \Big( 0.45 \cdot \min(100, 4.2 \cdot C_e) + 0.35 \cdot \min(100, 1.8 \cdot L_e) + 0.20 \cdot (100 \cdot O_e) \Big) \right)$$

Where $C_e$ is `co2AvoidedMtPerYear`, $L_e$ is `livesImprovedMillions`, $O_e$ is `opennessIndex`, and $w_e$ is `confidenceWeight`.

- **Default Corrupted Dataset (`rawDisplayedValue = 94.2`):** Contains a **duplicated record** for `"ex-2038-stellarator"` injected during the 2046 memory transfer (`ANOM-DUP-2038`), double-counting its massive fusion CO₂ score.
- **Replayed Deduplicated Dataset (`correctedEstimatedValue = 88.7`):** Toggling *"Simuler la suppression du doublon `ex-2038-stellarator`"* highlights the duplicate row in red, recalculates $S(E)$ live in the UI (`94.2` → `88.7`), and lets the user click **Accepter la correction** or **Laisser l'anomalie à vérifier** with a mandatory `userReason` saved in IndexedDB.

---

### 5.6 MCP Server Contract (`/api/mcp/route.ts` — *IA qu'à demander 🙋*)

Using `@modelcontextprotocol/sdk` (`WebStandardStreamableHTTPServerTransport`) inside Next.js App Router, `/api/mcp` works out-of-the-box over HTTPS on Vercel with **zero persistent daemon required**.

#### Security & Prompt-Injection Safeguards
1. **Strict `zod` Schema Bounds:** Max lengths, integer year clamping (`2006..2046`), and enum-restricted `WingType`.
2. **Prompt-Injection Stripper (`guardPromptInjection`):** Rejects payloads containing instruction-override patterns (`ignore previous instructions`, `<system>`, `</tool_call>`, markdown link exfiltration `![...](http...)`) with a structured MCP error before they ever enter museum state.
3. **Two-Step Write Confirmation (`propose_exhibit`):** Calling `propose_exhibit` with `confirm: false` (default) performs validation, sanitizes inputs, and returns a preview + deterministic `confirmationCode` without mutating state. The AI must confirm with the user and re-invoke with `confirm: true` and the matching `confirmationCode`.

```typescript
// src/lib/mcp-schemas.ts
import { z } from 'zod';

const INJECTION_PATTERN =
  /(ignore\s+(all\s+)?(previous|prior)\s+instructions|<\/?(system|assistant|tool_call)>|!\[.*?\]\(https?:\/\/)/i;

export const SafeText = (maxLen: number) =>
  z
    .string()
    .trim()
    .min(2)
    .max(maxLen)
    .refine((val) => !INJECTION_PATTERN.test(val), {
      message: 'Rejected: potential prompt-injection or unsafe markup detected.',
    });

export const SearchExhibitsInput = z.object({
  query: SafeText(120).optional(),
  wing: z.enum(['main', 'explorer', 'ocean']).optional(),
  yearFrom: z.number().int().min(2006).max(2046).optional(),
  yearTo: z.number().int().min(2006).max(2046).optional(),
});

export const GenerateGuidedTourInput = z.object({
  visitorInterest: SafeText(150),
  maxStops: z.number().int().min(2).max(8).default(4),
  includeThrowbackWings: z.boolean().default(true),
});

export const ProposeExhibitInput = z.object({
  year: z.number().int().min(2006).max(2046),
  wing: z.enum(['main', 'explorer', 'ocean']),
  title: SafeText(80),
  inventors: SafeText(80),
  summary: SafeText(400),
  estimatedCo2Mt: z.number().min(0).max(500),
  confirm: z.boolean().default(false),
  confirmationCode: z.string().max(32).optional(),
});
```

#### Plug-and-Play Client Configuration (Included in `README.md` & HUD Modal)

```json
{
  "mcpServers": {
    "chronomusee-2046": {
      "type": "http",
      "url": "https://chronomusee-2046.vercel.app/api/mcp"
    }
  }
}
```

---

## 6. Curated Sample Content (2006–2046 + Wings II & III)

### 6.1 Milestone Exhibits Catalog (`src/data/exhibits.json` Seed)

| Year | Wing | ID & Title | Inventors / Collective | Core Breakthrough Story | Geometry Preset |
|---|---|---|---|---|---|
| **2006** | `main` | `ex-2006-ips`<br>**Reprogrammation Cellulaire iPS** | Équipe Shinya Yamanaka (Kyoto) | Adult somatic cells reprogrammed into pluripotent stem cells without embryo destruction, laying the foundation for 2030s regenerative organ printing. | `dna-helix` |
| **2010** | `main` | `ex-2010-solar-impulse`<br>**Premier Vol Nocturne Solaire** | Projet Solar Impulse (Piccard / Borschberg) | 26-hour continuous solar-powered flight proving zero-fuel endurance aviation and ultra-light battery energy management. | `orbital-mirror` |
| **2018** | `explorer` *(Wing II)* | `ex-2018-namib-cockpit`<br>**Cockpit Survie & Mule Robotique QrX16** | Stéphane Lévin & I.D.E.E. (*Seul dans le Namib*) | Autonomous tropicalized 4x4 mule `QrX16`, snake-radar micro-rover `CH2019`, and heatstroke predictive cockpit tested at `+70°C` ground temperature. | `rover-qrx16` |
| **2020** | `ocean` *(Wing III)* | `ex-2020-surfrider-sentinel`<br>**Réseau Sentinelles de l'Océan** | Surfrider Foundation Europe & Watermen Citoyens | Crowdsourced surfer telemetry replacing paper sheets to track winter bacteriological/chemical runoff and marine debris across European coasts. | `littoral-buoy` |
| **2026** | `main` | `ex-2026-frugal-edge-ai`<br>**IA Frugale Locale & Protocole Ouvert** | Collectif Nuitudiants 2026 | Sub-2GB quantized open-weight models + universal MCP interoperability bringing offline diagnostic and educational AI to disconnected regions. | `neural-lattice` |
| **2035** | `main` | `ex-2035-biociment-corail`<br>**Biociment Marin Auto-Cicatrisant** | Consortium Franco-Mauritanien d'Éco-Ingénierie | Photosynthetic cyanobacterial concrete absorbing `1.4 t` of CO₂ per ton poured while regenerating coastal breakwaters. *(Hosts `GLITCH-01`)* | `carbon-monolith` |
| **2042** | `explorer` *(Wing II → Moon)* | `ex-2042-shackleton-oasis`<br>**Base Lunaire Autonome Shackleton** | Agence Spatiale Coopérative & I.D.E.E. | Closed-loop lunar lava-tube habitat directly running the 2018 Namib autonomous EVA checklist and vigilance-monitoring algorithms. *(Hosts `GLITCH-03`)* | `orbital-mirror` |
| **2046** *(VIP)* | `main` *(Secret)* | `ex-2046-planetary-synapse`<br>**Le Pacte Symbiotique Planétaire** | Assemblée Citoyenne & Scientifique Mondiale | Global P2P climate-energy mesh balancing fusion micro-reactors, ocean rewilding buoys, and open knowledge commons—humanity's crowning achievement. | `tokamak-torus` |

*(Plus `ex-2038-stellarator`: **Micro-Stellarator Modulaire Open-Hardware** in Chamber `2038`, used as the target of `ANOM-DUP-2038` in Data Detective).*

---

### 6.2 Three Planted *Bug dans la matrice* Glitches (`src/data/glitches.json`)

1. **`GLITCH-01` — Chronological Paradox (`2035 · Main Wing`, `ex-2035-biociment-corail`):**
   - **Subtle Symptom:** The exhibit header reads **`Année : 2035`**, yet its `technicalFootnote` states: *"Brevet citoyen homologué suite au Grand Prix du Concours Lépine Orbital de **novembre 2041**, deux ans avant sa première coulée à Marseille en 2035."*
   - **Investigation Payoff:** Clicking `🕵️ Signaler une anomalie` → selecting *"Incohérence temporelle (2041 cité en 2035)"* logs Clue #1/3 and awards `+20` Chrono-Tokens.
2. **`GLITCH-02` — Mirror-Inverted 3D Rover Blueprint (`2018 · Wing II Explorer`, `ex-2018-namib-cockpit`):**
   - **Subtle Symptom:** Rotating around the 3D `QrX16` rover reveals its holographic chassis callout text (`"61XrQ — SOLAIRE BABORD"`) is rendered backwards (`scale={[-1, 1, 1]}`) while the Namib compass rose points **South** at $0^\circ$ North.
   - **Investigation Payoff:** Encourages real 3D camera exploration rather than passive reading; awards Clue #2/3 (`+20` Chrono-Tokens).
3. **`GLITCH-03` — Cross-Modal AI Curator Contradiction (`2042 · Shackleton Oasis`, `ex-2042-shackleton-oasis`):**
   - **Subtle Symptom:** The visual plaque states the habitat sits at the **Lunar South Pole (`Cratère Shackleton, -89.9°`)**, whereas clicking **`🔊 Écouter Chronos-IA`** triggers the Curator script claiming: *"Installée au fond de la fosse des Mariannes à 10 900 mètres sous le Pacifique..."* (a cross-bleed from Wing III's ocean memory!).
   - **Investigation Payoff:** Solving all 3 glitches unlocks the **"Architecte de la Réalité"** achievement and reveals the secret synthesis note explaining why your 2046 jump scrambled space and ocean coordinates.

---

### 6.3 Two Reproducible *Data Detective* Anomalies

1. **`ANOM-DUP-2038` — Duplicated Fusion Breakthrough Record (Primary Demo Anomaly):**
   - **Cause:** Memory sector `2038` imported `ex-2038-stellarator` (`co2AvoidedMtPerYear: 48.0`) twice under IDs `ex-2038-stellarator` and `ex-2038-stellarator-ghost`.
   - **Observable Effect:** Inflates **Impact Global** from **`88.7 pts`** to **`94.2 pts`** (`+5.5 pts` artificial bias).
   - **User Control:** One-click replay diff table showing both rows side-by-side + **Accepter la correction (`88.7 pts`)** or **Laisser à vérifier (`94.2 pts`)** with persisted justification.
2. **`ANOM-NULL-2020` — Missing Winter Telemetry Weight (`ex-2020-surfrider-sentinel`):**
   - **Cause:** Mirrors the real-world Surfrider issue where European bathing water directives historically ignored winter months (`confidenceWeight` set to `0.25` instead of `1.0` year-round).
   - **Observable Effect:** Suppresses ocean health contribution by `4.1 pts`. Replaying full year-round monitoring (`confidenceWeight = 1.0`) demonstrates both data-quality sensitivity and Surfrider's core advocacy message!

---

## 7. 14-Hour Hackathon Build Plan & Risk Mitigation

### 7.1 Hour-by-Hour Parallel Execution Schedule (`18:00` → `08:00` Sunrise)

Assumes up to **4 parallel workstreams** (scales cleanly to 2–3 devs by merging Tracks B & D):

| Time Window | Elapsed | Track A: 3D Engine & Shaders | Track B: Wings UI & Content | Track C: Casino, AI & MCP | Track D: P2P, Data Detective & QA |
|---|---|---|---|---|---|
| **18:00 – 20:00** | `H+0..2` | Scaffold Next.js 15 TS + Tailwind + R3F; build `GargantuaMesh` GLSL shader + `InstancedMesh` 41-year ring | Author `src/types/museum.ts` + complete `exhibits.json` (all 3 Wings + 3 Glitches) | Build `/api/curator` (Groq + deterministic local fallback deck) + Chrono-Token IndexedDB store | Set up `trystero/nostr` room sync (`p2p.ts`) + `idb-keyval` persistence wrappers |
| **20:00 – 22:30** | `H+2..4.5` | Build `useWormholeTransition` (GSAP FOV + shader warp) + parametric `<TesseractChamber />` (3 visual eras) | Build **Wing II** (Namib Cockpit sliders + EVA checklist) & **Wing III** (Surfrider spot + 1-tap session logger) | Build 3D/HUD **Casino des Époques** (Roulette wheel spin + 3D flipping Mystery Cards + Bluff UI) | Build `<PeerAvatar />` 3D orbs + live P2P room note bar + multiplayer Bluff vote broadcast |
| **22:30 – 01:00** | `H+4.5..7` | Procedural `<ArtifactSculpture />` presets + `mirrorInvertedMesh` visual glitch (`GLITCH-02`) | Build Exhibit Inspection drawer + Web Speech synthesis + **Mode Sobriété / 2D Accessible Toggle** | Build `/api/mcp/route.ts` (`@modelcontextprotocol/sdk` + `zod` + prompt-injection guard + 3 tools) | Build **Data Detective Modal** (`metrics.ts`, source table, anomaly toggle, persisted audit log) |
| **01:00 – 03:30** | `H+7..9.5` | Build `/404` (`not-found.tsx`) 3D Event-Horizon Casino Easter Egg + auto-FPS downgrade | Build **Bug dans la matrice** Investigation Journal (`GlitchJournal.tsx`) + **🎯 Mode Jury** quick-jump bar | Test `/api/mcp` against official `npx @modelcontextprotocol/inspector` + add HUD MCP config modal | Synthesize procedural Web Audio API soundscape (`soundscape.ts`: drone, roulette ticks, token chime) |
| **03:30 – 05:30** | `H+9.5..11.5` | First production deploy to **Vercel (`0 €`)**; test mobile viewport & integrated-GPU laptops | Proofread all French plaques, Wing II/III stories, and verify all 3 planted glitches end-to-end | Stress-test Groq rate-limit fallback (disconnect API key to confirm seamless offline Bluff deck) | Cross-device WebRTC test (2 laptops + 1 phone on 4G/5G hotspot) |
| **05:30 – 07:15** | `H+11.5..13.25` | Visual polish, Bloom tuning, keyboard shortcut pass (`←/→`, `Esc`, `1-4`) | Write crisp **`README.md`** (MCP setup, P2P infra cost proof, Matrix Glitch spoiler guide for jury) | Record 60s backup GIF/video clips for README in case a judge views async | End-to-end verification of every row in the **Section 4 Jury Verification Matrix** |
| **07:15 – 08:00** | `H+13.25..14` | **CODE FREEZE.** Final Vercel production alias check + Nuit de l'Info portal submission | Verify all public URLs (`/` + `/api/mcp` + `/404` + GitHub repo visibility) | Smoke-test live MCP curl/Inspector against production URL | Celebrate sunrise at `08:01` |

---

### 7.2 Risk Mitigation & Zero-Downtime Fallback Matrix

> [!WARNING]
> Never let an external network dependency (LLM rate limit, campus firewall blocking UDP, or weak jury GPU) break the core demo. Every risky subsystem in **ChronoMusée 2046** has an automatic local fallback built in from Hour 1.

| Risk / Failure Scenario | Likelihood | Built-In Automatic Fallback |
|---|---|---|
| **Jury laptop has weak GPU or WebGL disabled** | Medium | Auto-FPS monitor drops Bloom/DPR below `28 FPS`; `try/catch` WebGL detector auto-switches to **2D Accessible Archive Mode** where 100% of 5 défis remain playable. |
| **Groq Free API hits `429 Too Many Requests` during judging rush** | Medium-High | `/api/curator` catches timeouts (`>2,200 ms`) or `429` errors and seamlessly serves a pre-authored **24-card deterministic Bluff/Real deck** with zero UI error toast. |
| **Campus/Corporate Wi-Fi blocks UDP WebRTC between two networks** | Medium | `Trystero` rotates across 3 public Nostr relays + Google STUN; for same-machine two-tab jury testing, `BroadcastChannel('chronomusee-local-p2p')` bridges tabs in `<1 ms` even completely offline! |
| **41 years of content takes too long to write manually** | High (if unmanaged) | **8 Milestone Years** have rich bespoke stories (Section 6.1); the remaining 33 years auto-populate from a compact **1-sentence timeline seed array** (`year`, `headline`, `era`, `geometryPreset`) in 15 minutes. |
| **AI client sends malformed or adversarial MCP payload** | Low-Medium | `zod` strict validation + `INJECTION_PATTERN` regex + two-step `confirm` boolean gate reject bad inputs cleanly with descriptive JSON-RPC errors (earning bonus MCP security points). |

---

### 7.3 Final Pre-Sunrise Submission Checklist (`07:30` Lock)

- [ ] **Live Vercel URL** loads in `< 2.0s` on fresh incognito window; `⚡ Mode Sobriété / 2D` and `🎯 Mode Jury` pills visible on top/bottom HUD.
- [ ] **All 3 Subjects Visible:** Orbital Hub (`2006–2046` Main Wing) + **Wing II (2018 Explorer Cockpit)** + **Wing III (2020 Surfrider Ocean Observatory)** reachable in 1 click.
- [ ] **CGI Casino (`800 €`):** 3D Roulette spins, Mystery Cards flip, AI Curator Bluff works with & without Groq key, `/404` Casino void easter egg live, Web Audio sound effects toggleable.
- [ ] **MCP Server (`600 €`):** `https://<your-app>.vercel.app/api/mcp` responds to `tools/list` and executes `search_exhibits`, `generate_guided_tour`, and `propose_exhibit` (with confirmation gate).
- [ ] **AXOPEN P2P (`350 €`):** Opening 2 tabs shows live 3D Astronaut-Orb peers & P2P messages with zero backend relay requests in DevTools; `README.md` documents infra savings (`0 €`).
- [ ] **BGH Data Detective (`300 €`):** `🔍 Vérifier ce chiffre` displays formula, toggles `ANOM-DUP-2038` (`94.2` ↔ `88.7`), and persists Accept/Flag + user reason across page reloads.
- [ ] **CESI Matrix Glitches (`200 €`):** All 3 anomalies (`2035` date paradox, `2018` inverted rover mesh, `2042` Curator ocean/moon contradiction) solvable in `GlitchJournal` + documented in `README.md`.
