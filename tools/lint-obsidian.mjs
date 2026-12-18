import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VAULT = path.join(ROOT, 'obsidian-vault');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const allFiles = walk(VAULT);
const validTargets = new Set();

for (const file of allFiles) {
  const rel = path.relative(VAULT, file).replace(/\\/g, '/');
  const base = path.basename(file);
  const noExt = base.replace(/\.md$/i, '');
  validTargets.add(rel);
  validTargets.add(base);
  validTargets.add(noExt);
}

const mdFiles = allFiles.filter((f) => f.endsWith('.md') && !f.includes(`${path.sep}99-Templates${path.sep}`));
const broken = [];
const inboundCount = new Map();

for (const file of mdFiles) {
  const noExt = path.basename(file).replace(/\.md$/i, '');
  inboundCount.set(noExt, inboundCount.get(noExt) || 0);
}

const wikiLinkRe = /\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g;

for (const file of mdFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(VAULT, file).replace(/\\/g, '/');
  for (const match of content.matchAll(wikiLinkRe)) {
    const target = match[1].trim();
    if (!validTargets.has(target)) {
      broken.push({ file: rel, target });
    } else {
      const key = target.replace(/\.md$/i, '');
      inboundCount.set(key, (inboundCount.get(key) || 0) + 1);
    }
  }
}

const orphans = [...inboundCount.entries()]
  .filter(([name, count]) => count === 0 && !name.includes('Nihao Learning MOC'))
  .map(([name]) => name);

console.log(`Vault Lint Summary: ${mdFiles.length} notes checked, ${broken.length} broken links, ${orphans.length} orphan notes.`);

if (broken.length > 0) {
  console.error('Broken [[wikilinks]]:');
  for (const b of broken) console.error(`  - ${b.file} -> [[${b.target}]]`);
  process.exitCode = 1;
}

if (orphans.length > 0) {
  console.warn('Orphan notes (no inbound links):');
  for (const o of orphans) console.warn(`  - ${o}`);
}
