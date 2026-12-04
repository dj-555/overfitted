// Usage: node scripts/validate-history.mjs [year ...]  (no args = all years present)
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'src', 'data', 'history');
const plan = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scripts', 'history-plan.json'), 'utf8'));
const CATS = ['science', 'space', 'society', 'planet', 'tech', 'culture', 'health'];
const args = process.argv.slice(2).map(Number);
const years = args.length ? args : [...new Set(plan.map((p) => p.year))];
const BANNED = /révolutionnaire|incroyable|fascinant|véritable bijou|dans un monde/i;
let errors = 0;
const err = (m) => { errors++; console.error('✗', m); };

for (const y of years) {
  const f = path.join(dir, `${y}.json`);
  if (!fs.existsSync(f)) { err(`${y}: missing file`); continue; }
  let arr;
  try { arr = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { err(`${y}: invalid JSON ${e.message}`); continue; }
  const planned = plan.filter((p) => p.year === y);
  if (!Array.isArray(arr) || arr.length !== 3) { err(`${y}: needs exactly 3 events`); continue; }
  const cats = new Set();
  for (const p of planned) {
    const e = arr.find((x) => x.id === p.id);
    if (!e) { err(`${p.id}: missing`); continue; }
    cats.add(e.category);
    const chk = (c, m) => { if (!c) err(`${p.id}: ${m}`); };
    chk(e.year === y && e.slot === p.slot, 'year/slot mismatch');
    chk(CATS.includes(e.category), 'bad category');
    chk(e.kind === p.kind, `kind must be ${p.kind}`);
    chk(typeof e.title === 'string' && e.title.length >= 5 && e.title.length <= 80, 'title length 5-80');
    chk(typeof e.hook === 'string' && e.hook.length >= 60 && e.hook.length <= 180, 'hook length 60-180');
    chk(typeof e.story === 'string' && e.story.length >= 500 && e.story.length <= 1400, `story length 500-1400 (got ${e.story?.length})`);
    chk(Array.isArray(e.keyFacts) && e.keyFacts.length >= 4 && e.keyFacts.length <= 6 && e.keyFacts.every((k) => k.label && k.value), 'keyFacts 4-6 {label,value}');
    chk(e.whoWhere && Array.isArray(e.whoWhere.people) && e.whoWhere.place && e.whoWhere.date, 'whoWhere {people[],place,date}');
    chk(e.didYouKnow?.length >= 20, 'didYouKnow');
    chk(e.legacy?.length >= 20, 'legacy');
    chk(Number.isInteger(e.impactScore) && e.impactScore >= 1000 && e.impactScore <= 15000, 'impactScore int 1000-15000');
    chk(/^#[0-9A-Fa-f]{6}$/.test(e.accentColor || ''), 'accentColor hex');
    chk(Array.isArray(e.sources) && e.sources.length >= (e.kind === 'real' ? 2 : 1) && e.sources.every((s) => s.name && /^https:\/\//.test(s.url)), 'sources (>=2 https for real)');
    chk(e.narration?.length >= 120 && e.narration.length <= 520 && !/[*#_`]/.test(e.narration), 'narration 120-520, no markdown');
    chk(Array.isArray(e.tags) && e.tags.length >= 2, 'tags');
    chk(!BANNED.test(`${e.hook} ${e.story}`), 'banned filler word');
  }
  if (cats.size < 3) err(`${y}: the 3 events must have 3 different categories (got ${[...cats]})`);
}
if (errors) { console.error(`\n${errors} error(s)`); process.exit(1); }
console.log(`OK: ${years.length} year file(s) valid`);
