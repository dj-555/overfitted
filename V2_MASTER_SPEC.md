# V2_MASTER_SPEC.md — ChronoMusée 2046 v2 (Cosmic Galaxy & Walkable Museum Edition)

> **Baseline:** Built directly on **ChronoMusée 2046 v1** (`Next.js 15` + `React 19` + `React Three Fiber v9` + `Drei v10` + `Postprocessing v3` + `Trystero WebRTC` + `Groq Llama 3.3` + `/api/mcp` + `MongoDB Atlas`).  
> **v2 Mission:** Transform the orbital hub into a **hyper-professional, dynamic, Awwwards/`StarsAndPlanets`-inspired 3D Cosmic Galaxy** centered on **Gargantua**, with **41 realistic orbiting Earths (`2006–2046`)**, a **walkable 3D game-like museum inside every Earth**, a **real physical 3D Casino Roulette & 3D Foil Cards** that launch you directly through the Black Hole, and a **live Multi-API Knowledge & Image Engine** (Wikipedia, Wikimedia, NASA, Open-Meteo, Groq).

---

## 1. Visual & UX/UI Upgrade Blueprint (Professional, Dynamic & Tactile)

### 1.1 Aesthetic & Motion Philosophy
- **Spatial Realism + Editorial Precision:** Inspired by `https://raydekk.github.io/StarsAndPlanets`, MCU Multiverse cosmic maps, and Awwwards WebGL experiences. Every UI panel floats with razor-thin `1px` luminous borders (`border-white/12`), deep obsidian glass (`bg-[#050811]/75 backdrop-blur-xl`), subtle inner specular highlights, and dynamic micro-motion (`GSAP` + CSS spring curves).
- **Zero Static Dead Screens:**
  - Camera never snaps abruptly: **GSAP-interpolated orbital fly-tos** glide smoothly from Gargantua to any clicked Earth (`duration: 1.1s`, `ease: "power3.inOut"`).
  - **Dynamic Telemetry:** HUD counters, gravitational time-dilation readouts ($\gamma = 1/\sqrt{1 - r_s/r}$), orbital velocity, and live API feeds animate smoothly as you scrub or select planets.
  - **Dynamic Cursor & Proximity Feedback:** Hovering any Earth illuminates its orbital path and projects a subtle targeting reticle; walking near a 3D exhibit in a gallery triggers a radial proximity ring and `[E] Inspecter / Collecter` prompt.

### 1.2 Cosmic Galaxy HUD Layout (Hub View)
- **Top Bar (Ultra-Slim Floating Telemetry):**
  - Left: `CHRONOMUSÉE 2046` + live **Passeport Temporel** progress (`X / 41 Terres visitées · Y Artefacts collectés`).
  - Center: **Data Detective** live counter (`Impact Global` + **"Vérifier ce chiffre"**).
  - Right: **P2P WebRTC** live visitors pill, **Anomalies** (`0/3`), **IA Guide**, **Audio**, **Mode Éco GPU**, **Mode 2D**.
- **Left/Right Floating Planetary Telemetry Card (Appears on Earth Selection — *StarsAndPlanets* Style):**
  - Displays the selected Earth's live 3D miniature preview badge, **Year (`2006–2046`)**, **Era Classification**, **Gravitational Time Dilation Factor**, **Key Breakthrough Preview**, and **Live API Source Badge** (`NASA` / `Wikipedia` / `Open-Meteo` / `IA 2046`).
  - Primary CTA: **"Plonger via Gargantua →"** (flies camera *into* the black hole, not directly to the planet!).
- **Galactic Mini-Map & Bottom Scrubber:**
  - Interactive `2006–2046` orbital timeline + quick-focus buttons for **Aile II (Namib 2018)**, **Aile III (Surfrider 2020)**, and **🎰 Casino 3D**.

