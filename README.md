# ChronoMusée 2046 — Le Musée des Réussites de l'Humanité (2006–2046)

> **La Nuit de l'Info 2026 (20e édition)** · **Stack 0 €** : Next.js App Router + Three.js / React Three Fiber (GLSL Gargantua) + Trystero WebRTC + IndexedDB + Groq Llama 3.3 + Streamable HTTP MCP (`/api/mcp`).

---

## Concept & Architecture
En orbite autour du trou noir **Gargantua**, **ChronoMusée 2046** permet d'explorer **41 chambres temporelles (2006–2046)** ainsi que les **2 ailes rétrospectives** de la 20e édition :
- **Aile Principale (Sujet 1 · 2026) :** *Le Musée des Réussites de l'Humanité* (`2006–2046`) + Chambre VIP `2046`.
- **Aile II (Sujet 2 · 2018) :** *Salle des Explorateurs Extrêmes* (*Stéphane Lévin / Seul dans le Namib* — survie, télémétrie, rover `QrX16`).
- **Aile III (Sujet 3 · 2020) :** *Salle Océan & Surfeurs Citoyens* (*Surfrider Foundation* — houle/marée, exposition, science participative).

---

## Intégration des 5 Défis

| Défi | Implémentation dans l'app | Accès rapide |
| :--- | :--- | :--- |
| **1. All in sur l'UX (CGI)** | *Le Casino des Époques* : Roulette Temporelle, Cartes Mystères, Bluff IA & Easter Egg `404` | Bouton **Casino des Époques** / `/route-invalide` |
| **2. IA qu'à demander 🙋** | Serveur MCP Streamable HTTP (`search_exhibits`, `generate_guided_tour`, `propose_exhibit`) | `GET/POST /api/mcp` |
| **3. Débranchez le serveur! (AXOPEN)** | Avatars 3D et notes partagées en direct via **Trystero (WebRTC)** + **IndexedDB** (`0` serveur relais) | Badge **P2P** + notes en salle |
| **4. Data Detective (BGH)** | Inspecteur **Vérifier ce chiffre**, formule exacte, rejeu d'anomalies Avant/Après, audit persisté | Bouton **Vérifier ce chiffre** |
| **5. Bug dans la matrice (CESI)** | 3 incohérences volontaires (`2035`, `2018`, `2026`) + bouton **Signaler une anomalie** & journal | Badge **⚠ 0/3** + Fiches artefacts |

---

## Configuration MCP (Claude Desktop / Cursor) — 1 Page

Le serveur MCP est exposé en HTTP standard sur `/api/mcp` avec validation **Zod** et protection anti-injection :

```json
{
  "mcpServers": {
    "chronomusee-2046": {
      "url": "https://VOTRE-URL-VERCEL.vercel.app/api/mcp"
    }
  }
}
```

### Outils disponibles
1. `search_exhibits({ query?, year?, wing? })` — recherche dans le catalogue `2006–2046`.
2. `generate_guided_tour({ theme, maxStops? })` — génère un parcours thématique sur les 3 ailes.
3. `propose_exhibit({ year, wing, title, summary, confirmSubmission })` — soumet un nouvel artefact avec étape de confirmation (`confirmSubmission: true`) et filtrage XSS/prompt-injection.

---

## Bug dans la matrice — Les 3 Anomalies Plantées
1. **2035 (`ex-2035-desal`) :** Anachronisme temporel — la plaque de 2035 cite des traités océaniques ratifiés en 2041.
2. **2018 (`ex-2018-rover`) :** Plan 3D inversé — le rover `QrX16` tourne à l'envers avec des coordonnées `N 23°` au lieu de `S 23°` (Namib).
3. **2026 (`ex-2026-prompt`) :** Contradiction IA — la fiche annonce `0 serveur central`, tandis que l'indice corrompu évoque un datacenter lunaire.

---

## Démarrage local

```bash
cp .env.example .env.local
npm install
npm run dev
```
