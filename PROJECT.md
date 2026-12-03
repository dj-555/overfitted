# ChronoMusée 2046 — Le Musée des Réussites de l'Humanité (2006–2046)

> **La Nuit de l'Info 2026 (20e édition)** · **Total Prize Pool Targeted:** **2,250 €** across **5 défis**

---

## Core Concept (Sujet 1 — 2026)

You just returned from **2046** after accidentally typing nonsense into an obscure AI prompt, with fading memories of humanity's greatest breakthroughs. Your mission is to rebuild and open an interactive **Museum of Humanity (2006–2046)**—where visitors explore thematic rooms together, play a high-stakes AI prediction game, uncover subtle "timeline glitches" caused by your fading memory, audit the museum's data, and even let external AI assistants tour or curate the museum live.

### Unifying All 3 Hackathon Subjects Inside One Museum

Because the 20th edition features **3 subjects** (1 new 2026 subject + 2 iconic throwback subjects), **our Museum exhibits all 3 inside its thematic wings**:

1. **Main Wing — Le Musée des Réussites de l'Humanité (Sujet 1 · 2026):**
   - Guided tours, thematic rooms (2006–2046), unusual collections, permanent/ephemeral exhibitions, and a secret future wing unlocked through the Casino.
2. **Wing II — Salle des Explorateurs Extrêmes (Sujet 2 · 2018 — *Stéphane Lévin / Seul dans le Namib*):**
   - An interactive exhibition dedicated to **digital assistance for extreme-environment explorers**: survival cockpit, physiological & weather monitoring, pre-mission checklists, autonomous robot assistants, and space/lunar habitat precursors.
3. **Wing III — Salle Océan & Surfeurs Citoyens (Sujet 3 · 2020 — *Surfrider Foundation*):**
   - An interactive exhibition dedicated to **surfers and coastal water protection**: pre-session swell/tide/weather aggregation, post-session exposure & pollution logging, and citizen-science data visualization for ocean preservation.

---

## The 5 Défis — What Each Does & Why We Use It

### 1. All in sur l’expérience utilisateur (*CGI — 800 €*)
- **What it does in the app:** **"Le Casino des Époques"** — Visitors get free Chrono-Tokens to spin a timeline roulette or draw Mystery Invention Cards (2006–2046, including exhibits from the Explorer and Surfer wings). An **AI Curator** either helps them or bluffs (*"Real 2046 invention or AI hallucination?"*) to unlock secret VIP exhibits. Includes casino easter eggs (themed 404 `"Room Lost in Time"` page, chip sounds, card flips) and a live online demo.
- **Why we use it:** It turns a static museum into an addictive, replayable game and serves as our main visual/UX centerpiece.

### 2. IA qu'à demander 🙋 (*600 €*)
- **What it does in the app:** A live **MCP (Model Context Protocol) Server** (HTTP transport at `/api/mcp`) plugged into our Museum's catalog, exposing 3+ tools:
  - `search_exhibits` — find inventions by era, room, or theme (including Explorer & Surfrider wings)
  - `generate_guided_tour` — build a personalized museum route
  - `propose_exhibit` — submit a new 2006–2046 invention (with input validation, confirmation step, and prompt-injection protection)
- **Why we use it:** Any AI client (Claude, Cursor, ChatGPT) can connect to our Museum and act as a live interactive curator/guide—plus a 1-page setup README.

### 3. Débranchez le serveur! (*AXOPEN — 350 € · 4 winners / 10 teams*)
- **What it does in the app:** **Live P2P Co-Visiting & Multiplayer Bluff** — Using **WebRTC** (e.g., Trystero / PeerJS / Yjs) + browser **IndexedDB**, visitors in the same museum room see each other's live avatars/cursors, share notes, and play the Casino Bluff game directly browser-to-browser with zero central backend relaying user messages.
- **Why we use it:** Keeps hosting static/free, eliminates backend boilerplate during a 14-hour hackathon, and gives users true decentralized co-exploration.

### 4. Data Detective (*BGH Experts & Conseils — 300 € · 12 teams*)
- **What it does in the app:** On the Museum's **"Impact Global & Top Inventions"** counter, a **"Vérifier ce chiffre"** inspector modal lets visitors:
  - Inspect the raw exhibit records and exact calculation formula.
  - Replay a simulated anomaly (e.g., a duplicated 2038 fusion exhibit or missing impact value) to compare before vs. after.
  - Accept the correction or flag it for review with a saved reason.
- **Why we use it:** Since visitors can propose exhibits and memories are fading, proving the museum's numbers are trustworthy fits the story naturally.

### 5. Bug dans la matrice (*CESI Saint-Nazaire — 200 € · 22 teams*)
- **What it does in the app:** **Memory Glitches Across the Museum** — Discrete, intentional inconsistencies planted across rooms (e.g., an exhibit dated 2035 citing an event from 2041, a mirror-flipped blueprint, or an AI curator clue that contradicts the plaque). Visitors can click **"Signaler une anomalie"** to log clues in an investigation journal.
- **Why we use it:** It ties directly into the 2026 prompt (*"your memories from 2046 are fading"*), feeds straight into **Data Detective** (finding bad data) and the **Casino Bluff** (spotting fakes), and only requires smart content + a short README/PDF explanation.

---

## 0 € Stack & Deployment
- **Framework:** Next.js (App Router + TypeScript) deployed on **Vercel** (`0 €`)
- **P2P:** **Trystero** (WebRTC) + **IndexedDB** (`idb-keyval`) (`0 €`, no DB needed)
- **AI Curator:** **Groq Free API** (`llama-3.3-70b-versatile`) + local fallback (`0 €`)
- **MCP Endpoint:** `@modelcontextprotocol/sdk` + `zod` at `/api/mcp` (`0 €`)
