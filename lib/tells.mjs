// tells: what makes a post in English, Japanese or Spanish sound machine-written or machine-translated.
// The marking engine is connect-ai-writer's humanize (patterns, quoted text not counted, your own words kept);
// the lists in tells/<lang>.json and the rhythm and speech-level checks for each language are ours.
import fs from 'node:fs';
import path from 'node:path';
import {humanize, check} from './writer.mjs';
import {KIT} from './name.mjs';
import {sentences, jaRegister, esAddress, enContractions, numbersIn, latinNames} from './lang.mjs';

const FLAGS = {en: 'giu', es: 'giu', ja: 'gu'};
export function tellsFile(lang, dirs = []) {
  for (const d of dirs.filter(Boolean)) { const f = path.join(d, `tells.${lang}.json`); if (fs.existsSync(f)) return f; }
  return path.join(KIT, 'tells', `${lang}.json`);
}
export function loadTells(lang, dirs = []) {
  const f = tellsFile(lang, dirs);
  if (!fs.existsSync(f)) throw new Error(`no tell list for "${lang}" (${f})`);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  return [...(j.patterns || []), ...(j.any || [])].map((p) => ({...p, rx: new RegExp(p.re, p.flags || FLAGS[lang] || 'giu')}));
}

const WEIGHT = {strong: 3, medium: 1};
// quotes the way each language writes them: "..." “...” 「...」 『...』 «...»
export function quoteSpans(line) {
  return [...line.matchAll(/"[^"\n]+"|“[^”\n]+”|「[^」\n]+」|『[^』\n]+』|«[^»\n]+»/g)].map((m) => [m.index, m.index + m[0].length]);
}

function rhythm(text, lang, {register} = {}) {
  const out = [];
  const body = text.replace(/^#.*$/gm, '').replace(/^\s*\[(image|img)\s*:.*\]\s*$/gim, '').replace(/^\s*(tags|subtitle|keyword)\s*:.*$/gim, '');
  const sents = sentences(body, lang);
  const size = (s) => (lang === 'ja' ? [...s].length : s.split(/\s+/).filter(Boolean).length);
  const lens = sents.map(size);
  const mean = lens.reduce((a, b) => a + b, 0) / Math.max(1, lens.length);
  const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, lens.length));
  if (sents.length >= 6 && mean > (lang === 'ja' ? 12 : 5) && sd / mean < 0.3) out.push({id: 'flat-rhythm', family: 'rhythm', severity: 'medium', hint: `Sentences are all about the same length (${Math.round(mean)} ${lang === 'ja' ? 'letters' : 'words'}, spread ${Math.round((sd / mean) * 100)} %). Mix a very short one with a longer one.`});
  // the same ending (ja) or the same first word (en, es) again and again
  let run = 1, worst = 1, what = '';
  for (let i = 1; i < sents.length; i++) {
    const key = (s) => (lang === 'ja' ? s.replace(/[。！？!?」』\s]+$/, '').slice(-2) : (s.replace(/^[^\p{L}]+/u, '').split(/\s+/)[0] || '').toLowerCase());
    const a = key(sents[i - 1]), b = key(sents[i]);
    run = a && a === b ? run + 1 : 1;
    if (run > worst) { worst = run; what = b; }
  }
  if (worst >= 3) out.push({id: lang === 'ja' ? 'same-ending' : 'same-opener', family: 'rhythm', severity: 'medium', hint: lang === 'ja' ? `${worst} sentences in a row end with 「${what}」. Vary them: 〜んです, 〜ですよね, 〜でした, or end on a noun.` : `${worst} sentences in a row start with "${what}". Start a few differently.`});
  if (lang === 'ja') {
    const regs = sents.map(jaRegister);
    const polite = regs.filter((r) => r === 'polite').length, plain = regs.filter((r) => r === 'plain').length, known = polite + plain;
    const want = register || 'desu-masu';
    if (known >= 5 && polite / known >= 0.2 && plain / known >= 0.2) out.push({id: 'mixed-register', family: 'speech level', severity: 'medium', hint: `Mixed speech levels: です/ます ${polite}, だ/である ${plain}. Pick one.`});
    else if (known >= 3 && want === 'desu-masu' && plain / known > 0.5) out.push({id: 'register', family: 'speech level', severity: 'medium', hint: `The voice sheet says です/ます, but ${plain} of ${known} sentences end in だ/である form.`});
    else if (known >= 3 && want === 'da' && polite / known > 0.5) out.push({id: 'register', family: 'speech level', severity: 'medium', hint: `The voice sheet says だ/である, but ${polite} of ${known} sentences end in です/ます.`});
  }
  if (lang === 'es') {
    const a = esAddress(body), want = register || 'tu';
    if (want === 'tu' && a.usted) out.push({id: 'register', family: 'speech level', severity: 'medium', hint: `"usted" ${a.usted} time(s) in a post written in tú. Pick one (ustedes for everyone is fine).`});
    if (want === 'usted' && a.tu >= 2) out.push({id: 'register', family: 'speech level', severity: 'medium', hint: `tú forms ${a.tu} time(s) in a post written in usted.`});
    if (a.vosotros && want !== 'vosotros') out.push({id: 'register', family: 'speech level', severity: 'medium', hint: `vosotros forms (${a.vosotros}) are Spain only; the voice sheet writes for everyone (ustedes).`});
  }
  if (lang === 'en') {
    const c = enContractions(body);
    if (c.full >= 4 && c.short === 0) out.push({id: 'no-contractions', family: 'rhythm', severity: 'medium', hint: `${c.full} full forms (it is, do not, I am) and no contractions. Spoken English says it's, don't, I'm.`});
  }
  return {out, stats: {sentences: sents.length, meanLength: Math.round(mean), spread: mean ? Math.round((sd / mean) * 100) : 0, unit: lang === 'ja' ? 'letters' : 'words'}};
}

