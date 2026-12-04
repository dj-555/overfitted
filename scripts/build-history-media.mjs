// Usage: node scripts/build-history-media.mjs   -> writes src/data/history-media.json
// For every planned event: finds 3 relevant landscape photos on Wikimedia Commons (via Wikipedia
// page + Commons search fallback) and NASA Images, keeps credit + license + source, HTTP-verifies each URL.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const plan = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'history-plan.json'), 'utf8'));
const outFile = path.join(root, 'src', 'data', 'history-media.json');
const UA = 'ChronoMusee2046/7.0 (https://overfitted-sandy.vercel.app; contact@chronomusee.org)';
const BAD = /logo|icon|flag|map|signature|diagram|chart|coat_of_arms|seal|symbol|stub|commons-|wiki|edit-|question|crystal|button|increase|decrease|emblem|portrait_placeholder|\.svg|\.tif|\.gif|\.webm|\.ogg|\.pdf/i;

const strip = (h = '') => h.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const get = async (url, opts = {}) => {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(12000), ...opts });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

async function verify(url) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Range: 'bytes=0-2048' }, signal: AbortSignal.timeout(10000) });
    return (r.ok || r.status === 206) && (r.headers.get('content-type') || '').startsWith('image/');
  } catch { return false; }
}

async function fetchCommonsMetadata(titlesList) {
  const out = [];
  for (let i = 0; i < titlesList.length; i += 10) {
    const batch = titlesList.slice(i, i + 10);
    try {
      const j = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280&titles=${encodeURIComponent(batch.join('|'))}`);
      for (const p of Object.values(j.query?.pages ?? {})) {
        const ii = p.imageinfo?.[0];
        if (!ii || !/^image\/(jpeg|png)$/.test(ii.mime)) continue;
        if (ii.width < 640 || ii.height < 360) continue;
        const md = ii.extmetadata ?? {};
        out.push({
          url: ii.thumburl || ii.url,
          full: ii.url,
          ratio: ii.width / ii.height,
          alt: strip(md.ImageDescription?.value).slice(0, 160) || strip(p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ')),
          credit: strip(md.Artist?.value).slice(0, 90) || strip(md.Credit?.value).slice(0, 90) || 'Wikimedia Commons',
          license: strip(md.LicenseShortName?.value) || 'Wikimedia Commons',
          sourceUrl: ii.descriptionurl,
          order: batch.indexOf(p.title),
        });
      }
    } catch {}
  }
  return out;
}

async function commonsCandidates(wiki) {
  const titles = new Set();
  for (const lang of ['en', 'fr']) {
    try {
      const ml = await get(`https://${lang}.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(wiki)}`);
      for (const it of ml.items ?? []) if (it.type === 'image' && it.title && !BAD.test(it.title)) titles.add(it.title.startsWith('File:') ? it.title : `File:${it.title}`);
    } catch {}
    try {
      const sum = await get(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wiki)}`);
      const orig = sum.originalimage?.source;
      if (orig) { const name = decodeURIComponent(orig.split('/').pop()); if (!BAD.test(name)) titles.add(`File:${name}`); }
    } catch {}
  }
  return fetchCommonsMetadata([...titles].slice(0, 24));
}

async function commonsSearch(query) {
  try {
    const j = await get(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=12&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280&format=json`);
    const out = [];
    for (const p of Object.values(j.query?.pages ?? {})) {
      const ii = p.imageinfo?.[0];
      if (!ii || !/^image\/(jpeg|png)$/.test(ii.mime) || BAD.test(p.title)) continue;
      if (ii.width < 640 || ii.height < 360) continue;
      const md = ii.extmetadata ?? {};
      out.push({
        url: ii.thumburl || ii.url,
        full: ii.url,
        ratio: ii.width / ii.height,
        alt: strip(md.ImageDescription?.value).slice(0, 160) || strip(p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ')),
        credit: strip(md.Artist?.value).slice(0, 90) || strip(md.Credit?.value).slice(0, 90) || 'Wikimedia Commons',
        license: strip(md.LicenseShortName?.value) || 'Wikimedia Commons',
        sourceUrl: ii.descriptionurl,
        order: 99,
      });
    }
    return out;
  } catch { return []; }
}