### 1.3 Inside Each Earth — Walkable 3D Game-Like Museum UX
- **Movement Modes:**
  - **Desktop:** `W A S D` / `Arrow Keys` to walk smoothly across the gallery floor (`speed: 5.5 m/s`, `Shift` to sprint), **Click-and-Drag** or optional **PointerLock** (`[M]` toggle) to look around freely, `Space` for low-gravity micro-hop.
  - **Mobile / Touch:** Dual floating virtual thumbsticks (left: move, right: look) + tap-to-inspect on any exhibit.
  - **Collision & Bounds:** Soft circular/octagonal gallery boundary clamping (`r <= 14.5`) + pedestal cylinder collision push-back so the player never clips through walls or exhibits.
- **Architectural Gallery Environment:**
  - Reflective obsidian-marble floor (`MeshReflectorMaterial` in High-GPU mode, crisp grid in Low-GPU mode), vaulted glass-and-steel ribs, volumetric spotlight cones over each pedestal, and **large curved holographic wall screens** displaying **real fetched NASA / Wikimedia photographs**!
- **Info Catching & Passeport Temporel:**
  - Walking within `2.8m` of a pedestal or floating info-orb activates a glowing tether + `[E] Capturer l'archive` prompt. Collecting an artifact awards `+5 🪙` Chrono-Tokens and stamps your **Passeport Temporel**.

### 1.4 Real 3D Casino Roulette & Real 3D Cards (*Le Casino des Époques*)
- **No Flat 2D Modal Spinner:** Clicking **Casino 3D** transitions the camera to an **Orbital VIP Lounge** suspended above Gargantua's accretion disk:
  - **3D Roulette Wheel (`CasinoRoulette3D.tsx`):** Multi-part 3D mahogany/gold/obsidian wheel with **43 physical pockets** (`2006–2046` + `Wing II Namib` + `Wing III Surfrider`), counter-rotating brass turret, and a **physics-driven ivory ball** (angular velocity + radial inward drop + pocket bounce damping).
  - **Direct Black Hole Launch:** The moment the ball settles into a random year pocket (e.g., `2035` or `2018 Namib`), a 1.5s victory flare fires and **launches the player straight into Gargantua's Event Horizon**, warping them directly into that random Earth's walkable museum!
  - **3D Mystery Cards (`CasinoCards3D.tsx`):** Physical bevelled 3D cards fanned on a felt/hologram table, textured with **real API images** and metallic foil edge shaders. Clicking a card smoothly flips it `180°` in 3D space while the **AI Curator Hologram** delivers its pitch (*"Vraie archive ou hallucination IA ?"*).

---

## 2. 3D Shader & Scene Architecture

### 2.1 Realistic Orbiting Earths (`src/shaders/earth.glsl.ts` + `GalaxyEarthNodes.tsx`)
Instead of 41 heavy `.glb` meshes, render **41 procedural high-realism Earths** using a shared `SphereGeometry(1, 48, 48)` with **custom GLSL Earth Surface + Atmosphere Fresnel Shaders** parameterized by `uEraIndex` (`0 = 2006–2015`, `1 = 2016–2026`, `2 = 2027–2046`) and `uSeed`:
- **Surface Shader:** Procedural FBM continents & bathymetric oceans, specular ocean glint, dynamic **day/night terminator**, and **glowing city-light networks** on the night side (density scales from `2006` → `2026`, shifting to **bioluminescent solarpunk grids** in `2027–2046`).
- **Atmosphere Rim:** Additive Fresnel halo (`pow(1.0 - dot(N, V), 3.5)`) tinted cyan-blue (`Era 1`), electric teal-amber (`Era 2`), or quantum emerald-violet (`Era 3`).
- **Specialized Worlds:**
  - **Wing II (`2018 Namib`):** Rust-ochre dunes shader + thin amber dust haze + orbiting telemetry satellite.
  - **Wing III (`2020 Surfrider`):** Deep abyssal ocean shader + animated bioluminescent swell bands.