// own: text in this language you really wrote or said (a marked phrase in it is yours, not a tell)
export function analyze(text, lang, {patterns = loadTells(lang), own = '', register} = {}) {
  const r = humanize.analyze(text, {patterns, own, never: []});
  // writer counts only "..." and “...” as quotes; here 「」 『』 « » are quotes too
  const lines = text.replace(/\r/g, '').split('\n');
  const findings = [], quoted = [...r.quoted];
  for (const f of r.findings) {
    const spans = quoteSpans(lines[f.line - 1] || '');
    if (spans.some(([a, b]) => f.col - 1 >= a && f.col - 1 + f.match.length <= b)) quoted.push({...f, severity: 'quoted', hint: 'quoted (not counted)'});
    else findings.push(f);
  }
  const R = rhythm(text, lang, {register});
  const chars = [...text].length;
  const weight = findings.reduce((a, f) => a + WEIGHT[f.severity], 0) + R.out.reduce((a, f) => a + WEIGHT[f.severity], 0);
  const per1k = Math.round((weight / Math.max(1, chars)) * 1000 * 10) / 10;
  return {lang, findings, quoted, rhythm: R.out, stats: {chars, ...R.stats}, score: per1k, grade: per1k <= 2 ? 'sounds like a person' : per1k <= 8 ? 'some tells' : 'sounds machine-written'};
}

// before vs after in the same language: numbers, names and quotes kept, nothing new added
export function compare(before, after, lang, opts = {}) {
  const A = analyze(before, lang, opts), B = analyze(after, lang, opts);
  const lost = [];
  const nb = numbersIn(before, lang), na = numbersIn(after, lang);
  for (const n of nb) if (!na.has(n)) lost.push({kind: 'number', value: n});
  for (const n of na) if (!nb.has(n)) lost.push({kind: 'new number', value: n});
  const flat = (t) => t.replace(/\s+/g, ' ');
  for (const line of before.split('\n')) for (const [a, b] of quoteSpans(line)) { const q = line.slice(a + 1, b - 1); if ([...q].length >= 4 && !flat(after).includes(flat(q))) lost.push({kind: 'quote', value: q}); }
  const nameA = latinNames(after, lang);
  for (const [w, kind] of latinNames(before, lang)) if (kind === 'strong' && !nameA.has(w) && !after.includes(w)) lost.push({kind: 'name', value: w});
  return {before: A, after: B, lost, kept: !lost.length, better: B.score < A.score};
}

export const reportLines = (r) => humanize.reportLines(r);
export const humanizeHtml = (o) => humanize.humanizeHtml(o).replace('<html lang="ko">', `<html lang="${o.result.lang || 'en'}">`).replace('connect-ai-writer · humanize', `connect-ai-localizer · tells · ${o.result.lang || ''}`);
export {check};
