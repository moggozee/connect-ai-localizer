// lock: the fact lock. Every Korean line you give (your post from connect-ai-writer, your video's .srt, your notes)
// gets a number, and the lock lists what a post in any language may say: these numbers, these names, these
// up/down words next to these numbers, and quotes only of these lines (cited as [ko:12]).
import fs from 'node:fs';
import path from 'node:path';
import {source as S, postfile as P, check as C} from './writer.mjs';
import {KIT} from './name.mjs';
import {numbersIn, directionNear, sentences} from './lang.mjs';

export function loadNames(dirs = []) {
  const base = JSON.parse(fs.readFileSync(path.join(KIT, 'names.json'), 'utf8'));
  for (const d of dirs.filter(Boolean)) {
    const f = path.join(d, 'names.json');
    if (!fs.existsSync(f) || path.resolve(f) === path.join(KIT, 'names.json')) continue;
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    base.always = [...base.always, ...(j.always || [])];
    base.names = [...base.names, ...(j.names || [])];
  }
  return base;
}

// lines of one Korean file. A writer post.md: comments, tags and thread breaks go, picture lines keep their words.
export function readKoreanFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const kind = /\.(srt|vtt)$/i.test(file) ? 'subtitles' : 'text';
  if (kind === 'subtitles') return S.parseSubtitles(text).map((l) => ({text: l.text, at: S.clock(l.start)}));
  const out = [];
  for (const raw of text.replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    const r = raw.trim();
    if (!r || /^-{3,}$/.test(r) || /^(tags|태그|keyword|키워드)\s*:/i.test(r)) continue;
    const d = P.directive(r);
    if (d) { const w = P.imageWords(d).replace(/\n/g, ' / '); if (w) out.push({text: w, picture: d.kind}); continue; }
    out.push({text: r.replace(/^#+\s*/, '')});
  }
  return out;
}

const hasKo = (t) => /[가-힣]/.test(t);
// a Latin name (X, AI) must stand alone; a Korean one may have particles after it
export const contains = (text, k) => (/^[\x00-\x7f]+$/.test(k) ? new RegExp(`(?<![A-Za-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9])`, 'i').test(text) : text.toLowerCase().includes(k.toLowerCase()));
export function buildLock(files, {dirs = [], allowNumbers = [], claimsKo = []} = {}) {
  const lines = [];
  for (const f of files) {
    if (!fs.existsSync(f)) throw new Error('not found: ' + f);
    for (const l of readKoreanFile(f)) lines.push({n: lines.length + 1, file: path.basename(f), ...l});
  }
  if (!lines.length) throw new Error('No lines in the Korean source.');
  if (!lines.some((l) => hasKo(l.text))) throw new Error('The source has no Korean. Give your Korean post, .srt or notes.');
  const text = lines.map((l) => l.text).join('\n');
  const numbers = new Set([...C.sourceNumbers(text), ...numbersIn(text, 'ko'), ...allowNumbers.map(String)]);
  for (const l of lines) l.numbers = [...new Set([...C.sourceNumbers(l.text), ...numbersIn(l.text, 'ko')])];
  const directions = [];
  for (const l of lines) for (const s of sentences(l.text, 'ko')) for (const num of numbersIn(s, 'ko')) { const dir = directionNear(s, num, 'ko'); if (dir) directions.push({num, dir, line: l.n}); }
  const latin = [...new Set((text.match(/[A-Za-z][A-Za-z0-9.+-]*/g) || []).map((w) => w.replace(/[.+-]+$/, '')))];
  const N = loadNames(dirs);
  const glossary = N.names.map((e, i) => ({i, hit: e.ko.find((k) => contains(text, k))})).filter((x) => x.hit).map((x) => x.i);
  for (const l of lines) l.names = N.names.filter((e) => e.ko.some((k) => contains(l.text, k))).map((e) => e.en[0]);
  const claims = claimsKo.filter((c) => text.includes(c));
  return {made: new Date().toISOString(), files: files.map((f) => path.basename(f)), lines, numbers: [...numbers].sort((a, b) => Number(a) - Number(b)), directions, latin, glossary, claims, text};
}

export function lockMarkdown(lock) {
  const L = [];
  L.push('# Fact lock', '');
  L.push(`Made from ${lock.files.join(', ')}: ${lock.lines.length} Korean lines. A post in any language may use only these numbers and names. To quote a line, put its mark right after the quote, like "..." [ko:12]. The mark is taken out before you paste.`, '');
  L.push(`Numbers: ${lock.numbers.join(', ') || 'none'}`, '');
  if (lock.directions.length) L.push(`Up/down next to a number: ${lock.directions.map((d) => `${d.num} ${d.dir} (line ${d.line})`).join(', ')}`, '');
  L.push(`Names in Latin letters: ${lock.latin.join(', ') || 'none'}`, '');
  if (lock.claims.length) L.push(`Strong words the source itself uses: ${lock.claims.join(', ')}`, '');
  L.push('| # | Korean line | numbers | names |', '|---|---|---|---|');
  for (const l of lock.lines) L.push(`| ${l.n} | ${l.text.replace(/\|/g, '/')}${l.at ? ` (${l.at})` : ''}${l.picture ? ` (picture: ${l.picture})` : ''} | ${l.numbers.join(', ')} | ${l.names.join(', ')} |`);
  return L.join('\n') + '\n';
}

export function writeLock(dir, lock) {
  fs.writeFileSync(path.join(dir, 'lock.json'), JSON.stringify(lock, null, 2) + '\n');
  fs.writeFileSync(path.join(dir, 'lock.md'), lockMarkdown(lock));
}
export const readLock = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'lock.json'), 'utf8'));
