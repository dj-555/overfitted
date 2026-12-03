# 01 — System & Stack Architecture (`ChronoMusée 2046`)

> **Companion to:** [`APP_CONCEPT.md`](../APP_CONCEPT.md) & [`PROJECT.md`](../PROJECT.md)  
> **Goal:** Zero-ambiguity technical blueprint so every developer can scaffold, code, and deploy in parallel with `0 €` infrastructure cost.

---

## 1. High-Level Architecture & `0 €` Stack

```mermaid
flowchart TB
    subgraph Client["Browser (Next.js App Router + React 18/19 + TypeScript)"]
        UI["HUD & Modals (Tailwind + Lucide + GSAP)"]
        R3F["3D Engine (React Three Fiber + Three.js + Drei + Postprocessing)"]
        SH["GLSL Shaders (Gargantua Lensing + Wormhole Warp)"]
        AUD["Procedural Web Audio API (0 KB Assets)"]
        ST["Zustand Stores (Navigation, Casino, P2P, Detective, Glitch, Audio)"]
        IDB["IndexedDB (idb-keyval) — Local Persistence"]
        P2P["Trystero (WebRTC Serverless Mesh) — Live Avatars & Bluff"]

        UI <--> ST
        R3F <--> ST
        R3F --> SH
        UI --> AUD
        ST <--> IDB
        ST <--> P2P
    end

    subgraph Vercel["Vercel Free Tier (0 €)"]
        CUR["/api/curator — Groq llama-3.3-70b-versatile + Local Fallback"]
        MCP["/api/mcp — Streamable HTTP MCP Server (@modelcontextprotocol/sdk + zod)"]
        DATA["Static Typed JSON (exhibits.json, glitches.json, casino-cards.json)"]
    end

    Client -->|POST /api/curator| CUR
    CUR -->|Static/Seed Catalog| DATA
    MCP -->|Read/Validate| DATA
    EXT["External AI Clients (Claude, Cursor, ChatGPT)"] -->|HTTP MCP| MCP
```

### Tech Stack & Package Matrix (`0 €`)

| Layer | Package(s) | Purpose | Why This Choice |
| :--- | :--- | :--- | :--- |
| **Framework** | `next` (App Router), `react`, `react-dom`, `typescript` | Full-stack app + Vercel static/serverless | Zero-config Vercel deploy, `/api/*` routes |
| **3D Engine** | `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing` | WebGL2 3D scene, instanced 41-year ring, Bloom | Procedural 3D with near-zero asset weight |
| **State & Storage** | `zustand`, `idb-keyval`, `mongodb` | Global reactive state + local IndexedDB + MongoDB Atlas (`cluster0.pi50zfm.mongodb.net`) | IndexedDB keeps P2P/offline instant; MongoDB Atlas persists MCP `propose_exhibit` & global audit logs |
| **3D Authoring (MCP)** | `@splinetool/react-spline` (optional hybrid with R3F) + **Spline MCP** | Author/import rich 3D scenes & artifacts via `https://mcp.spline.design/mcp` | Rapid Awwwards-grade 3D objects alongside procedural GLSL Gargantua |
| **P2P Multiplayer** | `trystero` | Browser-to-browser WebRTC rooms (avatars, notes, bluff) | Satisfies *Débranchez le serveur!* (`0 €`, no relay) |
| **AI Curator** | `groq-sdk` (or `fetch` to Groq REST API) | `llama-3.3-70b-versatile` Curator + Bluff host | Free tier, ultra-low latency + deterministic fallback |
| **MCP Server** | `@modelcontextprotocol/sdk`, `zod` | `/api/mcp` tools (`search_exhibits`, `generate_guided_tour`, `propose_exhibit`) | Satisfies *IA qu'à demander* with strict Zod validation |
| **UI & Motion** | `tailwindcss`, `lucide-react`, `gsap` | Sci-fi glassmorphism HUD, icons, camera/UI tweens | Fast styling + smooth 60 FPS transitions |

---

## 2. Exact Repository Folder Structure