- **LOD & Instancing Budget:**
  - Distant/unfocused planets use `24×24` sphere segments; focused/hovered planet swaps to `48×48` + cloud layer + orbital ring indicator.

```glsl
// Outline: src/shaders/earth.glsl.ts (Fragment Key Logic)
uniform float uTime;
uniform float uEra;      // 0.0 (2006-15), 1.0 (2016-26), 2.0 (2027-46)
uniform float uSeed;
uniform vec3 uSunDir;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewDir;

// 1. Procedural continents via 3D simplex/fbm(vPosition * 2.2 + uSeed)
// 2. Ocean vs Land mask + specular sunlight reflection on water
// 3. Night-side city lights (procedural high-freq grid masked to land & night terminator)
// 4. Era evolution: Era 2 adds emerald solar-grid accents & orbital ring glow
// 5. Atmospheric Fresnel rim glow
```

### 2.2 Spiral Galaxy & Gargantua Black Hole (`GargantuaGalaxyHub.tsx`)
- **Spiral Galaxy Dust:** `THREE.Points` (`8,000` particles) arranged along 4 logarithmic spiral arms with per-particle color gradient (warm core `#ffbe76` → cool outer arms `#38bdf8` / `#a855f7`).
- **Gargantua Core:** Enhanced `gargantua.glsl.ts` with stronger gravitational Einstein ring distortion and reactive `uPullIntensity` uniform that brightens and widens as the camera plunges into the Event Horizon.

### 2.3 Walkable Gallery Scene Graph (`WalkableGallery.tsx`)
```mermaid
flowchart TD
    SCENE["MuseumCanvas (R3F v9)"] --> HUB["GargantuaGalaxyHub (41 Earths + Wing II + Wing III)"]
    SCENE --> WARP["BlackHolePlungeWarp (Camera enters Gargantua -> Wormhole)"]
    SCENE --> GALLERY["WalkableGallery (Active Earth-Year or Wing)"]
    SCENE --> CASINO3D["CasinoLounge3D (3D Roulette + 3D Foil Cards)"]
    GALLERY --> PLAYER["PlayerController (WASD + MouseLook + Collision + Touch)"]
    GALLERY --> ARCH["ModularArchitecture (Reflective Floor, Ribs, Spotlights)"]
    GALLERY --> SCREENS["HolographicWallScreens (Real NASA/Wiki Textures)"]
    GALLERY --> PEDESTALS["InteractivePedestals (Proximity Catch + Glitch FX)"]
    GALLERY --> P2P["P2PAvatars (Walkable WebRTC Visitors)"]
```

---

## 3. Multi-API Knowledge Pipeline (`/api/knowledge`)

### 3.1 Architecture & Zero-Failure Caching
Every exhibit in `2006–2046` and Wings II/III is dynamically enriched with **real-world images and live data** via `src/app/api/knowledge/route.ts` + `src/lib/knowledge.ts`:
- **3-Tier Cache:** `In-Memory LRU (Server)` → `MongoDB Atlas (knowledge_cache collection, 24h TTL)` → `IndexedDB (Browser)`.
- **Strict Fallback:** If any external API times out (`> 3000ms`), returns `429`, or is offline, the aggregator immediately returns curated static metadata + procedural SVG/canvas fallback textures so **zero broken images** ever appear in 3D frames.

### 3.2 Integrated Public APIs

