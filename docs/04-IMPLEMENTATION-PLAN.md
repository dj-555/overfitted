# 04 — Step-by-Step Implementation Plan (`ChronoMusée 2046`)

> **Companion to:** [`01-ARCHITECTURE.md`](./01-ARCHITECTURE.md), [`02-UX-UI-3D-SPEC.md`](./02-UX-UI-3D-SPEC.md), [`03-DATA-AND-CONTENT-SPEC.md`](./03-DATA-AND-CONTENT-SPEC.md)  
> **Method:** Atomic, verb-first tasks with explicit file targets and verification gates. Zero guesswork.

---

## Scope Lock
- **In:** Next.js App Router + TypeScript, 3D Gargantua Hub + 41-year Orbital Ring (`2006–2046`), Wormhole Warp, Parametric Tesseract Chambers, Wing II (Namib 2018), Wing III (Surfrider 2020), *Le Casino des Époques* (Roulette + AI Bluff), Trystero WebRTC P2P Avatars + Notes, *Data Detective* Inspector, *Bug dans la matrice* Glitches + Journal, `/api/mcp` Streamable HTTP MCP Server, `not-found.tsx` 404 Easter Egg, Procedural Web Audio, 2D Accessible Fallback.
- **Out:** External `.glb` model downloads, paid databases, central WebSocket servers, user auth/login.

---

## Phase 0 — GitHub, MongoDB Atlas, Spline MCP & Project Scaffold (Hours 0–1.5)
1. **Initialize GitHub Repository & Secrets Hygiene:**
   - Run `git init`, set remote `git remote add origin https://github.com/dj-555/overfitted.git`, and ensure `.gitignore` excludes `.env*` and `atlas-credentials*.env` so **zero secrets** are ever committed.
2. **Initialize Next.js App & Core Packages:**
   - Run `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir` and install:
     `npm install three @types/three @react-three/fiber @react-three/drei @react-three/postprocessing postprocessing zustand idb-keyval trystero mongodb @modelcontextprotocol/sdk zod lucide-react gsap`
   - Optional Spline hybrid package (if embedding `.splinecode` assets from Spline MCP): `npm install @splinetool/react-spline @splinetool/runtime`.
3. **Configure MongoDB Atlas (`cluster0.pi50zfm.mongodb.net`) & `.env.local`:**
   - Add `MONGODB_URI` (from your local Atlas credentials file) and optional `GROQ_API_KEY` into `.env.local` (never commit `.env.local`), and create `.env.example` with placeholders.
   - Write `src/lib/mongodb.ts` with a cached `MongoClient` singleton and graceful fallback to static JSON if `MONGODB_URI` is unset.
4. **Verify Spline MCP (`https://mcp.spline.design/mcp`):**
   - Confirmed configured in `~/.gemini/config/mcp_config.json` under `mcpServers.spline` so 3D hero artifacts/props can be generated and exported during Phases 1–2.
5. **Configure Fonts & Global Styles:** Load `Space Grotesk`, `Inter`, and `JetBrains Mono` in `src/app/layout.tsx` (Awwwards/Drafty-inspired clean editorial + spatial UI).
6. **Create Types & Data Files:**
   - Write `src/types/museum.ts` (interfaces + `ProposeExhibitSchema`).
   - Write `src/data/exhibits.json`, `src/data/glitches.json`, `src/data/casino-cards.json`, `src/data/detective-anomalies.json`.
   - Write `src/lib/metrics.ts` (`computeGlobalImpact`) and `src/lib/idb.ts` (`idb-keyval` helpers).
7. **Create Unified Store:** Write `src/store/useMuseumStore.ts` with all slices + IndexedDB hydration on mount.
   - **Gate 0:** `git status` shows no `.env*` tracked, `npx tsc --noEmit` passes with `0` errors, and MongoDB Atlas connection helper pings cleanly.

---

## Phase 1 — Gargantua 3D Hub & Wormhole Transition (Hours 1.5–4)
5. **Write GLSL Shaders:** Implement `src/shaders/gargantua.glsl.ts` (accretion disk + gravitational lensing + Doppler beaming) and `src/shaders/wormhole.glsl.ts`.
6. **Build Canvas & Gargantua Hub:**
   - Write `src/components/3d/MuseumCanvas.tsx` (`<Canvas>`, `<Bloom>`, Low-GPU conditional disable).
   - Write `src/components/3d/GargantuaHub.tsx` (black hole core, shader disk, `InstancedMesh` 41-year ring `2006–2046`, Wing II & Wing III satellites, 3,500-point starfield).
   - Write `src/components/3d/WormholeWarp.tsx` (1.2s camera + shader warp on year/wing selection).
   - **Gate 1:** `/` renders at 60 FPS, hovering any of the 41 year nodes highlights it, clicking a year triggers warp state.

---

## Phase 2 — Tesseract Year Chambers, Wing II & Wing III (Hours 4–6.5)
7. **Build Parametric Year Chambers:**
   - Write `src/components/3d/ExhibitPedestal.tsx` (5 procedural `ArtifactShape` meshes + glitch visual FX for `glitches.json`).
   - Write `src/components/3d/TesseractChamber.tsx` (era-themed wireframe room for `2006–2046`, semi-circle pedestals, return-to-orbit trigger).
8. **Build Satellite Wings:**
   - Write `src/components/3d/WingExplorer.tsx` (Wing II — 2018 Namib cockpit + QrX16 rover).
   - Write `src/components/3d/WingOcean.tsx` (Wing III — 2020 Surfrider wave floor + buoy stations).