```text
chronomusee-2046/
├── .env.example
├── .env.local                     # Never committed (GROQ_API_KEY)
├── next.config.ts
├── package.json
├── tsconfig.json
├── README.md                      # Main project README + 1-page MCP setup guide
├── docs/
│   ├── 01-ARCHITECTURE.md         # This file
│   ├── 02-UX-UI-3D-SPEC.md        # Design tokens, HUD, 3D chambers, audio, 404
│   ├── 03-DATA-AND-CONTENT-SPEC.md# TypeScript types, JSON schemas, seed content
│   └── 04-IMPLEMENTATION-PLAN.md  # Atomic task checklist & 14h hackathon plan
└── src/
    ├── app/
    │   ├── layout.tsx             # Root layout, fonts (Space Grotesk, Inter, JetBrains Mono)
    │   ├── page.tsx               # Main 3D / 2D-Fallback Museum entry
    │   ├── not-found.tsx          # Easter Egg: "Room Lost in Time" 404 Void
    │   └── api/
    │       ├── curator/
    │       │   └── route.ts       # POST: Groq AI Curator + Bluff + Local Fallback
    │       └── mcp/
    │           └── route.ts       # POST/GET: Streamable HTTP MCP Server
    ├── components/
    │   ├── 3d/
    │   │   ├── MuseumCanvas.tsx   # R3F <Canvas>, Postprocessing Bloom, Low-GPU guard
    │   │   ├── GargantuaHub.tsx   # Black hole core, accretion shader, 41-year ring, wings
    │   │   ├── WormholeWarp.tsx   # Camera + shader warp transition between Hub & Chamber
    │   │   ├── TesseractChamber.tsx # Parametric 3D room for any year (2006-2046)
    │   │   ├── WingExplorer.tsx   # Wing II: 2018 Namib Extreme Survival Cockpit
    │   │   ├── WingOcean.tsx      # Wing III: 2020 Surfrider Citizen Observatory
    │   │   ├── ExhibitPedestal.tsx# Floating 3D hologram/artifact + glitch visual FX
    │   │   └── P2PAvatars.tsx     # Live WebRTC visitor orbs + floating nameplates
    │   ├── hud/
    │   │   ├── TopTelemetryBar.tsx# Impact Global counter ("Vérifier ce chiffre"), P2P badge, toggles
    │   │   ├── ChronoRingScrubber.tsx # Bottom 2006-2046 year scrubber & Wing quick-docks
    │   │   ├── ChamberOverlay.tsx # Room title, era badge, guided tour next/prev, exit to orbit
    │   │   └── Fallback2DView.tsx # Accessible / Low-GPU 2D spatial museum view
    │   └── modals/
    │       ├── ExhibitModal.tsx   # Full artifact details, audio log, "Signaler une anomalie"
    │       ├── CasinoModal.tsx    # Le Casino des Époques: Roulette, Mystery Cards, AI Bluff
    │       ├── DataDetectiveModal.tsx # "Vérifier ce chiffre": Raw records, anomaly replay, flag
    │       ├── GlitchJournalModal.tsx # Bug dans la matrice investigation log
    │       └── CuratorChatDrawer.tsx  # Interactive AI Curator Q&A & guided tour launcher
    ├── data/
    │   ├── exhibits.json          # 41-year metadata + milestone exhibits + Wing II & III
    │   ├── glitches.json          # Planted Bug dans la matrice inconsistencies
    │   ├── casino-cards.json      # Mystery Invention Cards (Real vs. AI Hallucination)
    │   └── detective-anomalies.json # Reproducible Data Detective audit scenarios
    ├── lib/
    │   ├── audio.ts               # Procedural Web Audio API synthesizer (0 KB assets)
    │   ├── idb.ts                 # idb-keyval wrappers for local persistence
    │   ├── metrics.ts             # Pure deterministic computeGlobalImpact() engine
    │   ├── p2p.ts                 # Trystero WebRTC room manager (join, broadcast pose/note/bluff)
    │   └── sanitize.ts            # Prompt-injection & XSS sanitization for propose_exhibit
    ├── shaders/
    │   ├── gargantua.glsl.ts      # Accretion disk + gravitational lensing + Doppler beaming
    │   └── wormhole.glsl.ts       # Radial relativistic warp tunnel shader
    ├── store/
    │   └── useMuseumStore.ts      # Unified Zustand store with typed slices
    └── types/
        └── museum.ts              # All TypeScript interfaces & Zod schemas
```

---

## 3. State Management & Persistence (`src/store/useMuseumStore.ts`)

Use a single clean **Zustand** store partitioned into logical slices so components subscribe selectively without unnecessary 3D re-renders:

