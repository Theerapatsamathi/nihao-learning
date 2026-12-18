import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const METRICS_FILE = path.join(ROOT, 'obsidian-vault', '00-Home', '📊 Codebase Metrics.md');
const ACTIVITY_FILE = path.join(ROOT, 'obsidian-vault', '04-Management', '🕒 Recent Activity & Changelog.md');

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function countBySubdir(baseDir) {
  if (!fs.existsSync(baseDir)) return [];
  return fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({
      name: d.name,
      count: walkFiles(path.join(baseDir, d.name)).length,
    }))
    .sort((a, b) => b.count - a.count);
}

function getRecentCommits(limit = 15) {
  try {
    const out = execSync(`git log -n ${limit} --pretty=format:"%h|%ad|%s" --date=short`, {
      cwd: ROOT,
      encoding: 'utf8',
    });
    return out
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => {
        const [hash, date, ...rest] = line.split('|');
        return { hash, date, message: rest.join('|') };
      });
  } catch {
    return [];
  }
}

function listHandoffFiles(subDir) {
  const dir = path.join(ROOT, '.agent-handoff', subDir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .reverse();
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const srcFiles = walkFiles(path.join(ROOT, 'src'));
const testFiles = walkFiles(path.join(ROOT, 'tests')).filter((f) => f.endsWith('.test.mjs'));
const netlifyFns = walkFiles(path.join(ROOT, 'netlify', 'functions')).filter((f) => f.endsWith('.mjs'));
const migrations = walkFiles(path.join(ROOT, 'netlify', 'database', 'migrations')).filter((f) => f.endsWith('.sql'));
const vaultNotes = walkFiles(path.join(ROOT, 'obsidian-vault')).filter(
  (f) => f.endsWith('.md') || f.endsWith('.canvas')
);

const gcpServerSrc = fs.existsSync(path.join(ROOT, 'gcp', 'server.mjs'))
  ? fs.readFileSync(path.join(ROOT, 'gcp', 'server.mjs'), 'utf8')
  : '';
const gcpRoutes = new Set(
  [...gcpServerSrc.matchAll(/['"`](\/api\/[a-z0-9\-/]+)['"`]/gi)].map((m) => m[1])
);

const featureBreakdown = countBySubdir(path.join(ROOT, 'src', 'features'));
const langBreakdown = countBySubdir(path.join(ROOT, 'src', 'languages'));
const today = new Date().toISOString().slice(0, 10);
const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

const metricsMd = `---
title: Codebase Metrics
tags:
  - metrics
  - auto-generated
  - inventory
category: Home
status: active
updated: ${today}
---

# 📊 Codebase Metrics & Inventory

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]]
> อัปเดตอัตโนมัติโดย \`npm run docs:sync\` (\`tools/sync-obsidian.mjs\`) ล่าสุดเมื่อ: **${timestamp}**

---

## 📌 ภาพรวมโปรเจกต์ (\`${pkg.name}\` v${pkg.version})

| หมวดหมู่ | จำนวน |
| --- | ---: |
| ไฟล์ซอร์สโค้ดทั้งหมด (\`src/\`) | **${srcFiles.length}** |
| ชุดทดสอบอัตโนมัติ (\`tests/*.test.mjs\`) | **${testFiles.length}** |
| GCP Cloud Run API Routes (\`/api/*\`) | **${gcpRoutes.size}** |
| Netlify Functions (\`netlify/functions/*.mjs\`) | **${netlifyFns.length}** |
| Postgres Migrations (\`*.sql\`) | **${migrations.length}** |
| เอกสารและ Canvas ใน Obsidian Vault | **${vaultNotes.length}** |

---

## 🧩 สัดส่วน Feature Modules (\`src/features/\`)

| Feature Domain | จำนวนไฟล์ |
| --- | ---: |
${featureBreakdown.map((f) => `| \`src/features/${f.name}/\` | ${f.count} |`).join('\n')}

---

## 🌐 สัดส่วน Language Packs (\`src/languages/\`)

| ภาษา | จำนวนไฟล์ |
| --- | ---: |
${langBreakdown.map((l) => `| \`src/languages/${l.name}/\` | ${l.count} |`).join('\n')}
`;

const commits = getRecentCommits(15);
const inboxFiles = listHandoffFiles('inbox');
const outboxFiles = listHandoffFiles('outbox');

const activityMd = `---
title: Recent Activity & Changelog
tags:
  - management
  - changelog
  - auto-generated
category: Management
status: active
updated: ${today}
---

# 🕒 Recent Activity & Changelog

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | Handoff: [[🤝 Agent Handoff Protocol]]
> อัปเดตอัตโนมัติโดย \`node tools/sync-obsidian.mjs\` ล่าสุดเมื่อ: **${timestamp}**

---

## 📜 Git Commits ล่าสุด (15 รายการ)

| Commit | วันที่ | รายละเอียด |
| --- | --- | --- |
${commits.length ? commits.map((c) => `| \`${c.hash}\` | ${c.date} | ${c.message.replace(/\|/g, '\\|')} |`).join('\n') : '| - | - | ไม่พบประวัติ Git |'}

---

## 📬 Agent Handoff Mailbox (\`.agent-handoff/\`)

### Inbox (\`.agent-handoff/inbox/\`)
${inboxFiles.length ? inboxFiles.map((f) => `- \`${f}\``).join('\n') : '- *(ว่าง)*'}

### Outbox (\`.agent-handoff/outbox/\`)
${outboxFiles.length ? outboxFiles.map((f) => `- \`${f}\``).join('\n') : '- *(ว่าง)*'}
`;

fs.writeFileSync(METRICS_FILE, metricsMd, 'utf8');
fs.writeFileSync(ACTIVITY_FILE, activityMd, 'utf8');
console.log(
  `Synced Obsidian Vault -> Metrics (${srcFiles.length} src, ${testFiles.length} tests, ${gcpRoutes.size} routes) & Activity (${commits.length} commits)`
);