9. **Build Core HUD & 2D Fallback:**
   - Write `src/components/hud/TopTelemetryBar.tsx`, `ChronoRingScrubber.tsx`, `ChamberOverlay.tsx`.
   - Write `src/components/hud/Fallback2DView.tsx` for Low-GPU / accessibility toggle.
   - Write `src/components/modals/ExhibitModal.tsx` (artifact details + **"Signaler une anomalie"** button).
   - **Gate 2:** User can enter any year `2006–2046`, Wing II, and Wing III, inspect exhibits, and toggle 2D Fallback cleanly.

---

## Phase 3 — *Le Casino des Époques* & Groq AI Curator (Hours 6.5–8.5)
10. **Build AI Curator Route:** Write `src/app/api/curator/route.ts` using Groq `llama-3.3-70b-versatile` with `4500ms` timeout + deterministic local fallback.
11. **Build Casino & Curator UI:**
    - Write `src/components/modals/CasinoModal.tsx` (Chrono-Tokens, Roulette Temporelle, 3D card flip + AI Bluff *"Vraie Invention vs. Hallucination IA"*, `3`-win unlock for `2046 VIP`).
    - Write `src/components/modals/CuratorChatDrawer.tsx` (Q&A + guided tour launcher).
    - **Gate 3:** Spinning roulette works, AI Bluff works both with `GROQ_API_KEY` set and unset (fallback), `2046` unlocks on 3 wins.

---

## Phase 4 — Zero-Backend P2P Co-Visiting (*Débranchez le serveur!*) (Hours 8.5–10)
12. **Implement Trystero Mesh:** Write `src/lib/p2p.ts` (WebRTC room join per active year/wing, throttled pose broadcast `10 Hz` into mutable `Map`, shared room notes, P2P Casino Bluff challenge).
13. **Render Live 3D Avatars:** Write `src/components/3d/P2PAvatars.tsx` (interpolated glowing orbs + nameplates in `useFrame`) and wire peer count into `TopTelemetryBar.tsx`.
    - **Gate 4:** Open two browser tabs to the same room → moving in Tab A moves the 3D orb in Tab B with zero central backend calls.

---

## Phase 5 — *Data Detective* & *Bug dans la matrice* (Hours 10–11.5)
14. **Build Data Detective Inspector:** Write `src/components/modals/DataDetectiveModal.tsx` (**"Vérifier ce chiffre"** modal, raw records, formula display, *"Simuler une anomalie"* before/after diff, Accept/Flag saved to IndexedDB).
15. **Build Matrix Glitch Journal:** Write `src/components/modals/GlitchJournalModal.tsx` and wire *"Signaler une anomalie"* inside `ExhibitModal.tsx` to award `+25 🪙` and track `3/3` planted glitches.
    - **Gate 5:** Triggering anomaly replay updates `Impact Global` live; reporting all 3 glitches updates journal & token balance across reloads.

---

## Phase 6 — Live MCP Server (`/api/mcp`), Audio & 404 Easter Egg (Hours 11.5–13)
16. **Build Sanitizer & MCP Route:**
    - Write `src/lib/sanitize.ts` (HTML strip + prompt-injection pattern block).
    - Write `src/app/api/mcp/route.ts` exposing `search_exhibits`, `generate_guided_tour`, `propose_exhibit` via `@modelcontextprotocol/sdk` + `zod`.
17. **Add Procedural Audio & 404 Void:**
    - Write `src/lib/audio.ts` (Gargantua drone, warp whoosh, casino foley, glitch crackle).
    - Write `src/app/not-found.tsx` (*"Chambre Perdue dans le Temps — 404"* + `+10 🪙` easter egg).
    - **Gate 6:** `curl` / MCP Inspector lists all 3 tools and executes `search_exhibits`; visiting `/year/1999` renders the 404 void.

---

## Phase 7 — Final Polish, README & Vercel Deploy (Hours 13–14)
18. **Write `README.md`:** Include project overview, 5-Défi map, 1-page MCP setup instructions (Claude Desktop / Cursor JSON config), and *Bug dans la matrice* explanation.
19. **Full Verification & Deploy:**
    - Run `npx tsc --noEmit` and `npm run build` (must succeed with `0` errors).
    - Deploy to Vercel (`vercel --prod` or Git push) and test live HTTPS URL for WebGL, WebRTC P2P, `/api/curator`, `/api/mcp`, and `/404`.

---

## 60-Second Jury Demo Script (No-Flaw Walkthrough)
1. **0:00–0:12 (Wow Factor + Sujet 1):** Land on Gargantua Orbit, spin the 41-year ring (`2006–2046`), plunge through Wormhole into `2038`.
2. **0:12–0:22 (Sujets 2 & 3):** Quick-dock into **Wing II (Namib 2018)** and **Wing III (Surfrider 2020)**.
3. **0:22–0:35 (Défi 1 — CGI Casino):** Open **Casino des Époques**, spin Roulette, play 1 round of **AI Bluff** to show `2046 VIP` unlock path.
4. **0:35–0:45 (Défi 3 — AXOPEN P2P):** Show second browser tab's live 3D avatar moving in the same chamber via WebRTC.
5. **0:45–0:53 (Défis 4 & 5 — Data Detective + Matrix):** Click **"Vérifier ce chiffre"** → toggle anomaly replay → close → flag the `2035` anachronism glitch.
6. **0:53–1:00 (Défi 2 — MCP):** Trigger `search_exhibits` / `generate_guided_tour` against live `/api/mcp` endpoint.