| Slice | Key State | Actions | Persisted in IndexedDB? |
| :--- | :--- | :--- | :--- |
| **Navigation** | `viewMode` (`'hub' \| 'warping' \| 'chamber' \| 'wing-explorer' \| 'wing-ocean'`), `activeYear` (`2006..2046`), `selectedExhibitId`, `unlocked2046` | `jumpToYear(year)`, `enterWing(wing)`, `returnToHub()`, `selectExhibit(id)` | `unlocked2046` (`yes`) |
| **Accessibility** | `lowGpuMode` (`boolean`), `fallback2D` (`boolean`), `audioEnabled` (`boolean`) | `toggleLowGpu()`, `toggleFallback2D()`, `toggleAudio()` | `yes` |
| **Casino** | `chronoTokens` (`number`, start `100`), `winStreak`, `activeCardId`, `bluffHistory` | `spinRoulette()`, `drawCard()`, `submitBluffGuess(isReal)` | `yes` |
| **P2P** | `roomId`, `localPeerName`, `peers` (`Record<string, PeerState>`), `sharedNotes` | `connectRoom(roomId)`, `broadcastPose(pos)`, `sendRoomNote(text)` | `sharedNotes` (`yes`) |
| **Data Detective** | `simulatedAnomalyId` (`null \| string`), `auditDecisions` (`AuditDecision[]`) | `toggleAnomalyReplay(id)`, `submitAuditDecision(decision)` | `auditDecisions` (`yes`) |
| **Matrix Glitches** | `discoveredGlitchIds` (`string[]`), `glitchReports` (`GlitchReport[]`) | `reportGlitch(exhibitId, note)` | `yes` |

> [!TIP]
> **Performance Rule for 3D:** Never store high-frequency `60 FPS` camera/avatar coordinates in React state that triggers DOM re-renders. Keep P2P avatar positions in a mutable `Map<string, THREE.Vector3>` ref inside `p2p.ts` and read it inside `useFrame()`! Only store peer join/leave/name metadata in Zustand.

---

## 4. API & Security Contracts

### 4.1 `/api/curator` (`POST`)
- **Purpose:** Powers the AI Curator in *Le Casino des Époques* (Bluff mode) and the Guided Tour Q&A drawer.
- **Input:** `{ mode: 'bluff' | 'tour' | 'qa', year?: number, wing?: WingType, question?: string, cardId?: string }`
- **Model:** Groq `llama-3.3-70b-versatile` via `GROQ_API_KEY`.
- **Resilience (Zero-Failure Guarantee):** Wrap the Groq call in a `4500ms` `AbortSignal.timeout(4500)`. If `GROQ_API_KEY` is missing, rate-limited, or times out, return a deterministic, in-character **Local Curator Fallback** from `exhibits.json` / `casino-cards.json` with `source: "local-fallback"` so the demo never breaks.

### 4.2 `/api/mcp` (`GET` / `POST` — *IA qu'à demander 🙋*)
- **Transport:** Streamable HTTP MCP (`@modelcontextprotocol/sdk/server/mcp.js`).
- **Tools Exposed (3):**
  1. `search_exhibits`: `{ query?: string, year?: number, wing?: 'main' | 'explorer' | 'ocean' }` → returns matching exhibits (without leaking hidden glitch answers).
  2. `generate_guided_tour`: `{ theme: string, maxStops?: number }` → returns an ordered itinerary across `2006–2046` and Wings II/III.
  3. `propose_exhibit`: `{ year: number (2006..2046), title: string, summary: string, wing: 'main' | 'explorer' | 'ocean', confirmSubmission: boolean }`
     - **Confirmation Gate:** If `confirmSubmission === false`, returns a structured preview + asks the AI client to confirm.
     - **Prompt-Injection & XSS Protection (`src/lib/sanitize.ts`):** Strip HTML/script tags, reject strings matching injection patterns (`ignore previous instructions`, `system:`, `<script`), enforce strict max lengths (`title <= 80`, `summary <= 400`), and validate via `zod`.

---

## 5. Environment, GitHub & Deployment (`0 €` Vercel + MongoDB Atlas)

- **GitHub Repository:** `https://github.com/dj-555/overfitted.git`
- **Security & Secrets Hygiene:** **NEVER** commit `.env.local`, `atlas-credentials*.env`, or real MongoDB passwords. `.gitignore` must exclude `.env*`.

Create `.env.example` (safe placeholders only):
```env
# Optional: Enables live Groq AI Curator (falls back cleanly to local deterministic curator if unset)
GROQ_API_KEY=

# MongoDB Atlas Free Tier (cluster0.pi50zfm.mongodb.net) — put real credentials in .env.local only
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@cluster0.pi50zfm.mongodb.net/chronomusee?retryWrites=true&w=majority

# Public URL for MCP client documentation & metadata
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Vercel Configuration:**
- Standard Next.js build (`npm run build`).
- Add `GROQ_API_KEY` and `MONGODB_URI` in Vercel Project Settings → Environment Variables.
- Zero WebSocket relay server (Trystero WebRTC handles all P2P co-visiting browser-to-browser).
