// Usage: node scripts/generate-deliverables-pdfs.mjs
// Renders 6 editorial A4 PDFs in deliverables/pdf/ using Microsoft Edge Headless
// with base64-embedded real screenshots from deliverables/screenshots/.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const shotsDir = path.join(root, 'deliverables', 'screenshots');
const pdfDir = path.join(root, 'deliverables', 'pdf');
const htmlDir = path.join(root, 'deliverables', 'html-tmp');
const edgeProfile = path.join(root, 'deliverables', 'edge-tmp');

fs.mkdirSync(pdfDir, { recursive: true });
fs.mkdirSync(htmlDir, { recursive: true });
fs.mkdirSync(edgeProfile, { recursive: true });

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

function imgDataUri(filename) {
  const buf = fs.readFileSync(path.join(shotsDir, filename));
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

const IMG_GALAXY = imgDataUri('01-galaxie-gargantua.jpg');
const IMG_GALLERY = imgDataUri('02-galerie-3d-terre-2030.jpg');
const IMG_PROF = imgDataUri('03-prof-chronos-carte-3d.jpg');
const IMG_ROULETTE = imgDataUri('04-casino-roulette-3d.jpg');
const IMG_CARDS = imgDataUri('05-casino-cartes-bluff-ia.jpg');

function figure(src, caption) {
  return `<figure class="shot">
    <img src="${src}" alt="${caption}" />
    <figcaption>${caption}</figcaption>
  </figure>`;
}

function wrapHtml({ badge, title, subtitle, metaLeft, body }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  @page { size: A4; margin: 14mm 14mm 15mm 14mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', 'Poppins', system-ui, sans-serif;
    color: #1c1613;
    background: #ffffff;
    margin: 0;
    line-height: 1.48;
    font-size: 10.2pt;
  }
  .header {
    border: 2px solid #b48a3e;
    border-radius: 14px;
    background: linear-gradient(135deg, #fdfbf7 0%, #f4ede0 100%);
    padding: 16px 20px;
    margin-bottom: 14px;
  }
  .eyebrow {
    font-family: Consolas, monospace;
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8a621c;
    margin-bottom: 4px;
  }
  h1 {
    margin: 0 0 4px 0;
    font-size: 18pt;
    color: #191410;
    line-height: 1.18;
  }
  .subtitle {
    margin: 0 0 10px 0;
    font-size: 10pt;
    color: #5c4522;
    font-weight: 500;
  }
  .meta-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    border-top: 1px solid rgba(180, 138, 62, 0.35);
    padding-top: 8px;
    font-size: 8.5pt;
    color: #3a2e24;
  }
  .meta-bar a { color: #7f1d1d; font-weight: 700; text-decoration: none; }
  h2 {
    font-size: 12pt;
    color: #7f1d1d;
    border-bottom: 1.5px solid #e5d5b5;
    padding-bottom: 3px;
    margin: 14px 0 8px 0;
  }
  p { margin: 0 0 7px 0; }
  ul, ol { margin: 4px 0 9px 18px; padding: 0; }
  li { margin-bottom: 3.5px; }
  code {
    font-family: Consolas, monospace;
    font-size: 8.8pt;
    background: #f3ece0;
    padding: 1px 4px;
    border-radius: 4px;
    color: #6e4b13;
  }
  pre {
    background: #1c1613;
    color: #fef3c7;
    padding: 10px 12px;
    border-radius: 10px;
    font-family: Consolas, monospace;
    font-size: 8.5pt;
    overflow-x: auto;
    margin: 6px 0 10px 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0 10px 0;
    font-size: 9pt;
  }
  th, td {
    border: 1px solid #d6c3a1;
    padding: 6px 8px;
    text-align: left;
    vertical-align: top;
  }
  th {
    background: #f4ede0;
    color: #5c4522;
    font-weight: 700;
  }
  .callout {
    border-left: 4px solid #b48a3e;
    background: #faf5eb;
    padding: 9px 12px;
    border-radius: 0 10px 10px 0;
    margin: 8px 0 10px 0;
    font-size: 9.4pt;
  }
  .warn {
    border-left: 4px solid #991b1b;
    background: #fdf2f2;
    padding: 9px 12px;
    border-radius: 0 10px 10px 0;
    margin: 8px 0 10px 0;
    font-size: 9.4pt;
    color: #691414;
  }
  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 8px 0;
  }
  figure.shot {
    margin: 6px 0 10px 0;
    border: 1.5px solid #c59b45;
    border-radius: 10px;
    overflow: hidden;
    background: #f7f1e5;
    page-break-inside: avoid;
  }
  figure.shot img {
    display: block;
    width: 100%;
    height: auto;
  }
  figure.shot figcaption {
    padding: 5px 9px;
    font-size: 8.2pt;
    font-weight: 600;
    color: #5c4522;
    border-top: 1px solid rgba(180, 138, 62, 0.35);
  }
  .footer {
    margin-top: 12px;
    padding-top: 6px;
    border-top: 1px solid #e5d5b5;
    font-size: 8pt;
    color: #6b5b4b;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>
  <div class="header">
    <div class="eyebrow">LA NUIT DE L'INFO 2026 (20e ÉDITION) · ${badge}</div>
    <h1>${title}</h1>
    <p class="subtitle">${subtitle}</p>
    <div class="meta-bar">
      <span><strong>Chef d'équipe :</strong> Mohamed Dhia Ben Aouiene</span>
      <span><strong>Site en ligne :</strong> <a href="https://overfitted-sandy.vercel.app">https://overfitted-sandy.vercel.app</a></span>
      <span><strong>GitHub :</strong> <a href="https://github.com/dj-555/overfitted">github.com/dj-555/overfitted</a></span>
      ${metaLeft ? `<span>${metaLeft}</span>` : ''}
    </div>
  </div>
  ${body}
  <div class="footer">
    <span>ChronoMusée 2046 — Équipe Overfitted</span>
    <span>Stack 0 € : Next.js 15 · React Three Fiber · Trystero WebRTC · Groq · MCP</span>
  </div>
</body>
</html>`;
}

const DOCS = [
  {
    file: '01-Sujet-National-Musee-2026.pdf',
    badge: 'SUJET NATIONAL (SUJET 1 · 2026)',
    title: 'ChronoMusée 2046 — Le Musée des Réussites de l’Humanité (2006–2046)',
    subtitle:
      'Musée spatial 3D interactif en orbite autour de Gargantua, intégrant le Sujet 2026 ainsi que les ailes 2018 (Namib) et 2020 (Surfrider).',
    metaLeft: '<strong>Chronologie :</strong> 41 Terres · 123 Événements',
    body: `
      <h2>1. Concept & Scénario</h2>
      <p>De retour d'un voyage en <strong>2046</strong> après avoir saisi un prompt obscur, le visiteur reconstruit le <strong>Musée des Réussites de l'Humanité (2006–2046)</strong> en orbite autour du trou noir Gargantua. Chaque année correspond à une planète-musée visitable à pied en 3D, complétée par deux ailes rétrospectives (<strong>Aile II · Explorateurs Namib 2018</strong> et <strong>Aile III · Océan Surfrider 2020</strong>).</p>
      <div class="grid-2">
        ${figure(IMG_GALAXY, 'Hub Galactique Gargantua — 41 Terres-Musées (2006–2046) + Ailes II & III.')}
        ${figure(IMG_GALLERY, 'Galerie 3D Terre-2030 — 3 tableaux dorés séparés, verrière étoilée & Prof. Chronos.')}
      </div>
      <h2>2. Architecture & Fonctionnalités Clés</h2>
      <ul>
        <li><strong>123 Grands Événements (3 par année, 2006–2046) :</strong> Trois catégories distinctes par année, validés par schéma Zod (<code>src/types/history.ts</code>), avec récits en 3 paragraphes, faits clés chiffrés, sources vérifiées (<code>docs/history-sources.md</code>) et étiquetage strict <code>ARCHIVE RÉELLE</code> vs <code>PROJECTION 2046</code>.</li>
        <li><strong>369 Photographies Référencées :</strong> Collectées et vérifiées via <code>scripts/build-history-media.mjs</code> et <code>npm run verify:media</code> (crédit, licence, source officielle + visionneuse plein écran <code>ImageLightboxModal</code>).</li>
        <li><strong>Prof. Chronos (Guide 3D Parlant) :</strong> Avatar 3D articulé (<code>CuratorTeacher3D.tsx</code>) avec synchronisation labiale, clignement des yeux et baguette de direction. Se présente lorsqu'on clique sur lui sans événement actif, et lit/explique l'événement sélectionné.</li>
        <li><strong>Chronique 2006–2046 (<code>/chronique</code>) :</strong> Frise éditoriale filtrable par catégorie/recherche avec favoris et progression sauvegardés en IndexedDB.</li>
        <li><strong>Accessibilité & Éco-conception :</strong> Mode <strong>2D Accessible</strong> sans WebGL (<code>Fallback2DView.tsx</code>), Mode <strong>Éco GPU</strong>, navigation clavier et sous-titres en direct.</li>
      </ul>
      ${figure(IMG_PROF, 'Fiche curatorial 3D Prof. Chronos — Carte albâtre & or avec narration vocale en direct.')}
    `,
  },
  {
    file: '02-Defi-CGI-All-In-UX.pdf',
    badge: 'DÉFI CGI — ALL IN SUR L’EXPÉRIENCE UTILISATEUR',
    title: 'Le Casino des Époques — Roulette 3D, Cartes & Bluff IA',
    subtitle:
      'Mécaniques de casino détournées sans argent réel pour explorer la chronologie 2006–2046 et déverrouiller la Chambre VIP 2046.',
    metaLeft: '<strong>Contact Jury :</strong> defiCGI.nuitdelinfo@gmail.com',
    body: `
      <h2>1. Où trouver la fonctionnalité et comment l’utiliser</h2>
      <ol>
        <li>Ouvrez <a href="https://overfitted-sandy.vercel.app">https://overfitted-sandy.vercel.app</a> et cliquez sur <strong>« Casino 3D »</strong> dans la barre de navigation supérieure (ou dans le dock en bas de n'importe quelle galerie 3D).</li>
        <li><strong>Onglet 1 — Roulette Européenne 3D (<code>CasinoLounge3D.tsx</code>) :</strong> Cliquez sur <strong>« Lancer la Bille »</strong>. La bille d'ivoire physique rebondit sur un cylindre à 45 poches (<code>2006–2046 + Namib + Océan + 2046 VIP</code>) et vous propulse directement dans la galerie 3D de l'époque tirée au sort.</li>
        <li><strong>Onglet 2 — Cartes 3D &amp; Bluff IA :</strong> Une carte 3D s'élève sur le tapis vert. Décidez s'il s'agit d'une <strong>« Vraie Archive »</strong> ou d'une <strong>« Hallucination IA »</strong>. Enchaînez <strong>3 bonnes réponses</strong> (ou décrochez le Jackpot Roulette) pour déverrouiller l'<strong>Archive Quantique VIP 2046</strong>.</li>
      </ol>
      <div class="grid-2">
        ${figure(IMG_ROULETTE, 'Roulette Temporelle 3D (41 Terres + Namib + Océan) avec bille physique.')}
        ${figure(IMG_CARDS, 'Cartes 3D & Bluff IA — Indice IA, Défi P2P et choix Vraie Archive / Hallucination.')}
      </div>
      <h2>2. Mécanique Casino, Valeur Ajoutée &amp; Rôle de l’IA</h2>
      <ul>
        <li><strong>Valeur ajoutée :</strong> Transforme la découverte historique en jeu d'esprit critique (distinguer une vraie percée scientifique d'une hallucination plausible) tout en servant de téléporteur ludique vers les 41 époques. Aucun argent réel : uniquement des <strong>Chrono-Tokens (🪙)</strong> gratuits gagnés en explorant (+10 🪙 par artefact).</li>
        <li><strong>Composante IA (<code>/api/curator</code> mode <code>bluff</code>) :</strong> Utilise <strong>Groq <code>llama-3.3-70b-versatile</code></strong> (avec repli déterministe local hors-ligne) pour générer un indice rhétorique ambigu sans jamais révéler si la carte est vraie ou fausse.</li>
      </ul>
      <h2>3. Liste complète des références Casino &amp; Easter Eggs (+1 pt)</h2>
      <table>
        <thead><tr><th>Référence / Easter Egg</th><th>Emplacement dans le code</th><th>Effet / Accès</th></tr></thead>
        <tbody>
          <tr><td><strong>Page 404 « Chambre Perdue dans le Temps »</strong></td><td><code>src/app/not-found.tsx</code></td><td>Visiter <code>/route-invalide</code> offre un jeton perdu (<strong>+10 Chrono-Tokens</strong>)</td></tr>
          <tr><td><strong>Sons Casino WebAudio</strong></td><td><code>src/lib/audio.ts</code></td><td><code>playChip()</code> (clic jeton) &amp; <code>playWin()</code> (arpège victoire)</td></tr>
          <tr><td><strong>Cartes 3D animées recto-verso</strong></td><td><code>src/components/3d/CasinoLounge3D.tsx</code></td><td>Rotation et retournement fluide sur tapis de feutre vert</td></tr>
          <tr><td><strong>Duel P2P Bluff en direct</strong></td><td><code>src/lib/p2p.ts</code> (<code>sendBluff</code>)</td><td>Bouton <strong>« Défier P2P »</strong> envoyant la carte aux autres visiteurs WebRTC</td></tr>
          <tr><td><strong>Déblocage Chambre VIP 2046</strong></td><td><code>src/store/useMuseumStore.ts</code></td><td>Série de 3 victoires ou case Jackpot <code>2046</code> sur la roulette</td></tr>
        </tbody>
      </table>
      <h2>4. Lancement local</h2>
      <pre>git clone https://github.com/dj-555/overfitted.git &amp;&amp; cd overfitted
npm install --legacy-peer-deps &amp;&amp; npm run build &amp;&amp; npm run start</pre>
    `,
  },
  {
    file: '03-Defi-CESI-Bug-Dans-La-Matrice.pdf',
    badge: 'DÉFI CESI SAINT-NAZAIRE — BUG DANS LA MATRICE',
    title: 'Journal des Anomalies Temporelles (3 Incohérences Plantées)',
    subtitle:
      'Des souvenirs de 2046 s’effritent : 3 anomalies discrètes mais identifiables intégrées à l’enquête du ChronoMusée.',
    metaLeft: '<strong>Contact Jury :</strong> jgallet@cesi.fr',
    body: `
      <div class="warn">
        <strong>Note aux évaluateurs :</strong> Ce document détaille la solution exacte des 3 anomalies plantées. Pour préserver l'effet de découverte sur <a href="https://overfitted-sandy.vercel.app">https://overfitted-sandy.vercel.app</a>, nous vous invitons à explorer d'abord les salles <strong>2018 (Aile Namib)</strong>, <strong>2026</strong> et <strong>2035</strong> !
      </div>
      <h2>1. Présentation &amp; Intention Narrative</h2>
      <p>Dans ChronoMusée 2046, le narrateur revient de 2046 avec des <strong>souvenirs instables</strong>. Plutôt que de piéger gratuitement le visiteur, <strong>3 incohérences volontaires</strong> traduisent cette mémoire fragmentée. L'utilisateur peut ouvrir le journal via <strong>« Anomalies 0/3 »</strong> dans la barre supérieure et cliquer sur <strong>« Signaler une anomalie »</strong> dans la fiche de l'artefact (+25 🪙 par détection).</p>
      <h2>2. Description détaillée des 3 incohérences (<code>src/data/glitches.json</code>)</h2>
      <table>
        <thead><tr><th># &amp; ID</th><th>Emplacement exact</th><th>Incohérence &amp; Indices</th><th>Intention narrative</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>1. <code>glitch-2035-anachronism</code></strong></td>
            <td>Grande Galerie · <strong>Terre-2035</strong> (<code>ex-2035-desal</code>, tableau &amp; piédestal 1)</td>
            <td>Le texte de 2035 cite des <em>« traités océaniques ratifiés en <strong>2041</strong> »</em> (impossible en 2035) ; le tableau mural est retourné à 180° et le piédestal scintille en rouge.</td>
            <td>Anachronisme temporel : un souvenir futur de 2041 a contaminé l'archive de 2035.</td>
          </tr>
          <tr>
            <td><strong>2. <code>glitch-2018-mirror</code></strong></td>
            <td>Aile II · <strong>Namib 2018</strong> (<code>ex-2018-rover</code>, Mule Autonome QrX16)</td>
            <td>La sculpture 3D tourne à l'envers (<code>inverted-blueprint</code>) et la plaque affiche des coordonnées <strong><code>N 23°27'</code></strong> au lieu de <strong><code>S 23°27'</code></strong> pour le désert du Namib.</td>
            <td>Inversion spatiale miroir testant le sens géographique de l'explorateur.</td>
          </tr>
          <tr>
            <td><strong>3. <code>glitch-2026-contradiction</code></strong></td>
            <td>Grande Galerie · <strong>Terre-2026</strong> (<code>ex-2026-prompt</code>, Le Prompt Obscur)</td>
            <td>La fiche affirme <em>« 0 serveur central utilisé »</em> (P2P), tandis que l'indice corrompu prétend qu'il est <em>« hébergé sur un datacenter lunaire en 2026 »</em>.</td>
            <td>Contradiction directe entre l'architecture réelle (AXOPEN P2P) et une hallucination mémorielle.</td>
          </tr>
        </tbody>
      </table>
      ${figure(IMG_GALLERY, 'Vue intérieure de la galerie 3D où les visiteurs inspectent tableaux, piédestaux et indices.')}
    `,
  },
  {
    file: '04-Defi-AXOPEN-P2P.pdf',
    badge: 'DÉFI AXOPEN — DÉBRANCHEZ LE SERVEUR !',
    title: 'Architecture Peer-to-Peer WebRTC & Local-First IndexedDB',
    subtitle:
      'Collaboration en temps réel entre navigateurs (avatars 3D, notes de salle, relevés Surfrider et duels Bluff) sans serveur relais.',
    metaLeft: '<strong>Code :</strong> <code>src/lib/p2p.ts</code> · <code>src/lib/idb.ts</code>',
    body: `
      <h2>1. Choix Techniques P2P &amp; Local-First</h2>
      <ul>
        <li><strong>Transport P2P (<code>trystero/nostr</code> dans <code>src/lib/p2p.ts</code>) :</strong> Établit des canaux <strong>WebRTC DataChannel</strong> directs entre navigateurs dans chaque salle (<code>cm2046-year-&lt;YEAR&gt;</code>, <code>wing-explorer</code>, <code>wing-ocean</code>).</li>
        <li><strong>Stockage Local-First (<code>idb-keyval</code> dans <code>src/lib/idb.ts</code>) :</strong> Chaque visiteur conserve localement son passeport (41 Terres), ses favoris, ses notes de salle, ses décisions Data Detective, ses signalements d'anomalies et ses Chrono-Tokens.</li>
      </ul>
      <h2>2. Flux strictement P2P vs. Infrastructure Minimale</h2>
      <table>
        <thead><tr><th>Donnée échangée</th><th>Chemin réseau</th><th>Serveur applicatif impliqué ?</th></tr></thead>
        <tbody>
          <tr><td>Positions 3D des avatars (<code>pose</code>)</td><td>Navigateur ↔ Navigateur (WebRTC)</td><td><strong>Non (0 %)</strong> — stocké hors React dans <code>livePeerPoses</code></td></tr>
          <tr><td>Notes de salle &amp; relevés Surfrider (<code>note</code>)</td><td>Navigateur ↔ Navigateur (WebRTC)</td><td><strong>Non (0 %)</strong> — persisté en IndexedDB</td></tr>
          <tr><td>Duels Casino « Défier P2P » (<code>bluff</code>)</td><td>Navigateur ↔ Navigateur (WebRTC)</td><td><strong>Non (0 %)</strong></td></tr>
          <tr><td>Découverte des pairs (signaling)</td><td>Relais Nostr publics gratuits (<code>damus.io</code>, <code>nos.lol</code>, <code>snort.social</code>)</td><td>Signalisation WebRTC uniquement (aucun relayage de contenu)</td></tr>
        </tbody>
      </table>
      <h2>3. Économies d’infrastructure &amp; Limites honnêtes</h2>
      <ul>
        <li><strong>Coût serveur = 0 € :</strong> Aucun serveur WebSocket/Socket.io ni base temps réel à maintenir ou payer, même si le nombre de visiteurs augmente.</li>
        <li><strong>Limites identifiées :</strong> Persistance liée au navigateur local si tous les pairs quittent la salle ; modération décentralisée reposant sur le filtrage côté client ; traversée NAT rarement bloquée sur certains réseaux d'entreprise sans TURN dédié.</li>
      </ul>
      ${figure(IMG_GALLERY, 'Barre de notes P2P en direct en bas de la galerie 3D (synchronisation sans serveur).')}
    `,
  },
  {
    file: '05-Defi-MCP-IA-Qua-Demander.pdf',
    badge: 'DÉFI CYBERG — IA QU’À DEMANDER (MCP)',
    title: 'Serveur MCP Streamable HTTP — ChronoMusée 2046',
    subtitle:
      'Permet à Claude, Cursor, ChatGPT ou Copilot d’explorer les 41 Terres, comparer des époques et proposer de nouvelles expositions.',
    metaLeft: '<strong>Endpoint :</strong> <code>https://overfitted-sandy.vercel.app/api/mcp</code>',
    body: `
      <h2>1. Configuration 1-Page (Claude Desktop / Cursor / VS Code)</h2>
      <p>Le serveur implémente <code>@modelcontextprotocol/sdk</code> avec <code>WebStandardStreamableHTTPServerTransport</code> sur <code>/api/mcp</code> (vérifiable via <code>GET /api/mcp</code>).</p>
      <pre>{
  "mcpServers": {
    "chronomusee-2046": {
      "url": "https://overfitted-sandy.vercel.app/api/mcp"
    }
  }
}</pre>
      <h2>2. Les 6 Outils MCP Exposés (<code>src/app/api/mcp/route.ts</code>)</h2>
      <table>
        <thead><tr><th>Outil MCP</th><th>Type</th><th>Description &amp; Paramètres</th></tr></thead>
        <tbody>
          <tr><td><code>search_exhibits</code></td><td>Lecture</td><td>Recherche dans les 41 Terres et les ailes Namib/Surfrider (<code>query?</code>, <code>year?</code>, <code>wing?</code>).</td></tr>
          <tr><td><code>generate_guided_tour</code></td><td>Lecture</td><td>Construit un parcours thématique multi-ailes (<code>theme</code>, <code>maxStops</code>).</td></tr>
          <tr><td><code>get_year_events</code></td><td>Lecture</td><td>Retourne les 3 Grands Événements d'une année (<code>year: 2006..2046</code>) avec faits clés &amp; sources.</td></tr>
          <tr><td><code>search_events</code></td><td>Lecture</td><td>Recherche plein texte et par catégorie parmi les 123 événements historiques.</td></tr>
          <tr><td><code>compare_years</code></td><td>Lecture</td><td>Compare deux années (<code>a</code>, <code>b</code>) sur leurs 3 événements respectifs.</td></tr>
          <tr><td><code>propose_exhibit</code></td><td><strong>Action (Écriture)</strong></td><td>Soumet une nouvelle invention au musée avec validation Zod et persistance MongoDB Atlas.</td></tr>
        </tbody>
      </table>
      <h2>3. Sécurité &amp; Exemples de Prompts</h2>
      <ul>
        <li><strong>Validation stricte Zod :</strong> <code>ProposeExhibitSchema</code> borne l'année (<code>2006–2046</code>), l'aile et les longueurs de texte.</li>
        <li><strong>Porte de confirmation :</strong> <code>propose_exhibit</code> exige <code>confirmSubmission: true</code> avant toute écriture.</li>
        <li><strong>Protection XSS &amp; Prompt Injection :</strong> <code>sanitizeUserText()</code> (<code>src/lib/sanitize.ts</code>) supprime les balises HTML et bloque les motifs d'injection.</li>
      </ul>
      <p><strong>Exemples à tester :</strong> <em>« Compare 2018 et 2042 dans ChronoMusée »</em> · <em>« Propose une exposition pour 2034 sur l'océan et confirme la soumission »</em>.</p>
    `,
  },
  {
    file: '06-Defi-BGH-Data-Detective.pdf',
    badge: 'DÉFI BGH EXPERTS & CONSEILS — DATA DETECTIVE',
    title: 'Audit & Traçabilité de l’Impact Global',
    subtitle:
      'Vérification déterministe des chiffres du musée, rejeu d’anomalies Avant/Après et journal d’audit persisté.',
    metaLeft: '<strong>Code :</strong> <code>src/lib/metrics.ts</code> · <code>DataDetectiveModal.tsx</code>',
    body: `
      <h2>1. Accès &amp; Formule Déterministe Exacte</h2>
      <p>Cliquez sur <strong>« AUDIT »</strong> dans la barre de navigation supérieure (ou sur le score d'impact dans les salles 3D) pour ouvrir l'inspecteur <strong>Data Detective</strong>.</p>
      <div class="callout">
        <strong>Formule exacte (<code>computeGlobalImpact</code> dans <code>src/lib/metrics.ts</code>) :</strong><br/>
        <code>Impact Global = Σ round(impactScore × eraMultiplier)</code> avec <code>×1.0</code> (2006–2015), <code>×1.25</code> (2016–2026) et <code>×1.5</code> (2027–2046).
      </div>
      <h2>2. Rejeu d’Anomalies Avant / Après (<code>src/data/detective-anomalies.json</code>)</h2>
      <table>
        <thead><tr><th>Anomalie simulable</th><th>Effet sur les données</th><th>Action &amp; Traçabilité</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>Doublon Fusion 2038</strong> (<code>anom-fusion-2038-dup</code>)</td>
            <td>Duplique l'entrée <code>ex-2038-tokamak</code> (9 700 × 1.5), gonflant le total de <strong>+14 550 pts</strong>.</td>
            <td>Comparer la référence saine vs l'état corrompu, saisir une justification et cliquer <strong>« Accepter la correction (+20 🪙) »</strong>.</td>
          </tr>
          <tr>
            <td><strong>Perte Télémétrie Surfrider 2020</strong> (<code>anom-ocean-2020-null</code>)</td>
            <td>Écrase <code>ex-2020-surfrider</code> à <code>0 pt</code> au lieu de <code>7 200 × 1.25 = 9 000 pts</code>.</td>
            <td>Décision enregistrée en IndexedDB + bouton <strong>« Inspecter en Salle 3D → »</strong> pour téléporter dans la salle concernée.</td>
          </tr>
        </tbody>
      </table>
      ${figure(IMG_GALAXY, 'Bouton « Vérifier ce chiffre · Audit Data Detective » accessible en permanence depuis la barre inférieure et supérieure.')}
    `,
  },
];

for (const doc of DOCS) {
  const htmlPath = path.join(htmlDir, doc.file.replace(/\.pdf$/, '.html'));
  const pdfPath = path.join(pdfDir, doc.file);
  fs.writeFileSync(htmlPath, wrapHtml(doc), 'utf8');

  execFileSync(
    EDGE,
    [
      '--headless',
      '--disable-gpu',
      `--user-data-dir=${edgeProfile}`,
      '--no-pdf-header-footer',
      `--print-to-pdf=${pdfPath}`,
      `file:///${htmlPath.replace(/\\/g, '/')}`,
    ],
    { stdio: 'pipe', timeout: 20000 }
  );
  const sizeKb = (fs.statSync(pdfPath).size / 1024).toFixed(1);
  console.log(`✓ Generated ${doc.file} (${sizeKb} KB)`);
}

fs.rmSync(htmlDir, { recursive: true, force: true });
fs.rmSync(edgeProfile, { recursive: true, force: true });
