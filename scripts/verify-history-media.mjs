// Usage: node scripts/verify-history-media.mjs
// Fails (exit 1) if any of the 123 planned events lacks a hero image + 2 gallery images or has a non-https/empty url.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const plan = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'history-plan.json'), 'utf8'));
const media = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'history-media.json'), 'utf8'));

let errors = 0;
let totalImages = 0;

for (const ev of plan) {
  const entry = media[ev.id];
  if (!entry?.image?.url || !/^https:\/\//.test(entry.image.url)) {
    console.error(`✗ ${ev.id}: missing or invalid hero image`);
    errors++;
    continue;
  }
  totalImages++;
  const gallery = entry.gallery ?? [];
  if (gallery.length < 2) {
    console.error(`✗ ${ev.id}: gallery has ${gallery.length}/2 images`);
    errors++;
  }
  for (const g of gallery) {
    if (!g?.url || !/^https:\/\//.test(g.url) || !g.credit || !g.sourceUrl) {
      console.error(`✗ ${ev.id}: invalid gallery image metadata`);
      errors++;
    } else {
      totalImages++;
    }
  }
}

if (errors) {
  console.error(`\nverify:media FAILED with ${errors} error(s)`);
  process.exit(1);
}
console.log(`verify:media OK: ${plan.length} events verified (${totalImages} referenced images)`);
