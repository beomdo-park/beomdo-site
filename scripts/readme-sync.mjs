#!/usr/bin/env node
/**
 * Turn the GitHub profile README (beomdo-park/beomdo-park) into site data.
 *
 *   node scripts/readme-sync.mjs           parse the committed snapshot
 *   node scripts/readme-sync.mjs --fetch   download the README first, then parse
 *
 * Reads src/data/readme/profile-readme.md and writes src/data/readme/profile-readme.json
 * (papers, patents, activities, awards). Any item line that does not match the expected
 * shape is an error: the script prints its line number and exits 1 without writing either
 * file, so a malformed README never reaches the site. The README format is documented in
 * src/data/readme/FORMAT.md.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve('src/data/readme');
const SNAPSHOT = path.join(DIR, 'profile-readme.md');
const OUT = path.join(DIR, 'profile-readme.json');
const API_URL = 'https://api.github.com/repos/beomdo-park/beomdo-park/contents/README.md';

async function fetchReadme() {
  // The contents API is not cached the way raw.githubusercontent.com is, so a fresh edit is seen at once.
  const headers = { Accept: 'application/vnd.github.raw', 'User-Agent': 'beomdo-site-readme-sync' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(API_URL, { headers });
  if (!res.ok) throw new Error(`README download failed: HTTP ${res.status}`);
  return res.text();
}

const errors = [];
const fail = (no, msg, line) => errors.push(`line ${no}: ${msg}\n    ${line.trim().slice(0, 140)}`);

const stripMd = (s) =>
  s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*|`|<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// links only, not badge images (![alt](url))
const firstLink = (s) => (s.match(/(?<!!)\[[^\]]*\]\((https?:[^)\s]+)\)/) || [])[1];
const badges = (s) => [...s.matchAll(/!\[([^\]]*)\]\([^)]*\)/g)].map((m) => m[1]);
const ticks = (s) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const ordinal = (s) => {
  const m = s.match(/^(\d+)(st|nd|rd|th)\b/);
  return m ? Number(m[1]) : null;
};

/** Split the README into level-2 and level-3 sections, keeping line numbers. */
function sections(lines) {
  const out = [];
  let h2 = null;
  let h3 = null;
  lines.forEach((line, i) => {
    const m2 = line.match(/^## (.+)/);
    const m3 = line.match(/^### (.+)/);
    if (m2) { h2 = m2[1].trim(); h3 = null; return; }
    if (m3) { h3 = m3[1].replace(/`/g, '').trim(); return; }
    out.push({ h2, h3, line, no: i + 1 });
  });
  return out;
}

/** Research Timeline: "- badges **title** ..." followed by "  <sub>authors · venue · `Nth author`</sub>". */
function parseTimeline(rows) {
  const papers = [];
  for (let k = 0; k < rows.length; k++) {
    const { line, no, h3 } = rows[k];
    if (!line.startsWith('- ')) continue;
    const year = Number(h3);
    if (!Number.isInteger(year)) { fail(no, 'paper is not under a year heading like ### `2026`', line); continue; }
    const title = (line.match(/\*\*\[([^\]]+)\]\(/) || line.match(/\*\*([^*]+)\*\*/) || [])[1];
    const sub = rows[k + 1]?.line.match(/^\s+<sub>(.*)<\/sub>\s*$/);
    if (!title || !sub) { fail(no, 'expected **title** and a <sub>authors · venue · `role`</sub> line under it', line); continue; }
    const parts = sub[1].split(' · ').map((p) => p.trim());
    const role = ordinal(ticks(parts[parts.length - 1])[0] || '');
    if (!role || parts.length < 3) { fail(no + 1, 'expected "authors · venue · `1st author`"', rows[k + 1].line); continue; }
    const rest = line.split(/\*\*/).slice(2).join('');
    papers.push({
      year,
      title: stripMd(title),
      url: firstLink(line.match(/\*\*\[[^\]]+\]\([^)]+\)\*\*/)?.[0] || '') || firstLink(rest),
      venueTag: badges(line).find((b) => b !== '🏆') || '',
      venue: stripMd(parts.slice(1, -1).join(' · ')),
      authors: stripMd(parts[0]),
      role,
      award: line.startsWith('- 🏆') ? stripMd(rest.split('—').slice(1).join('—')) || undefined : undefined,
      tags: ticks(line),
      line: no,
    });
    k++;
  }
  return papers;
}

/** Co-authored list: "- badges [`SCIE`] title-or-[title](url) · `4th`" under **YEAR** lines. */
function parseCoauthored(rows) {
  const papers = [];
  let year = null;
  for (const { line, no } of rows) {
    const y = line.match(/^\*\*(\d{4})\*\*\s*$/);
    if (y) { year = Number(y[1]); continue; }
    if (!line.startsWith('- ')) continue;
    if (!year) { fail(no, 'co-authored paper is not under a **YEAR** line', line); continue; }
    const m = line.match(/^- (.*) · `(\d+(?:st|nd|rd|th))`\s*$/);
    if (!m) { fail(no, 'expected "- badge title · `4th`"', line); continue; }
    const body = m[1];
    const title = stripMd(body.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/`[^`]+`/g, ''));
    if (!title) { fail(no, 'title is empty', line); continue; }
    papers.push({ year, title, url: firstLink(body), venueTag: badges(body)[0] || '', venue: '', authors: '', role: ordinal(m[2]), tags: ticks(body), line: no });
  }
  return papers;
}

/** Patent: "- badges **title**<br/>" then "<sub>등록번호 N (date) · 출원 N · holder · 기여도 N%<br/>" then "발명자: ...</sub>". */
function parsePatents(rows) {
  const patents = [];
  for (let k = 0; k < rows.length; k++) {
    const { line, no } = rows[k];
    if (!line.startsWith('- ')) continue;
    const title = (line.match(/\*\*([^*]+)\*\*/) || [])[1];
    const info = (rows[k + 1]?.line || '').replace(/<\/?sub>|<br\/?>/g, '').trim();
    const inventors = (rows[k + 2]?.line || '').replace(/<\/?sub>|<br\/?>/g, '').trim();
    const reg = info.match(/등록번호 ([\d-]+) \(([\d.]+)\)/);
    const app = info.match(/출원 ([\d-]+)/);
    const share = info.match(/기여도 (\d+)%/);
    if (!title || !reg || !inventors.startsWith('발명자:')) {
      fail(no, 'expected **title**, then "등록번호 N (YYYY.MM.DD) · 출원 N · 기관 · 기여도 N%", then "발명자: ..."', line);
      continue;
    }
    const holder = info.split(' · ').find((p) => !/등록번호|출원|기여도/.test(p));
    patents.push({
      year: Number(reg[2].slice(0, 4)), title: stripMd(title), number: reg[1], date: reg[2], application: app?.[1],
      holder: holder?.trim(), share: share ? Number(share[1]) : undefined, inventors: inventors.replace('발명자:', '').trim(), line: no,
    });
    k += 2;
  }
  return patents;
}

/** Experience table: | 기간 | 활동 | 내용 | 기관(장소) |. */
function parseActivities(rows) {
  const items = [];
  for (const { line, no } of rows) {
    if (!line.startsWith('|') || /^\|\s*-/.test(line) || /^\|\s*기간\s*\|/.test(line)) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length !== 4 || !cells[0] || !cells[1]) { fail(no, 'expected 4 cells: | 기간 | 활동 | 내용 | 기관 |', line); continue; }
    items.push({
      period: cells[0], title: stripMd(cells[1]), detail: stripMd(cells[2]), org: stripMd(cells[3]),
      url: firstLink(cells[3]) || firstLink(cells[1]), line: no,
    });
  }
  return items;
}

/** Awards: "- emoji **title**: detail <sub>(date)</sub>" (or "— detail"). */
function parseAwards(rows) {
  const items = [];
  for (const { line, no } of rows) {
    if (!line.startsWith('- ')) continue;
    const m = line.match(/^- (\S+) \*\*(.+?)\*\*(.*?)<sub>\(([^)]+)\)<\/sub>\s*$/);
    if (!m) { fail(no, 'expected "- 🏆 **title**: detail <sub>(YYYY.MM)</sub>"', line); continue; }
    const kind = { '🏆': 'award', '📊': 'competition', '🪪': 'certification' }[m[1]] || 'award';
    items.push({ kind, title: stripMd(m[2]), detail: stripMd(m[3].replace(/^\s*[:—]\s*/, '')) || undefined, date: m[4], line: no });
  }
  return items;
}

async function main() {
  const fetched = process.argv.includes('--fetch');
  const text = fetched ? await fetchReadme() : fs.readFileSync(SNAPSHOT, 'utf8');
  const rows = sections(text.split(/\r?\n/));
  const pick = (h2, h3test) => rows.filter((r) => r.h2 === h2 && h3test(r.h3));
  const required = ['Research Timeline', 'Experience & Activities', 'Awards & Certifications'];
  for (const h of required) if (!rows.some((r) => r.h2 === h)) errors.push(`missing section "## ${h}"`);

  const data = {
    papers: [
      ...parseTimeline(pick('Research Timeline', (h) => /^\d{4}$/.test(h || ''))),
      ...parseCoauthored(pick('Research Timeline', (h) => /^Co-authored Papers/.test(h || ''))),
    ],
    patents: parsePatents(pick('Research Timeline', (h) => h === 'Patent')),
    activities: parseActivities(pick('Experience & Activities', () => true)),
    awards: parseAwards(pick('Awards & Certifications', () => true)),
  };
  const seen = new Set();
  for (const p of data.papers) {
    const key = p.title.toLowerCase();
    if (seen.has(key)) errors.push(`line ${p.line}: paper listed twice: ${p.title}`);
    seen.add(key);
  }
  if (!data.papers.length) errors.push('no papers found under ## Research Timeline');

  if (errors.length) {
    console.error(`readme-sync: ${errors.length} problem(s) in the profile README, site data left unchanged`);
    for (const e of errors) console.error(`  ${e}`);
    process.exit(1);
  }
  if (fetched) fs.writeFileSync(SNAPSHOT, text);
  const json = `${JSON.stringify(data, null, 2)}\n`;
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (json !== old) fs.writeFileSync(OUT, json);
  const n = (k) => data[k].length;
  console.log(`readme-sync: ${n('papers')} papers, ${n('patents')} patents, ${n('activities')} activities, ${n('awards')} awards (${json === old ? 'unchanged' : 'updated'})`);
}

main().catch((e) => { console.error(`readme-sync: ${e.message}`); process.exit(1); });
