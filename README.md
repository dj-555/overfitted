# ChronoMusée 2046 — Le Musée des Réussites de l'Humanité (2006–2046)

> **La Nuit de l'Info 2026 (20e édition)** · **Chef d'équipe :** Mohamed Dhia Ben Aouiene
> **Démo en ligne :** https://overfitted-sandy.vercel.app · **Serveur MCP :** https://overfitted-sandy.vercel.app/api/mcp
> **Dossiers PDF :** [`deliverables/pdf/`](deliverables/pdf/) · **Modèles d'emails :** [`deliverables/EMAILS-RENDU.md`](deliverables/EMAILS-RENDU.md)

---

## Concept & Sujets Intégrés

En orbite autour du trou noir **Gargantua**, **ChronoMusée 2046** permet d'explorer **41 Terres-Musées (2006–2046)** abritant **123 Grands Événements** (3 catégories distinctes par année, **369 photographies vérifiées**) guidés par le **Prof. Chronos** en 3D :

- **Sujet National (Sujet 1 · 2026) :** *Le Musée des Réussites de l'Humanité (2006–2046)* + frise éditoriale [`/chronique`](https://overfitted-sandy.vercel.app/chronique) + Chambre VIP `2046`.
- **Aile II (Sujet 2 · 2018) :** *Salle des Explorateurs Extrêmes* (*Stéphane Lévin / Seul dans le Namib* — cockpit survie, télémétrie Open-Meteo désert du Namib en direct, rover `QrX16`).
- **Aile III (Sujet 3 · 2020) :** *Salle Océan & Surfeurs Citoyens* (*Surfrider Foundation* — houle/marée Open-Meteo Marine en direct et journal citoyen P2P).

---

## Les 5 Défis Partenaires

| Défi | Implémentation dans l'app | Dossier PDF |
| :--- | :--- | :--- |
| **1. All in sur l'UX (CGI)** | *Le Casino des Époques* : Roulette Européenne 3D, Cartes 3D, Bluff IA (Groq), Duel P2P & Easter Egg `404` | [`02-Defi-CGI-All-In-UX.pdf`](deliverables/pdf/02-Defi-CGI-All-In-UX.pdf) |
| **2. IA qu'à demander 🙋 (Cyberg)** | Serveur MCP Streamable HTTP (`6` outils Zod + anti-injection + MongoDB Atlas) | [`05-Defi-MCP-IA-Qua-Demander.pdf`](deliverables/pdf/05-Defi-MCP-IA-Qua-Demander.pdf) |
| **3. Débranchez le serveur! (AXOPEN)** | Avatars 3D, notes de salle, relevés Surfrider et duels Bluff via **Trystero WebRTC** + **IndexedDB** (`0` serveur relais) | [`04-Defi-AXOPEN-P2P.pdf`](deliverables/pdf/04-Defi-AXOPEN-P2P.pdf) |
| **4. Data Detective (BGH)** | Inspecteur **Audit / Vérifier ce chiffre**, formule `Σ round(impactScore × eraMultiplier)`, rejeu d'anomalies `2038` & `2020` | [`06-Defi-BGH-Data-Detective.pdf`](deliverables/pdf/06-Defi-BGH-Data-Detective.pdf) |
| **5. Bug dans la matrice (CESI)** | `3` anomalies discrètes (`2035`, `2018`, `2026`) + bouton **Signaler une anomalie** & journal | [`03-Defi-CESI-Bug-Dans-La-Matrice.pdf`](deliverables/pdf/03-Defi-CESI-Bug-Dans-La-Matrice.pdf) |

---

## 1. Configuration MCP — `IA qu'à demander` (1 Page)

Le serveur MCP est exposé en HTTP Streamable sur **`https://overfitted-sandy.vercel.app/api/mcp`** (`GET` pour les métadonnées, `POST` pour le protocole MCP) avec validation **Zod** et filtrage anti-injection ([`src/lib/sanitize.ts`](src/lib/sanitize.ts)) :

```json
{
  "mcpServers": {
    "chronomusee-2046": {
      "url": "https://overfitted-sandy.vercel.app/api/mcp"
    }
  }
}
```

