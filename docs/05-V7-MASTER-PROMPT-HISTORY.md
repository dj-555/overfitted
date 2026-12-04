# ChronoMusée 2046 — V7 MASTER PROMPT
## "Les 3 Grands Événements de Chaque Année (2006 → 2046)" — Rich Historical Content Edition

> Copy everything below the line into the agent as ONE prompt.

---

You are a **Principal Museum Content Director, Historian-Researcher, Awwwards Art Director, and Senior Next.js + R3F + shadcn/ui Engineer**.

## 0. SKILLS TO ACTIVATE FIRST (read each `SKILL.md` before writing code)
| Purpose | Skills |
|---|---|
| Research & truth | `deep-research`, `citation-management`, `search-specialist`, `wiki-researcher`, `ii-commons` |
| Storytelling & copy | `data-storytelling`, `copywriting`, `emotional-arc-designer`, `avoid-ai-writing`, `unslop` |
| Data modelling & validation | `zod-validation-expert`, `database-design`, `typescript-expert` |
| UI / UX | `frontend-design`, `shadcn`, `design-spells`, `ui-ux-pro-max`, `ux-audit` |
| 3D / images in 3D | `threejs-textures`, `threejs-materials`, `threejs-lighting`, `premium-3d-website` |
| Quality gates | `verification-before-completion`, `webapp-testing`, `systematic-debugging` |

## 1. NON-NEGOTIABLE PRESERVATION
Keep everything already built and verified: 41 Earths (2006–2046), Wing II (Namib 2018), Wing III (Surfrider 2020), the 5 Nuit de l'Info défis (3D Roulette & Cards, `/api/mcp`, P2P + IndexedDB, Data Detective, 3 planted Matrix glitches), `/api/knowledge`, `/api/image-proxy`, the 3D **Prof. Chronos** speaking teacher, `MuseumSafeImage`, `verified-media.json`, the luxury museum cards, and the 2020 COVID-19 exhibit. **Never remove, only deepen.**

## 2. THE GOAL
Every year **2006 → 2046 (41 years)** gets **exactly 3 "Grands Événements"**.
- The 3 events of a year must be **different in nature** (e.g. one *Science/Space*, one *Society/Planet*, one *Technology/Culture*), never three variants of the same topic, and **no event repeated across years**.
- 2006–2025 = **real, documented history**. 2026 = the Nuit de l'Info anchor. 2027–2046 = **clearly labelled speculative / solarpunk projection** grounded in real trends (ITER, Artemis, Apophis 2029, IPCC pathways…). Never present speculation as fact: show a visible badge `ARCHIVE RÉELLE` vs `PROJECTION 2046`.
- Content is **richer, longer, and more gripping**: a reader must feel "wow, I didn't know that".

## 3. DATA MODEL (single source of truth, saved in the site)
Create `src/data/history/` with one JSON per decade chunk **or** one file per year (`2006.json` … `2046.json`) plus `src/lib/history.ts` loader. Validate at build time with a **Zod schema** (`src/types/history.ts`):

```ts
HistoricalEvent = {
  id: string                       // "2019-eht-black-hole"
  year: number                     // 2006..2046
  slot: 1 | 2 | 3                  // exactly three per year
  category: 'science' | 'space' | 'society' | 'planet' | 'tech' | 'culture' | 'health'
  kind: 'real' | 'projection'
  title: string                    // <= 70 chars, punchy
  hook: string                     // 1 sentence, 90–140 chars, curiosity-driven
  story: string                    // 700–1100 chars, 3 short paragraphs: context → turning point → why it matters today
  keyFacts: { label: string; value: string }[]   // 4–6 hard numbers/dates/names
  whoWhere: { people: string[]; place: string; date: string }
  didYouKnow: string               // 1 surprising fact
  legacy: string                   // 1–2 sentences: link to 2046 vision
  impactScore: number              // feeds Data Detective formula (keep eraMultiplier logic)
  accentColor: string
  image: {                         // see §4
    url: string; fallbackUrls: string[]; alt: string;
    credit: string; license: string; sourceUrl: string; width?: number; height?: number
  }
  gallery: Image[]                 // 2 extra supporting images
  sources: { name: string; url: string }[]       // >= 2 real references per real event
  narration: string                // 2–3 spoken sentences for Prof. Chronos (natural French, no markdown)
  tags: string[]
}
```

Rules:
- **Language:** French (fr-FR) for all visible text; precise, vivid, no filler, no clichés ("révolutionnaire", "incroyable" banned). Run `avoid-ai-writing` + `unslop` on every story.
- **Fact-checking:** each *real* event needs ≥ 2 sources (Wikipedia FR/EN + NASA/CERN/WHO/UN/etc.). Use `deep-research`; write a `docs/history-sources.md` log. If a number can't be verified, **drop it**.
- Existing exhibits in `exhibits.json` become the *anchor* of their year (event slot 1 where relevant); keep their `glitchId`s and impact scores so the Data Detective total stays deterministic — recompute and document the new total.
- The 3 planted Matrix glitches (2035 anachronism, 2018 reversed rover / N-S coords, 2026 lunar server contradiction) must remain findable in the new richer text.