| Source | Endpoint / Usage | Target Wings & Years | Data Extracted |
| :--- | :--- | :--- | :--- |
| **Wikipedia REST API** | `https://fr.wikipedia.org/api/rest_v1/page/summary/{topic}` | `2006–2025` Main Wing | Verified historical extract + `thumbnail.source` image |
| **Wikimedia Commons** | `https://commons.wikimedia.org/w/api.php?action=query&generator=search&prop=imageinfo` | `2006–2025` + `Namib` + `Surfrider` | High-res CC-licensed archival photos |
| **NASA Images & APOD** | `https://images-api.nasa.gov/search?q={query}&media_type=image` | `2022 JWST`, `2042 Lunar`, `Space` | Real NASA telescope, Mars-analog, & Earth-observation photos |
| **Open-Meteo Marine** | `https://marine-api.open-meteo.com/v1/marine?latitude=43.48&longitude=-1.56&current=wave_height,wave_period` | **Wing III (Surfrider 2020)** | **Live real-time** Biarritz/Atlantic swell height & wave period |
| **Open-Meteo Weather** | `https://api.open-meteo.com/v1/forecast?latitude=-24.75&longitude=15.28&current=temperature_2m,relative_humidity_2m` | **Wing II (Namib 2018)** | **Live real-time** Namib Desert temperature & humidity |
| **Groq AI (`llama-3.3-70b`)** | `POST /api/curator` (server-side) | `2027–2046` + Curator Q&A | Synthesizes API facts into museum plaques & future lore |

### 3.3 Enriched TypeScript Schema (`src/types/knowledge.ts`)
```typescript
export interface EnrichedMedia {
  imageUrl: string;          // Real NASA/Wikimedia URL or local fallback
  sourceName: 'NASA' | 'Wikipedia' | 'Wikimedia' | 'Open-Meteo' | 'Curated';
  sourceUrl?: string;
  caption: string;
}

export interface LiveTelemetryBadge {
  wing: 'explorer' | 'ocean';
  locationLabel: string;
  metrics: Array<{ label: string; value: string; unit: string }>;
  fetchedAt: string;
}
```

---

## 4. 3D Physics Roulette → Black Hole Transfer State Machine

```mermaid
stateDiagram-v2
    [*] --> GalaxyHub: Load App
    GalaxyHub --> PlanetFocused: Click Earth (2006-2046) or Wing II/III
    PlanetFocused --> BlackHolePlunge: Click "Entrer via Gargantua"
    GalaxyHub --> CasinoLounge3D: Click "Casino 3D"
    CasinoLounge3D --> RouletteSpinning: Pull Lever / Spin 3D Wheel
    RouletteSpinning --> PocketSettled: Ivory Ball lands on random Year/Wing
    PocketSettled --> BlackHolePlunge: Auto-launch (1.5s flare)
    BlackHolePlunge --> WormholeTunnel: Camera crosses Event Horizon (0.9s)
    WormholeTunnel --> WalkableGallery: Eject into Target Earth-Year Museum
    WalkableGallery --> ExhibitCollected: Walk near & press [E] / Click
    WalkableGallery --> GalaxyHub: Return to Orbit
```

---

## 5. 5-Défi Verification Matrix for v2

| Défi | v2 Upgrade | 60-Second Jury Verification |
| :--- | :--- | :--- |
| **1. All in sur l'UX (CGI — 800 €)** | *StarsAndPlanets* 41-Earth Galaxy + Walkable 3D Museum + Real 3D Physics Roulette & 3D Flipping Cards + 404 Void | Spin the 3D Roulette → watch ball land on a random year → plunge through Gargantua into that walkable museum. |
| **2. IA qu'à demander 🙋 (600 €)** | `/api/mcp` tools (`search_exhibits`, `generate_guided_tour`, `propose_exhibit`) now return live NASA/Wiki enriched media + persist to MongoDB Atlas | Call `search_exhibits` or `propose_exhibit` via MCP client / `curl`. |
| **3. Débranchez le serveur! (AXOPEN — 350 €)** | Trystero WebRTC P2P renders **walkable 3D astronaut avatars** moving in real time inside the same Earth gallery + shared notes + P2P Casino duel | Open 2 tabs, enter the same Earth-year, walk with `WASD` and see the peer avatar move live. |
| **4. Data Detective (BGH — 300 €)** | **"Vérifier ce chiffre"** modal audits live API-enriched records vs. simulated anomalies, with Before/After diff & IndexedDB audit log | Click **Vérifier ce chiffre** → simulate anomaly → accept fix. |
| **5. Bug dans la matrice (CESI — 200 €)** | Physical 3D glitches inside walkable galleries (upside-down NASA frame, reversed QrX16 rover, anachronistic 2035 plaque) + Investigation Journal | Walk up to glitched pedestal → click **Signaler une anomalie** → earn `+25 🪙`. |

