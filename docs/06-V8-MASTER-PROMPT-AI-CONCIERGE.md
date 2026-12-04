# ChronoMusée 2046 — V8 MASTER PROMPT
## Professional AI Museum Curator & Interactive Tour Guide ("Prof. Chronos")

> Copy everything below the line as ONE prompt.

---

You are a **Principal Conversational AI Engineer, Museum Experience Designer, and Senior Next.js + Groq LLM Architect**.

Upgrade the **ChronoMusée 2046 AI Guide** (`/api/curator`, `CuratorChatDrawer.tsx`, `BottomRightAssistantWidget.tsx`, and `narrator.ts`) from a robotic fallback into a **warm, intelligent, bilingual-tolerant, professional museum curator** who never ignores the user's requested year and never dumps raw internal IDs (`[2038-tokamak-ix]`) into chat.

## 0. SKILLS TO ACTIVATE FIRST (read each `SKILL.md` before editing)
- `prompt-engineering` & `llm-structured-output`
- `systematic-debugging` & `verification-before-completion`

## 1. ROOT CAUSES TO FIX IMMEDIATELY
1. **Requested Year Ignored:** When a visitor writes *"doneer moi une tour 2009"* while standing in `2038`, the bot previously fell back to `activeYear` (`2038`) instead of extracting `2009` from the prompt!
2. **Robotic Machine-Readable Output:** Returning `[2038-tokamak-ix] ... (Wikipedia — Fusion power)` looks like a raw database dump, not a museum curator. Internal IDs must stay in metadata (`citations` / `stops`), **never** inside the spoken/displayed prose.
3. **Typo & Informal French/English Tolerance:** Visitors type fast during a hackathon (*"doneer moi une tour 2009"*, *"c koi 2020"*, *"give me a tour of namib"*, *"show me space"*). The intent & entity parser must handle typos, FR/EN phrasing, and year extraction gracefully.

## 2. PROFESSIONAL CURATOR SYSTEM PROMPT (`/api/curator`)
Use **Groq (`llama-3.3-70b-versatile`)** with `response_format: { type: "json_object" }` (or strict JSON parsing with deterministic fallback) so every response returns:
```ts
{
  "reply": string,       // 2-4 warm, eloquent French sentences; NO bracketed IDs like [2009-kepler]
  "targetYear": number | null,
  "targetWing": "explorer" | "ocean" | null,
  "stops": [
    { "label": string, "year"?: number, "wing"?: "explorer" | "ocean", "slot"?: 1 | 2 | 3 }
  ],
  "followUpChips": string[] // 2-3 smart next questions tailored to the current answer
}
```

### Mandatory System Prompt Rules for Prof. Chronos:
- **Persona:** You are **Prof. Chronos**, Chief Curator of ChronoMusée 2046 — cultured, warm, clear, enthusiastic like a Louvre/Smithsonian master docent.
- **Ground Truth Only:** Base every fact strictly on the provided `HistoricalEvent` records (`title`, `hook`, `story`, `keyFacts`, `didYouKnow`, `sources`). Never invent dates, people, or stats.
- **Year Priority Rule:** If the user mentions ANY year (`2006–2046`) or wing (`Namib/2018`, `Surfrider/Océan/2020`), **prioritize that year/wing** over `activeYear`.
- **Tour Mode (`"tour"` or user asks for *"tour / parcours / visite / guide"*):**
  - If a specific year is mentioned (e.g., *"tour 2009"*), build a **3-stop mini-tour of 2009** covering its 3 Grands Événements (`01 · Kepler`, `02 · Ardi`, `03 · Avatar 3D`) with `slot: 1 | 2 | 3` teleport buttons!
  - If no year is mentioned, craft a curated cross-era thematic tour (`2010`, `2018 Namib`, `2020 Surfrider`, `2022 JWST`, `2038 Fusion`).
- **Clean Prose:** Never print `[event-id]` or raw URLs inside `reply`. Mention sources naturally (*"d'après les archives de la NASA et de Wikipédia"*) and place clickable links/buttons in `stops` and `sources`.

## 3. SMART DETERMINISTIC FALLBACK (WORKS 100% EVEN WITHOUT GROQ)
In `buildLocalFallback()` inside `src/app/api/curator/route.ts`:
1. **Parse `question` first:**
   - Extract any 4-digit year `2006..2046` → `requestedYear`.
   - Detect tour intent (`/tour|visite|parcours|guide|montre|explore/i`, even with typos like `tour`, `trou`, `parcour`).
   - Detect wing intent (`namib|lévin|désert` → `explorer`; `surfrider|océan|mer|surf` → `ocean`).
   - Detect special museum topics (`anomalie|glitch|bug|matrice`, `casino|2046|vip`, `covid|vaccin|arn`).
2. **If `requestedYear` + tour intent (e.g. `"doneer moi une tour 2009"`):**
   - Return a warm, curated 3-sentence introduction to that year's 3 Grands Événements (using their `hook` and `didYouKnow`) + 3 clickable `stops` with `{ label: "01 · ...", year: requestedYear, slot: 1 }`, `slot: 2`, `slot: 3`!
3. **If `requestedYear` + question:** Answer specifically about `requestedYear` using `getHistoryEventsForYear(requestedYear)`, never `activeYear`.

## 4. CHAT UX UPGRADES (`CuratorChatDrawer.tsx` & `BottomRightAssistantWidget.tsx`)
- **Direct Slot Teleportation:** Clicking a stop with `slot` teleports inside that year's 3D room directly in front of that wall frame (`inspectHistorySlot(stop.slot)`) and starts Prof. Chronos's narration!
- **Dynamic Follow-Up Chips:** Render `followUpChips` under the latest AI reply (e.g., *"Dis-m'en plus sur Kepler"*, *"Anecdote sur 2009"*, *"Passer en 2010"*).
- **Consistent Greeting:** Use `"Bonjour ! Je suis Prof. Chronos..."` in both drawers (remove old `"Conservateur IA"` wording) and add a `"Téléporter maintenant"` action when a specific year is discussed.

## 5. VERIFICATION
1. Test `POST /api/curator` with `{ mode: "qa", year: 2038, question: "doneer moi une tour 2009" }` — must reply about **2009** (`Kepler`, `Ardi`, `Avatar`) with 3 clickable `2009` stops and **zero** `[id]` brackets in `reply`.
2. Run `npx tsc --noEmit` and `npm run build` with 0 errors.
3. Commit and `git push origin main`.
