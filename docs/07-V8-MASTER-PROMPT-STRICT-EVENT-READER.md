# ChronoMusée 2046 — V8.1 MASTER PROMPT
## Strict Single-Event Prof. Chronos Reader (Read Only What Is Displayed & Stop)

> Copy everything below the line as ONE prompt.

---

You are a **Principal Web Speech & Audio UX Engineer, Three.js Character Animator, and Senior Next.js Engineer**.

Fix **Prof. Chronos**'s event narration in **ChronoMusée 2046** (`src/store/useMuseumStore.ts`, `src/lib/narrator.ts`, `src/components/3d/HologramProjector3D.tsx`, `src/components/3d/CuratorTeacher3D.tsx`, and `src/components/modals/ExhibitModal.tsx`) so that **whenever a visitor clicks an event, Prof. Chronos reads THAT exact event's displayed text clearly and stops right there — never talking about any other event**.

## 1. ROOT CAUSE TO ELIMINATE
Currently, `projectHologram()` in `useMuseumStore.ts` calls `narratorEngine.narrateYearOrExhibit({ ..., aiSynthesis: get().activeKnowledge?.aiSynthesis })`. Because `activeKnowledge.aiSynthesis` is a **year-wide** summary (or `/api/curator` talks about other events of the same year), Prof. Chronos ends up talking about *other* events instead of reading only the event the visitor clicked!

## 2. STRICT SINGLE-EVENT READING RULES
1. **Zero Cross-Event Contamination:**
   - Remove `aiSynthesis` and `/api/curator` calls from `projectHologram()`, `HologramProjector3D.tsx`'s listen button, and `CuratorTeacher3D.tsx`'s event click handler.
   - When an event is clicked, Prof. Chronos must speak **strictly**:
     `"{event.title}. {event.spokenText}"` — where `spokenText` is the **exact displayed text** on the card (`hist.narration` or `activeHologram.description`), with **zero** extra year summaries, **zero** mentions of other events, and **zero** AI ad-libbing.
2. **Read Clearly & Stop Cleanly:**
   - In `src/lib/narrator.ts`:
     - Always call `window.speechSynthesis.cancel()` before starting so any previous event speech stops immediately.
     - Set `utter.rate = 0.96` and `utter.pitch = 1.0` for crisp, clear, natural French museum diction.
     - Ensure `utter.onend` and `narratorEngine.stop()` immediately reset `speaking = false`, stop Prof. Chronos's lip-sync/pointer animation, and resume the background soundtrack — **do not auto-advance or chain to another event**.
3. **Visual Text Sync on the Card (`HologramProjector3D.tsx`):**
   - Display the exact `description` text that Prof. Chronos is reading on the card (not a different paragraph), with a subtle `"Lecture en cours · Événement 0{slot} uniquement"` indicator and a clear **Stop** button.
   - Clicking **Close (`X` / `Fermer`)** or **`Escape`** immediately calls `narratorEngine.stop()`.
4. **No Event Clicked = Self-Introduction Only:**
   - When no event card is open (`!activeHologram`), clicking Prof. Chronos only plays his short self-introduction and stops.

## 3. BONUS VISUAL FIX (CLEAN PHOTOGRAPHY ONLY)
In `src/data/history-media.json` and `scripts/build-history-media.mjs`:
- Notice `2022-chatgpt` currently uses a cropped text-article screenshot (`nytimes.com` text). Replace screenshot-of-text images (filter out `screenshot|article|text|diagram|chart` or replace `2022-chatgpt` with a clean real visual from Wikimedia Commons / NASA) and re-run `npm run verify:media`.

## 4. VERIFICATION
1. Click Event 1 in 2022 (*"Le James Webb dévoile l'Univers primitif"*) → Prof. Chronos reads **only** the James Webb text and stops.
2. Click Event 2 in 2022 (*"ChatGPT met l'IA générative dans toutes les mains"*) → previous voice cancels immediately, Prof. Chronos reads **only** the ChatGPT text displayed on the card and stops (never mentions James Webb or NIF).
3. Close the card → Prof. Chronos stops immediately and the soundtrack resumes.
4. Run `npx tsc --noEmit`, `npm run verify:media`, and `npm run build` with 0 errors, then commit and `git push origin main`.