---

## 6. Phased v2 Implementation Plan

### Phase A — Multi-API Knowledge & Texture Pipeline
1. **Create `src/types/knowledge.ts` & `src/lib/knowledge.ts`:** Implement cached fetchers for Wikipedia REST, Wikimedia Commons, NASA Images, and Open-Meteo (Namib + Biarritz Marine) with `3000ms` timeouts and static fallbacks.
2. **Create `src/app/api/knowledge/route.ts`:** Expose `GET /api/knowledge?year=2022&wing=main` with MongoDB Atlas `knowledge_cache` (24h TTL) + in-memory cache.
3. **Gate A:** `curl http://localhost:3000/api/knowledge?year=2022` returns real NASA/Wikipedia image URLs and `curl ...?wing=ocean` returns live Open-Meteo swell height.

### Phase B — Cosmic Galaxy Hub & 41 Realistic Earths
4. **Write `src/shaders/earth.glsl.ts`:** Implement procedural continents, oceans, night city lights, era evolution (`0..2`), and Fresnel atmosphere.
5. **Build `src/components/3d/GalaxyEarthNodes.tsx` & upgrade `GargantuaHub.tsx`:** Replace octahedron ring with 41 orbiting Earths + Spiral Galaxy dust (`8,000` points) + GSAP click-to-focus camera fly-to + *StarsAndPlanets* floating Planetary Telemetry Card.
6. **Implement Black Hole Plunge (`BlackHolePlungeWarp.tsx`):** Any Earth selection or Roulette win flies the camera into Gargantua's center before triggering the wormhole warp.
7. **Gate B:** Clicking any Earth smoothly focuses it; clicking **"Entrer via Gargantua"** plunges through the black hole.

### Phase C — Walkable 3D Game-Like Museum
8. **Build `src/components/3d/PlayerController.tsx`:** `WASD`/Arrow movement, mouse drag/PointerLock look, boundary & pedestal collision, mobile virtual thumbstick.
9. **Build `src/components/3d/WalkableGallery.tsx` & `HolographicWallScreens.tsx`:** Reflective obsidian floor, spotlight cones, curved wall screens displaying real NASA/Wikimedia textures, and `[E]` proximity info-catching into **Passeport Temporel**.
10. **Gate C:** Player walks freely in 1st-person across any Earth-year (`2006–2046`), Wing II (with live Namib weather), and Wing III (with live Surfrider swell), and sees P2P peer avatars walking in real time.

### Phase D — Real 3D Physics Roulette & 3D Foil Cards
11. **Build `src/components/3d/CasinoRoulette3D.tsx`:** Physical 3D wheel with 43 pockets, ivory ball bounce physics, and automatic Black Hole Plunge on pocket settle.
12. **Build `src/components/3d/CasinoCards3D.tsx`:** Tactile 3D bevelled cards with real API image textures, `180°` flip animation, and Groq AI Curator Bluff integration.
13. **Gate D:** Spin 3D Roulette → ball lands on random year → automatic Black Hole warp into that year's walkable museum.

### Phase E — Verification, Optimization & Vercel Deploy
14. **Verify Performance & Accessibility:** Test `Mode Éco GPU` (disables reflector/bloom, lowers sphere segments) and `Mode Accessible 2D` (displays enriched API images & telemetry in 2D cards).
15. **Build & Deploy:** Run `npx tsc --noEmit` and `npm run build` (`0` errors), push to `main` (`dj-555/overfitted`), and verify live Vercel deployment.
