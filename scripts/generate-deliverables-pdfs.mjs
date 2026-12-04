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
  .flow {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    margin: 6px 0 10px 0;
  }
  .flow-step {
    flex: 1 1 110px;
    border: 1.5px solid #c59b45;
    background: #fdfaf3;
    border-radius: 8px;
    padding: 6px 8px;
    font-size: 8.4pt;
    line-height: 1.35;
  }
  .flow-step strong {
    display: block;
    color: #7f1d1d;
    font-size: 8.5pt;
    margin-bottom: 2px;
  }
  .flow-arrow {
    font-weight: 800;
    color: #b48a3e;
    font-size: 11pt;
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
    file: '00-Guide-Depot-Et-Emails.pdf',
    badge: 'GUIDE DE DÉPÔT & EMAILS OFFICIELS',
    title: 'Guide Complet de Dépôt — Site nuitdelinfo.com & Emails Partenaires',
    subtitle:
      'Tableau récapitulatif des 6 dépôts, adresses email, objets, contenus prêts à copier-coller et pièces jointes PDF.',
    metaLeft: '<strong>Équipe :</strong> Overfitted · 6 PDF prêts',
    body: `
      <h2>1. Tableau Récapitulatif : Où déposer chaque élément</h2>
      <table>
        <thead>
          <tr><th>Défi / Sujet</th><th>Où déposer</th><th>Destinataire / Champ</th><th>PDF à joindre</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Sujet National (Sujet 1 · 2026)</strong></td>
            <td>Site <code>nuitdelinfo.com</code> (Fiche Équipe)</td>
            <td>Sélectionner <strong>Sujet 1 — 2026</strong> + URL Live + GitHub</td>
            <td><code>01-Sujet-National-Musee-2026.pdf</code></td>
          </tr>
          <tr>
            <td><strong>CGI — All in sur l'UX</strong></td>
            <td><strong>Email</strong> + <code>nuitdelinfo.com</code></td>
            <td><code>defiCGI.nuitdelinfo@gmail.com</code></td>
            <td><code>02-Defi-CGI-All-In-UX.pdf</code></td>
          </tr>
          <tr>
            <td><strong>CESI — Bug dans la matrice</strong></td>
            <td><strong>Email</strong> + <code>nuitdelinfo.com</code></td>
            <td><code>jgallet@cesi.fr</code></td>
            <td><code>03-Defi-CESI-Bug-Dans-La-Matrice.pdf</code></td>
          </tr>
          <tr>
            <td><strong>AXOPEN — P2P Serverless</strong></td>
            <td><code>nuitdelinfo.com</code> (+ email si indiqué sur le défi)</td>
            <td>GitHub <code>README.md</code> + PDF</td>
            <td><code>04-Defi-AXOPEN-P2P.pdf</code></td>
          </tr>
          <tr>
            <td><strong>Cyberg — MCP « IA qu'à demander »</strong></td>
            <td><code>nuitdelinfo.com</code> (+ email si indiqué sur le défi)</td>
            <td>Endpoint : <code>https://overfitted-sandy.vercel.app/api/mcp</code></td>
            <td><code>05-Defi-MCP-IA-Qua-Demander.pdf</code></td>
          </tr>
          <tr>
            <td><strong>BGH — Data Detective</strong></td>
            <td><code>nuitdelinfo.com</code> (+ email si indiqué sur le défi)</td>
            <td>URL Live + GitHub <code>README.md</code> + PDF</td>
            <td><code>06-Defi-BGH-Data-Detective.pdf</code></td>
          </tr>
        </tbody>
      </table>

      <h2>2. Texte pour la Fiche Équipe (<code>nuitdelinfo.com</code>)</h2>
      <div class="callout">
        <strong>Liens à saisir :</strong> Site : <code>https://overfitted-sandy.vercel.app</code> · GitHub : <code>https://github.com/dj-555/overfitted</code> · MCP : <code>https://overfitted-sandy.vercel.app/api/mcp</code>
      </div>
      <pre>ChronoMusée 2046 est un musée spatial 3D (Three.js / React Three Fiber + Next.js) en orbite autour de Gargantua retraçant les réussites de l'humanité de 2006 à 2046 (123 événements documentés, 369 images vérifiées, guide 3D parlant Prof. Chronos, frise /chronique), enrichi des ailes rétrospectives 2018 (Namib) et 2020 (Surfrider).
Le projet intègre les 5 défis partenaires : Casino 3D &amp; Bluff IA (CGI), serveur MCP Streamable HTTP à 6 outils (/api/mcp), collaboration WebRTC P2P sans serveur + IndexedDB (AXOPEN), audit mathématique Data Detective (BGH), et 3 anomalies temporelles Bug dans la matrice (CESI).</pre>

      <h2>3. Email 1 — CGI (<code>defiCGI.nuitdelinfo@gmail.com</code>)</h2>
      <p><strong>Pièce jointe :</strong> <code>deliverables/pdf/02-Defi-CGI-All-In-UX.pdf</code><br/>
      <strong>Objet :</strong> <code>[Nuit de l'Info 2026] Rendu Défi CGI "All in sur l'UX" — ChronoMusée 2046 (Équipe Overfitted)</code></p>
      <pre>Bonjour l'équipe CGI,

Voici notre rendu pour le défi « All in sur l'expérience utilisateur » intégré à notre projet ChronoMusée 2046 (Sujet 1 — Le Musée des Réussites de l'Humanité, 2006–2046).

• Démo en ligne : https://overfitted-sandy.vercel.app
• Dépôt GitHub : https://github.com/dj-555/overfitted
• Chef d'équipe : Mohamed Dhia Ben Aouiene

1. Où trouver la fonctionnalité :
Cliquez sur « Casino 3D » dans la barre de navigation supérieure (ou dans le dock en bas de n'importe quelle galerie 3D).

2. Mécaniques Casino &amp; Valeur ajoutée (0 € réel) :
- Roulette Temporelle Européenne 3D (41 Terres 2006–2046 + Aile Namib 2018 + Aile Surfrider 2020 + Jackpot 2046 VIP) : téléporte et personnalise la visite.
- Cartes 3D &amp; Bluff IA (« Vraie Archive ou Hallucination IA ») : entraîne l'esprit critique avec des Chrono-Tokens gratuits et débloque la Chambre VIP 2046 après 3 victoires.

3. Intervention de l'IA &amp; Easter Eggs :
Route /api/curator (mode "bluff") propulsée par Groq (llama-3.3-70b-versatile) avec repli déterministe local. Easter eggs : Page 404 « Chambre Perdue dans le Temps » (+10 🪙), sons WebAudio, cartes 3D recto-verso et duels « Défier P2P » en WebRTC.

Vous trouverez en pièce jointe notre guide PDF détaillé avec captures d'écran.
Bonne évaluation ! — Mohamed Dhia Ben Aouiene &amp; l'équipe Overfitted</pre>

      <h2>4. Email 2 — CESI Saint-Nazaire (<code>jgallet@cesi.fr</code>)</h2>
      <p><strong>Pièce jointe :</strong> <code>deliverables/pdf/03-Defi-CESI-Bug-Dans-La-Matrice.pdf</code><br/>
      <strong>Objet :</strong> <code>[Nuit de l'Info 2026] Rendu Défi CESI "Bug dans la matrice" — ChronoMusée 2046</code></p>
      <pre>Bonjour,

Voici notre rendu pour le défi « Bug dans la matrice » intégré à ChronoMusée 2046.
• Site en ligne (à tester avant de lire le PDF pour préserver la découverte) : https://overfitted-sandy.vercel.app
• Dépôt GitHub : https://github.com/dj-555/overfitted
• Chef d'équipe : Mohamed Dhia Ben Aouiene

Nous avons intégré 3 incohérences discrètes mais identifiables liées au scénario (« souvenirs de 2046 qui s'effritent »), accompagnées d'un journal d'enquête (« Anomalies 0/3 ») et d'un bouton « Signaler une anomalie » sur chaque fiche d'artefact.
Le document PDF joint décrit l'emplacement, les indices et l'intention narrative des 3 anomalies.

Cordialement,
Mohamed Dhia Ben Aouiene &amp; l'équipe Overfitted</pre>

      <h2>5. Textes Prêts — AXOPEN, Cyberg (MCP) &amp; BGH (pour formulaire ou email)</h2>
      <table>
        <thead><tr><th>Organisation</th><th>Objet / Titre</th><th>Contenu prêt à copier + Pièce jointe</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>AXOPEN</strong><br/>(<code>04-Defi-AXOPEN-P2P.pdf</code>)</td>
            <td><code>[Ndi 2026] Rendu Défi AXOPEN P2P — ChronoMusée 2046</code></td>
            <td>Transport WebRTC navigateur-à-navigateur (<code>trystero/nostr</code>, canaux <code>pose</code>, <code>note</code>, <code>bluff</code>) + persistance locale IndexedDB (<code>idb-keyval</code>), 0 € de serveur WebSocket, limites documentées dans le PDF joint et le <code>README.md</code>.</td>
          </tr>
          <tr>
            <td><strong>Cyberg</strong><br/>(<code>05-Defi-MCP-IA-Qua-Demander.pdf</code>)</td>
            <td><code>[Ndi 2026] Rendu Défi Cyberg MCP — ChronoMusée 2046</code></td>
            <td>Serveur MCP Streamable HTTP live : <code>https://overfitted-sandy.vercel.app/api/mcp</code> exposant 6 outils (<code>search_exhibits</code>, <code>generate_guided_tour</code>, <code>get_year_events</code>, <code>search_events</code>, <code>compare_years</code>, <code>propose_exhibit</code>) sécurisés par Zod + <code>sanitizeUserText()</code>.</td>
          </tr>
          <tr>
            <td><strong>BGH Experts</strong><br/>(<code>06-Defi-BGH-Data-Detective.pdf</code>)</td>
            <td><code>[Ndi 2026] Rendu Défi BGH Data Detective — ChronoMusée 2046</code></td>
            <td>Inspecteur « AUDIT » en direct : formule <code>Σ round(impactScore × eraMultiplier)</code>, rejeu Avant/Après de 2 anomalies (<code>anom-fusion-2038-dup</code>, <code>anom-ocean-2020-null</code>), justification et journal persisté en IndexedDB.</td>
          </tr>
        </tbody>
      </table>
    `,
  },
  {
    file: '01-Sujet-National-Musee-2026.pdf',
    badge: 'SUJET NATIONAL (SUJET 1 · 2026)',
    title: 'ChronoMusée 2046 — Le Musée des Réussites de l’Humanité (2006–2046)',
    subtitle:
      'Musée spatial 3D interactif en orbite autour de Gargantua, intégrant le Sujet 2026 ainsi que les ailes 2018 (Namib) et 2020 (Surfrider).',
    metaLeft: '<strong>Chronologie :</strong> 41 Terres · 123 Événements · 369 Photos',
    body: `
      <h2>1. Ce que demande le Sujet National &amp; Notre Intégration</h2>
      <p>De retour d'un voyage en <strong>2046</strong> après un prompt obscur, le visiteur découvre et reconstruit le <strong>Musée des Réussites de l'Humanité (2006–2046)</strong>. Nous avons choisi le <strong>Sujet 1 (2026)</strong> et intégré les deux autres sujets historiques (<strong>2018 Explorateur Namib</strong> et <strong>2020 Surfeurs Surfrider</strong>) comme ailes permanentes reliées au hub spatial.</p>
      <table>
        <thead><tr><th>Exigence du Sujet 2026</th><th>Intégration concrète dans ChronoMusée 2046</th></tr></thead>
        <tbody>
          <tr><td><strong>Visites guidées</strong></td><td><strong>Prof. Chronos 3D</strong> (<code>CuratorTeacher3D.tsx</code>) + IA <code>/api/curator</code> : visites guidées interactives par année ou thème avec boutons de téléportation directe.</td></tr>
          <tr><td><strong>Salles thématiques (2006–2046)</strong></td><td><strong>41 Terres-Musées 3D</strong> en orbite autour de Gargantua, chacune avec sa galerie albâtre &amp; or, ses 3 tableaux dorés et ses piédestaux.</td></tr>
          <tr><td><strong>Collections insolites &amp; éphémères</strong></td><td><strong>123 Grands Événements</strong> (3/an, 369 photos vérifiées) + <strong>Expositions Éphémères</strong> créées en direct via MCP/MongoDB + <strong>Chambre VIP 2046</strong>.</td></tr>
          <tr><td><strong>Musée ouvert à toutes et tous</strong></td><td><strong>Mode 2D Accessible</strong> sans WebGL (<code>Fallback2DView.tsx</code>), <strong>Mode Éco GPU</strong>, navigation clavier, sous-titres vocaux et frise <code>/chronique</code>.</td></tr>
        </tbody>
      </table>
      <h2>2. Workflow Visiteur (De la Galaxie aux Salles 3D)</h2>
      <div class="flow">
        <div class="flow-step"><strong>1. Hub Galaxie</strong>Orbiter autour de Gargantua, choisir une Terre (2006–2046) ou la frise chronologique.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>2. Galerie 3D</strong>Se déplacer en vue libre (ZQSD/Flèches), inspecter les 3 tableaux dorés et les socles 3D.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>3. Prof. Chronos</strong>Cliquer sur l'enseignant 3D ou un événement : narration vocale + fiche détaillée.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>4. Passeport &amp; VIP</strong>Gagner des Chrono-Tokens (🪙), auditer les données et débloquer Terre-2046 VIP.</div>
      </div>
      <div class="grid-2">
        ${figure(IMG_GALAXY, 'Hub Galactique Gargantua — 41 Terres-Musées (2006–2046) + Ailes II & III.')}
        ${figure(IMG_GALLERY, 'Galerie 3D Terre-2030 — 3 tableaux dorés séparés, verrière étoilée & Prof. Chronos.')}
      </div>
      <h2>3. Comment ça fonctionne (Architecture Technique)</h2>
      <ul>
        <li><strong>123 Grands Événements (3 par année, 2006–2046) :</strong> Validés par schéma Zod (<code>src/types/history.ts</code>), répartis en 3 catégories distinctes par année, avec récits en 3 paragraphes, faits clés chiffrés, sources vérifiées (<code>docs/history-sources.md</code>) et étiquetage strict <code>ARCHIVE RÉELLE</code> (2006–2026) vs <code>PROJECTION 2046</code> (2027–2046).</li>
        <li><strong>369 Photographies Référencées :</strong> Collectées et vérifiées via <code>scripts/build-history-media.mjs</code> et <code>npm run verify:media</code> (crédit, licence, source officielle + visionneuse plein écran <code>ImageLightboxModal</code>).</li>
        <li><strong>Chronique Éditoriale (<code>/chronique</code>) :</strong> Frise complète filtrable par catégorie/recherche avec favoris et progression sauvegardés en IndexedDB (<code>src/lib/idb.ts</code>).</li>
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
      <h2>1. Ce que demande le Défi CGI &amp; Notre Intégration</h2>
      <table>
        <thead><tr><th>Exigence du Défi CGI</th><th>Comment ChronoMusée 2046 y répond</th></tr></thead>
        <tbody>
          <tr><td><strong>Intégré au projet principal (pas posé à côté)</strong></td><td>Le <strong>Casino 3D</strong> est directement relié au Hub Galaxie et à toutes les salles 3D : la Roulette téléporte vers les vraies galeries, et les victoires débloquent la <strong>Chambre VIP 2046</strong>.</td></tr>
          <tr><td><strong>Valeur ajoutée réelle pour l'utilisateur</strong></td><td>Sert à la fois de <strong>téléporteur ludique</strong> dans les 41 époques et d'<strong>entraînement à l'esprit critique</strong> (distinguer vraies archives et hallucinations IA).</td></tr>
          <tr><td><strong>Mécaniques casino détournées + 0 argent réel</strong></td><td>Roulette européenne 3D à 45 poches, cartes 3D recto-verso, duels de bluff P2P et <strong>Chrono-Tokens (🪙)</strong> 100 % gratuits (+10 🪙/artefact).</td></tr>
          <tr><td><strong>Composante IA utile et bien pensée</strong></td><td><strong>Groq <code>llama-3.3-70b-versatile</code></strong> (<code>/api/curator</code> mode <code>bluff</code>) génère un indice rhétorique ambigu pour pousser le visiteur à vérifier les faits.</td></tr>
        </tbody>
      </table>
      <h2>2. Workflow Complet : Comment utiliser le Casino 3D</h2>
      <div class="flow">
        <div class="flow-step"><strong>1. Accès direct</strong>Cliquer sur « Casino 3D » dans la barre supérieure ou le dock d'une galerie.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>2. Roulette 3D</strong>Lancer la bille d'ivoire sur les 45 poches pour se téléporter vers une époque.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>3. Bluff IA (Cartes)</strong>Analyser la carte 3D, demander l'Indice IA et voter : Vraie Archive ou Hallucination.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>4. Jackpot VIP 2046</strong>Enchaîner 3 bonnes réponses ou tomber sur 2046 débloque la Chambre VIP.</div>
      </div>
      <div class="grid-2">
        ${figure(IMG_ROULETTE, 'Roulette Temporelle 3D (41 Terres + Namib + Océan + 2046 VIP) avec bille physique.')}
        ${figure(IMG_CARDS, 'Cartes 3D & Bluff IA — Indice IA, Défi P2P et choix Vraie Archive / Hallucination.')}
      </div>
      <h2>3. Liste complète des références Casino &amp; Easter Eggs (+1 pt)</h2>
      <table>
        <thead><tr><th>Référence / Easter Egg</th><th>Emplacement dans le code</th><th>Fonctionnement exact</th></tr></thead>
        <tbody>
          <tr><td><strong>Page 404 « Chambre Perdue dans le Temps »</strong></td><td><code>src/app/not-found.tsx</code></td><td>Visiter <code>/route-invalide</code> attribue un jeton perdu (<strong>+10 Chrono-Tokens</strong>) et ramène au musée.</td></tr>
          <tr><td><strong>Sons Casino WebAudio</strong></td><td><code>src/lib/audio.ts</code></td><td>Synthèse WebAudio sans fichier externe : <code>playChip()</code> (clic jeton) &amp; <code>playWin()</code> (arpège victoire).</td></tr>
          <tr><td><strong>Cartes 3D animées recto-verso</strong></td><td><code>src/components/3d/CasinoLounge3D.tsx</code></td><td>Lévitation et retournement fluide sur tapis de feutre vert avec lueur dorée.</td></tr>
          <tr><td><strong>Duel P2P Bluff en direct</strong></td><td><code>src/lib/p2p.ts</code> (<code>sendBluff</code>)</td><td>Bouton <strong>« Défier P2P »</strong> diffusant le défi de carte aux pairs connectés en WebRTC.</td></tr>
          <tr><td><strong>Déblocage Chambre VIP 2046</strong></td><td><code>src/store/useMuseumStore.ts</code></td><td>Série de 3 victoires consécutives ou case Jackpot <code>2046</code> sur la roulette.</td></tr>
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
        <strong>Note aux évaluateurs :</strong> Ce document détaille le workflow de détection et la solution exacte des 3 anomalies plantées. Pour préserver l'effet de découverte sur <a href="https://overfitted-sandy.vercel.app">https://overfitted-sandy.vercel.app</a>, nous vous invitons à explorer d'abord les salles <strong>2018 (Aile Namib)</strong>, <strong>2026</strong> et <strong>2035</strong> !
      </div>
      <h2>1. Ce que demande le Défi CESI &amp; Intention Narrative</h2>
      <p>Le défi demande d'introduire des <strong>incohérences subtiles mais détectables</strong> cohérentes avec l'univers du site, puis de les documenter avec leur emplacement et leur intention. Dans ChronoMusée 2046, le narrateur revient de 2046 avec des <strong>souvenirs instables</strong> : <strong>3 anomalies volontaires</strong> (<code>src/data/glitches.json</code>) matérialisent cette mémoire qui s'effrite et transforment la visite en enquête interactive (+25 🪙 par détection).</p>
      <h2>2. Workflow d’Enquête dans le Site Web</h2>
      <div class="flow">
        <div class="flow-step"><strong>1. Journal « Anomalies 0/3 »</strong>Ouvrir le suivi depuis la barre supérieure (<code>GlitchJournalModal.tsx</code>).</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>2. Téléportation</strong>Cliquer sur « Téléportation vers [année] » pour rejoindre le secteur suspect.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>3. Inspection 3D</strong>Repérer l'indice visuel (objet inversé, cadre retourné, texte contradictoire).</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>4. Signalement (+25 🪙)</strong>Cliquer sur « Signaler une anomalie » dans la fiche ; l'état est persisté en IndexedDB.</div>
      </div>
      <h2>3. Description détaillée des 3 incohérences (<code>src/data/glitches.json</code>)</h2>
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
      <h2>1. Ce que demande le Défi AXOPEN &amp; Notre Intégration</h2>
      <p>Le défi demande de concevoir une fonctionnalité collaborative en <strong>Peer-to-Peer navigateur-à-navigateur</strong> afin de débrancher le serveur applicatif, tout en justifiant honnêtement l'infrastructure résiduelle et les limites. Dans ChronoMusée 2046, toute l'interaction sociale en salle 3D, les relevés citoyens Surfrider et les duels de bluff fonctionnent <strong>sans serveur WebSocket ni base temps réel</strong>.</p>
      <h2>2. Workflow Technique P2P &amp; Local-First</h2>
      <div class="flow">
        <div class="flow-step"><strong>1. Entrée en salle</strong><code>joinMuseumRoom(roomId)</code> rejoint un salon WebRTC dédié (ex. <code>cm2046-year-2030</code>).</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>2. Découverte Nostr</strong>Les relais publics Nostr échangent uniquement les offres SDP WebRTC.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>3. DataChannels directs</strong>3 canaux P2P : <code>pose</code> (avatars 3D), <code>note</code> (notes/Surfrider) et <code>bluff</code> (duels).</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>4. Persistance Locale</strong><code>idb-keyval</code> sauvegarde l'état utilisateur dans IndexedDB du navigateur.</div>
      </div>
      <ul>
        <li><strong>Transport P2P (<code>trystero/nostr</code> dans <code>src/lib/p2p.ts</code>) :</strong> Crée des canaux <strong>WebRTC DataChannel</strong> directs entre navigateurs pour chaque salle (<code>cm2046-year-&lt;YEAR&gt;</code>, <code>wing-explorer</code>, <code>wing-ocean</code>). Les positions 3D (<code>pose</code>) sont stockées hors React dans <code>livePeerPoses</code> afin de maintenir 60 FPS sans re-rendus inutiles.</li>
        <li><strong>Stockage Local-First (<code>idb-keyval</code> dans <code>src/lib/idb.ts</code>) :</strong> Chaque visiteur conserve localement son passeport (41 Terres), ses favoris, ses notes de salle, ses décisions Data Detective, ses signalements d'anomalies et ses Chrono-Tokens.</li>
      </ul>
      <h2>3. Flux strictement P2P vs. Infrastructure Minimale</h2>
      <table>
        <thead><tr><th>Donnée échangée</th><th>Chemin réseau</th><th>Serveur applicatif impliqué ?</th></tr></thead>
        <tbody>
          <tr><td>Positions 3D des avatars (<code>pose</code>)</td><td>Navigateur ↔ Navigateur (WebRTC)</td><td><strong>Non (0 %)</strong> — stocké dans <code>livePeerPoses</code></td></tr>
          <tr><td>Notes de salle &amp; relevés Surfrider (<code>note</code>)</td><td>Navigateur ↔ Navigateur (WebRTC)</td><td><strong>Non (0 %)</strong> — persisté en IndexedDB</td></tr>
          <tr><td>Duels Casino « Défier P2P » (<code>bluff</code>)</td><td>Navigateur ↔ Navigateur (WebRTC)</td><td><strong>Non (0 %)</strong></td></tr>
          <tr><td>Découverte des pairs (signaling)</td><td>Relais Nostr publics gratuits (<code>damus.io</code>, <code>nos.lol</code>, <code>snort.social</code>)</td><td>Signalisation WebRTC uniquement (aucun relayage de contenu)</td></tr>
        </tbody>
      </table>
      <h2>4. Économies d’infrastructure &amp; Limites honnêtes</h2>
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
      <h2>1. Ce que demande le Défi Cyberg MCP &amp; Notre Intégration</h2>
      <p>Le défi demande d'exposer les données et actions du projet via le protocole standard <strong>Model Context Protocol (MCP)</strong> pour qu'un assistant IA externe (Claude, Cursor, ChatGPT, Copilot) puisse interroger et enrichir l'application en toute sécurité. Notre serveur MCP est intégré directement dans Next.js sur <code>/api/mcp</code> et partage le même catalogue unifié (41 Terres + 123 événements + MongoDB Atlas).</p>
      <h2>2. Workflow d’un appel MCP</h2>
      <div class="flow">
        <div class="flow-step"><strong>1. Client IA</strong>Claude, Cursor ou Copilot envoie un appel JSON-RPC vers <code>/api/mcp</code>.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>2. Transport HTTP</strong><code>WebStandardStreamableHTTPServerTransport</code> route vers l'outil MCP.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>3. Validation &amp; Sécurité</strong>Schémas Zod + <code>sanitizeUserText()</code> + porte <code>confirmSubmission</code>.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>4. Catalogue / MongoDB</strong>Lecture des 41 Terres &amp; 123 événements ou écriture en base Atlas.</div>
      </div>
      <h2>3. Configuration 1-Clic (Claude Desktop / Cursor / VS Code)</h2>
      <pre>{
  "mcpServers": {
    "chronomusee-2046": {
      "url": "https://overfitted-sandy.vercel.app/api/mcp"
    }
  }
}</pre>
      <h2>4. Les 6 Outils MCP Exposés (<code>src/app/api/mcp/route.ts</code>)</h2>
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
      <h2>5. Sécurité &amp; Exemples de Prompts</h2>
      <ul>
        <li><strong>Validation stricte Zod :</strong> <code>ProposeExhibitSchema</code> borne l'année (<code>2006–2046</code>), l'aile et les longueurs de texte.</li>
        <li><strong>Porte de confirmation :</strong> <code>propose_exhibit</code> exige <code>confirmSubmission: true</code> avant toute écriture en base.</li>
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
      <h2>1. Ce que demande le Défi BGH &amp; Notre Intégration</h2>
      <p>Le défi <strong>Data Detective</strong> demande de rendre les données et indicateurs du site <strong>transparents, vérifiables et auditables</strong> par l'utilisateur. Dans ChronoMusée 2046, l'indicateur <strong>Impact Global</strong> affiché dans la barre supérieure et dans chaque galerie 3D est auditable à tout moment via le bouton <strong>« AUDIT »</strong> ou <strong>« Vérifier ce chiffre »</strong>.</p>
      <h2>2. Workflow d’Audit Data Detective</h2>
      <div class="flow">
        <div class="flow-step"><strong>1. Ouverture</strong>Cliquer sur « AUDIT » (barre haute) ou « Vérifier ce chiffre » (barre basse).</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>2. Simulation</strong>Déclencher une anomalie pour comparer la « Référence saine » vs l'« État actuel ».</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>3. Inspection 3D</strong>Cliquer sur « Inspecter en Salle 3D → » pour vérifier l'artefact concerné.</div>
        <div class="flow-arrow">→</div>
        <div class="flow-step"><strong>4. Décision &amp; Log</strong>Saisir la justification, valider (+20 🪙) et enregistrer dans le journal IndexedDB.</div>
      </div>
      <h2>3. Formule Déterministe Exacte</h2>
      <div class="callout">
        <strong>Formule exacte (<code>computeGlobalImpact</code> dans <code>src/lib/metrics.ts</code>) :</strong><br/>
        <code>Impact Global = Σ round(impactScore × eraMultiplier)</code> avec <code>×1.0</code> (2006–2015), <code>×1.25</code> (2016–2026) et <code>×1.5</code> (2027–2046).<br/>
        Chaque ligne du tableau expose <code>Année</code>, <code>Artefact</code>, <code>Base × Mult</code> et le total calculé en temps réel avec mise en évidence des lignes corrompues.
      </div>
      <h2>4. Rejeu d’Anomalies Avant / Après (<code>src/data/detective-anomalies.json</code>)</h2>
      <table>
        <thead><tr><th>Anomalie simulable</th><th>Effet exact sur les données</th><th>Action &amp; Traçabilité</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>Doublon Fusion 2038</strong> (<code>anom-fusion-2038-dup</code>)</td>
            <td>Duplique l'entrée <code>ex-2038-tokamak</code> (9 700 × 1.5), gonflant le total de <strong>+14 550 pts</strong>.</td>
            <td>Comparer la référence saine vs l'état corrompu, saisir une justification et cliquer <strong>« Accepter la correction (+20 🪙) »</strong>.</td>
          </tr>
          <tr>
            <td><strong>Perte Télémétrie Surfrider 2020</strong> (<code>anom-ocean-2020-null</code>)</td>
            <td>Écrase <code>ex-2020-surfrider</code> à <code>0 pt</code> au lieu de <code>7 200 × 1.25 = 9 000 pts</code>.</td>
            <td>Décision horodatée (<code>accepted-fix</code> ou <code>flagged</code>) enregistrée en IndexedDB + téléportation 3D directe.</td>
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