async function nasaTopUp(query) {
  try {
    const j = await get(`https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image&page_size=8`);
    return (j.collection?.items ?? []).flatMap((it) => {
      const m = it.data?.[0];
      const href = it.links?.find((l) => l.render === 'image')?.href;
      if (!m || !href || !/\.(jpe?g|png)$/i.test(href)) return [];
      return [{ url: href.replace(/^http:/, 'https:'), full: href.replace(/^http:/, 'https:'), ratio: 1.4, alt: strip(m.title).slice(0, 160), credit: 'NASA', license: 'Domaine public (NASA)', sourceUrl: `https://images.nasa.gov/details/${encodeURIComponent(m.nasa_id)}`, order: 50 }];
    });
  } catch { return []; }
}

const toImg = (c) => ({ url: c.url, fallbackUrls: c.full && c.full !== c.url ? [c.full] : [], alt: c.alt, credit: c.credit, license: c.license, sourceUrl: c.sourceUrl });

async function buildOne(ev, prevEntry) {
  const picked = [];
  const seen = new Set();
  if (prevEntry?.image) { picked.push({ ...prevEntry.image, _preverified: true }); seen.add(prevEntry.image.url); }
  for (const g of prevEntry?.gallery ?? []) {
    if (!seen.has(g.url)) { picked.push({ ...g, _preverified: true }); seen.add(g.url); }
  }
  if (picked.length >= 3) return { id: ev.id, count: picked.length, image: prevEntry.image, gallery: prevEntry.gallery.slice(0, 2) };

  let cands = await commonsCandidates(ev.wiki);
  cands.sort((a, b) => (b.ratio >= 1.1) - (a.ratio >= 1.1) || a.order - b.order);
  if (cands.length < 4) {
    cands = cands.concat(await commonsSearch(ev.wiki.replace(/_/g, ' ')));
  }
  if (cands.length < 4 && ['space', 'science', 'planet'].includes(ev.category)) {
    cands = cands.concat(await nasaTopUp(ev.wiki.replace(/_/g, ' ')));
  }
  if (cands.length < 4) {
    cands = cands.concat(await commonsSearch(ev.title.replace(/[:«»()]/g, ' ')));
  }
  if (cands.length < 4) {
    cands = cands.concat(await nasaTopUp(`${ev.category} earth technology`));
  }

  for (const c of cands) {
    if (picked.length >= 3) break;
    if (seen.has(c.url)) continue;
    if (await verify(c.url)) { seen.add(c.url); picked.push(c); }
  }
  const clean = picked.map((p) => (p._preverified ? (({ _preverified, ...rest }) => rest)(p) : toImg(p)));
  return { id: ev.id, count: clean.length, image: clean[0] ?? null, gallery: clean.slice(1, 3) };
}

const existing = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
const todo = plan.filter((p) => {
  const cur = existing[p.id];
  return !cur?.image || (cur.gallery?.length ?? 0) < 2 || process.argv.includes('--force');
});
console.log(`Topping up media for ${todo.length}/${plan.length} events`);
let idx = 0;
async function worker() {
  while (idx < todo.length) {
    const ev = todo[idx++];
    const r = await buildOne(ev, existing[ev.id]);
    existing[ev.id] = { image: r.image, gallery: r.gallery };
    console.log(`${r.count >= 3 ? '✓' : r.count ? '~' : '✗'} ${ev.id} (${r.count} images)`);
    fs.writeFileSync(outFile, JSON.stringify(existing, null, 1), 'utf8');
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
const weak = plan.filter((p) => !existing[p.id]?.image).map((p) => p.id);
const thin = plan.filter((p) => existing[p.id]?.image && (existing[p.id].gallery?.length ?? 0) < 2).map((p) => p.id);
console.log(`\nDONE. missing hero: ${weak.length} ${weak.join(', ')}\nthin gallery (<3 imgs): ${thin.length} ${thin.join(', ')}`);