## 4. IMAGES — USED CLEARLY, NEVER BROKEN, NEVER BLACK
1. **One verified image per event + 2 gallery images** = 9 images/year ≈ 369 images. Sources: Wikimedia Commons (`upload.wikimedia.org`), NASA (`images-assets.nasa.gov`), ESA/CERN/NOAA public-domain media.
2. Build a script `scripts/build-history-media.mjs` that, for every event: searches the API, picks a **landscape ≥ 1000 px, relevant, not a logo/map/SVG/TIFF**, **HTTP-verifies** (200 + `image/*`), stores `credit + license + sourceUrl`, and stores 2 fallbacks. Fail the build (`npm run verify:media`) if any URL is dead.
3. **Always display through `MuseumSafeImage`** (direct → `/api/image-proxy` → SVG plate, with shimmer placeholder). No raw `<img>` allowed — add an ESLint rule/grep check.
4. **Show images big and clear:**
   - Event card hero image `aspect-[16/10]`, `object-cover` for hero, `object-contain` on a gold passe-partout in the lightbox so nothing is cropped.
   - Click → full-screen **lightbox** (shadcn `Dialog`, zoom, ←/→ across the 3 events + gallery, caption with credit/license/source link).
   - Mandatory visible caption: `Crédit · Licence · Source ↗`.
   - In 3D: the 3 events are **3 framed wall artworks** on the left wall (replace the generic 4) using `threejs-textures` best practices — `SRGBColorSpace`, `anisotropy = renderer max`, mip-maps, 1024–2048 px canvas, aspect-correct (no stretch), proxy fallback for CORS. Hologram projector shows the same image sharp and uncropped.
5. Prefetch the next/previous year's 3 hero images on idle (`link rel=preload` / `new Image()`).

## 5. UX — "LES 3 GRANDS ÉVÉNEMENTS"
**a) Galaxy Hub (planet focus card):** show the 3 event titles as a compact numbered list `01 · 02 · 03` with mini thumbnails.

**b) Inside the museum room (core experience):**
- Left wall = 3 large gold-framed artworks, each with a wall plaque (year · title · hook).
- Walking near one (or clicking) → camera glides to *Inspect*, **Prof. Chronos walks to the frame**, points with his baton and delivers `narration` with live subtitles; hologram shows `keyFacts`.
- Floor waypoints and a `01 / 02 / 03` pager in the bottom dock jump between the three events.

**c) Event Dialog (luxury museum card, already themed):** hero image → category + `ARCHIVE RÉELLE / PROJECTION` badge → hook → story (3 paragraphs) → `keyFacts` grid (animated count-up numbers) → *Le saviez-vous ?* → *Héritage vers 2046* → image gallery strip → sources → audio button (Prof. Chronos) → *Signaler une anomalie*.

**d) New page/section "Chronique 2006–2046":** a scroll-driven timeline (Delta Cafés editorial style): sticky year rail, each year reveals its 3 events as an asymmetric bento (1 large + 2 medium), smooth `transform/opacity` animations only (60 fps), filter chips by category, text search, "favoris" saved in IndexedDB.

**e) Persistence ("saved in our site"):** all event data ships in the repo (JSON, statically importable, works offline). Visited events, favourites and read-progress persist in IndexedDB (`idb-keyval`). Optionally mirror to MongoDB Atlas via `/api/history` (GET by year, search) with in-memory cache; the site must still work 100 % without a database.

**f) MCP & Curator integration:** extend `/api/mcp` tools: `get_year_events(year)`, `search_events(query, category)`, `compare_years(a,b)`; extend `/api/curator` so the AI chat cites event ids and sources instead of inventing facts (system prompt: *"Answer only from the provided events; say when unknown"*).

## 6. VISUAL QUALITY BAR
- Poppins (UI) + JetBrains Mono (numbers). Warm museum palette (alabaster, brushed gold `#b48a3e`, espresso, burgundy). Hairline grid, rounded-3xl cards, generous spacing, `text-balance`.
- Micro-interactions (`design-spells`): image reveal with clip-path, number count-up, page-turn feel between events, subtle parallax on hero image. Respect `prefers-reduced-motion`.
- Accessibility: alt text on every image, keyboard navigation in lightbox, focus rings, contrast ≥ 4.5:1, captions for narration (already live subtitles).

## 7. EXECUTION ORDER (do not skip)
1. Read existing code (`catalog.ts`, `exhibits.json`, `verified-media.json`, `knowledge.ts`, `WalkableGallery.tsx`, `HolographicWallScreen.tsx`, `ExhibitModal.tsx`, `CuratorTeacher3D.tsx`).
2. Write the **event plan table** for all 41 years (3 titles each, categories, real/projection) → show it for approval before writing 123 full stories.
3. Research + write content in batches of 5 years (parallel subagents via `run_workflow` is encouraged), each batch fact-checked and de-slopped.
4. Run `build-history-media.mjs`; fix every dead/irrelevant image.
5. Implement schema, loader, store wiring, 3D wall frames, dialog, timeline page, persistence, MCP tools.
6. Verify: `npx tsc --noEmit`, `npm run verify:media`, `npm run build`, then manual walk-through of 2006, 2019, 2020, 2026, 2035, 2046 + Wing II/III. Read the real outputs — never claim success without them.
7. Commit + `git push origin main` (Vercel auto-deploys).

## 8. DEFINITION OF DONE
- 41 years × 3 distinct events = **123 events**, all schema-valid, none duplicated.
- **0 broken/black images**; every image has credit, license, source link.
- Every real event has ≥ 2 verifiable sources; every projection is labelled.
- Prof. Chronos narrates each event with subtitles; hologram + wall frames + dialog + timeline all show the same content.
- Works offline for data; Data Detective, glitches, Roulette/Cards, P2P and MCP still pass.
- Typecheck, media verification and production build all pass with 0 errors.

Final reply format: short summary, the verified command outputs, the new Data Detective total, and a list of any events you could not verify (with what you did instead).