### Les 6 Outils Disponibles (`src/app/api/mcp/route.ts`)
1. `search_exhibits({ query?, year?, wing? })` — recherche dans les 41 Terres et les ailes Namib/Surfrider.
2. `generate_guided_tour({ theme, maxStops? })` — génère un parcours thématique multi-ailes.
3. `get_year_events({ year })` — retourne les 3 Grands Événements d'une année (`2006–2046`) avec faits clés et sources.
4. `search_events({ query?, category? })` — recherche plein texte et par catégorie dans les 123 événements.
5. `compare_years({ a, b })` — compare les événements de deux années.
6. `propose_exhibit({ year, wing, title, summary, confirmSubmission })` — outil d'action (écriture MongoDB Atlas) avec porte de confirmation obligatoire (`confirmSubmission: true`) et protection XSS/prompt-injection.

---

## 2. Architecture P2P — `Débranchez le serveur!` (AXOPEN)

- **Transport P2P (`trystero/nostr` dans `src/lib/p2p.ts`) :** Les positions 3D des avatars (`pose`), les notes de salle / relevés Surfrider (`note`) et les duels Casino (`bluff`) circulent **directement de navigateur à navigateur en WebRTC DataChannel**.
- **Local-First (`idb-keyval` dans `src/lib/idb.ts`) :** Le passeport (41 Terres), les favoris, l'historique d'audit et les jetons sont persistés localement dans **IndexedDB**.
- **Rôle minimal du backend :** Hébergement statique/serverless Next.js à **0 €** ; les relais Nostr publics (`relay.damus.io`, `nos.lol`, `relay.snort.social`) servent uniquement à la découverte WebRTC (signaling), jamais au transit des données utilisateur.
- **Limites assumées :** Persistance liée au navigateur local si aucun pair ne reste connecté ; modération décentralisée côté client ; certains pare-feux d'entreprise restrictifs sans serveur TURN dédié.

---

## 3. All in sur l'UX — Références Casino & Easter Eggs (CGI)

- **Accès :** Bouton **« Casino 3D »** dans la barre supérieure ou dans le dock de chaque galerie 3D.
- **Mécaniques sans argent réel :** Roulette Temporelle Européenne 3D (`CasinoLounge3D.tsx`) + Cartes 3D & Bluff IA (Groq `llama-3.3-70b-versatile` via `/api/curator` mode `bluff` + fallback local) permettant de débloquer la **Chambre VIP 2046**.
- **Easter Eggs (+1 pt) :**
  1. Page `404` thématisée *« Chambre Perdue dans le Temps »* ([`src/app/not-found.tsx`](src/app/not-found.tsx) — ex. `/route-invalide`, offre **+10 Chrono-Tokens**).
  2. Effets sonores WebAudio (`playChip`, `playWin` dans `src/lib/audio.ts`).
  3. Cartes 3D recto-verso animées + Duel **« Défier P2P »** WebRTC en direct.

---

## 4. Bug dans la matrice — Les 3 Anomalies Plantées (CESI)

> **Spoiler :** Explorez d'abord les salles `2018` (Aile Namib), `2026` et `2035` sur https://overfitted-sandy.vercel.app avant d'ouvrir le détail ci-dessous.

<details>
<summary>Voir la description détaillée des 3 anomalies plantées (<code>src/data/glitches.json</code>)</summary>

1. **2035 (`ex-2035-desal` — Grande Galerie) :** *Anachronisme temporel* — la plaque de 2035 cite des *« traités océaniques ratifiés en 2041 »*, son tableau mural est retourné à 180° et le piédestal scintille en rouge.
2. **2018 (`ex-2018-rover` — Aile II Namib) :** *Plan 3D inversé* — la sculpture du rover `QrX16` tourne à l'envers (`inverted-blueprint`) et indique `N 23°27'` au lieu de `S 23°27'`.
3. **2026 (`ex-2026-prompt` — Grande Galerie) :** *Contradiction mémorielle* — la fiche affirme `0 serveur central utilisé` (P2P), alors que l'indice corrompu évoque un datacenter lunaire en 2026.

</details>

---

## 5. Éco-conception & Accessibilité

- **Mode Éco GPU :** Désactive ombres dynamiques, anti-aliasing et post-processing Bloom en 1 clic depuis la barre supérieure.
- **Mode 2D Accessible (`Fallback2DView.tsx`) :** Accès complet aux 41 Terres, images NASA/Wikipédia et Casino sans WebGL.
- **Sous-titres & Clavier :** Navigation `ZQSD / WASD / Flèches`, visionneuse plein écran pilotable au clavier, et sous-titres synchronisés pour **Prof. Chronos**.

---

## Démarrage local

```bash
git clone https://github.com/dj-555/overfitted.git && cd overfitted
cp .env.example .env.local
npm install --legacy-peer-deps
npm run verify:history && npm run verify:media
npm run build && npm run start
```
