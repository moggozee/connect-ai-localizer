// check: one localized post against its platform and against the Korean source.
// Platform limits, pictures, emoji, long dashes and first lines: connect-ai-writer's own checkPost, called as is.
// Then the fact lock across languages (numbers, up/down words, names, marked quotes), Korean left in the text,
// the machine tells of that language, its speech level, and whether a second native read happened.
import fs from 'node:fs';
import path from 'node:path';
import {check as C, postfile as P} from './writer.mjs';
import {KIT} from './name.mjs';
import {numbersIn, spelledNumbers, directionClashes, latinNames, SOURCE_MARK} from './lang.mjs';
import {analyze, quoteSpans} from './tells.mjs';
import {loadNames, contains} from './lock.mjs';
import {registerOf} from './voice.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const strip = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith('_')));
export function loadSettings(dir) {
  const pick = (name) => [dir && path.join(dir, name), path.join(KIT, name)].find((f) => f && fs.existsSync(f));
  const platforms = strip(read(pick('platforms.json')));
  for (const l of Object.keys(platforms)) platforms[l] = strip(platforms[l]);
  return {platforms, rules: read(pick('rules.json')), names: loadNames([dir])};
}

// a quote: "...", “...”, 「...」, 『...』 or « ... », long enough to be someone's words, not one term
const isQuoteLong = (q, lang) => (lang === 'ja' ? [...q].length >= 8 : q.trim().split(/\s+/).length >= 3);
const MARK_AFTER = /^\s{0,2}\[ko:\s*(\d+(?:\s*[-,]\s*\d+)*)\s*\]/;
export function marksOf(s) {
  const out = [];
  for (const part of s.split(',')) { const [a, b] = part.split('-').map((x) => Number(x.trim())); for (let n = a; n <= (b || a); n++) out.push(n); }
  return out;
}
const word = (w) => new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu');

export function checkDraft({lang, key, md, platform, lock, rules, names, sheet = '', patterns}) {
  const F = [];
  const P_ = platform.name;
  const add = (rule, part, message, fix = '', fallback = 'fail') => {
    const level = rules[rule] || fallback;
    if (level === 'off') return;
    F.push({lang, platform: key, rule, level, part, message, fix});
  };
  // meta lines only this kit reads
  let subtitle = '';
  const body = md.replace(/^\s*subtitle\s*:\s*(.*)$/im, (m, s) => { subtitle = s.trim(); return ''; });
  const clean = body.replace(SOURCE_MARK, '').replace(/\s+ko:\d+(?=[\s\]])/g, '').replace(/[ \t]+$/gm, '');

  // 1. the writer's own platform check, with the Korean-only fact rules handed to this kit
  const post = P.parsePost(clean, platform);
  if (post.placeholder || !post.parts.length) { add('placeholder', null, `${P_}: ${lang}/${key}.md is ${post.placeholder ? 'still the empty template' : 'empty'}.`, 'Write the draft (read BRIEF.md), then run check again.'); return {findings: F, tells: null}; }
  const wrules = {...rules, numbersInSource: 'off', quotesInSource: 'off', directionInSource: 'off', bannedPhrases: 'off', claimWords: 'off', watchPhrases: 'warn', cornerBrackets: lang === 'ja' ? rules.cornerBracketsJa || 'off' : rules.cornerBrackets, claims: {}};
  for (const f of C.checkPost({key, post, platform, source: {lines: lock.lines}, rules: wrules, banned: {}, never: []})) {
    if (f.rule === 'noImages' && !platform.minImages) continue;
    const message = lang === 'ja' ? f.message.replace('Korean letters count 2', 'Japanese letters count 2') : f.message.replace(' (Korean letters count 2)', '');
    F.push({...f, lang, message});
  }
  if (platform.subtitle && !subtitle && post.parts.length && !post.placeholder) add('hooks', null, `${P_}: no "subtitle:" line (the grey line under the title).`, 'Add one that adds to the title, not repeats it.', 'warn');
  if (platform.titleMax && [...(post.title || '')].length > platform.titleMax) add('limits', null, `${P_}: the title is ${[...post.title].length} characters; the limit is ${platform.titleMax}.`, 'Cut the title.');

  // 2. the fact lock, part by part (marks kept so quotes can be traced)
  const marked = P.parsePost(body, platform);
  const srcNums = new Set([...lock.numbers, ...(rules.allowNumbers || []).map(String)]);
  const lockLines = new Map(lock.lines.map((l) => [l.n, l]));
  const where = (i) => (platform.kind === 'chain' ? `post ${i + 1}` : platform.kind === 'article' ? 'the article' : 'the post');
  const srcLower = lock.text.toLowerCase();
  const allowed = new Set([...(names.always || []), ...(rules.allowNames || [])].flatMap((n) => n.split(/\s+/)).map((w) => w.toLowerCase()));
  // names.json can grow after the lock was made, so the Korean spellings are looked up again here
  const glossHit = new Set(names.names.map((e, gi) => (e.ko.some((k) => contains(lock.text, k)) ? gi : -1)).filter((gi) => gi >= 0));
  marked.parts.forEach((p, i) => {
    const all = [p.text, ...p.images.map(P.imageWords), ...(i === 0 ? [post.title, subtitle, ...post.tags] : [])].filter(Boolean).join('\n');
    for (const n of numbersIn(all, lang)) if (!srcNums.has(n)) add('numbersInSource', i, `${P_} ${where(i)}: the number ${n} is not in your Korean source.`, 'Use only numbers from lock.md, or take it out.');
    for (const n of spelledNumbers(all, lang)) if (!srcNums.has(n)) add('spelledNumbers', i, `${P_} ${where(i)}: a number written as a word (${n}) is not in your Korean source.`, 'Check it against lock.md.', 'warn');
    for (const c of directionClashes([p.text, ...p.images.map(P.imageWords)].join('\n'), lang, lock.text)) add('directionInSource', i, `${P_} ${where(i)}: ${c.num} goes ${c.said} here, but ${c.source} in your Korean source ("${c.sourceSentence.slice(0, 60)}").`, 'Say it the way the source says it.');
    if (/[가-힣]/.test(all)) add('hangul', i, `${P_} ${where(i)}: Korean letters are left in the text ("${(all.match(/[^\n]{0,8}[가-힣]+[^\n]{0,8}/) || [''])[0].trim()}").`, `Write it in ${lang === 'ja' ? 'Japanese' : lang === 'es' ? 'Spanish' : 'English'}.`);
    // quotes in the text need [ko:N]; quote cards need ko:N
    for (const line of p.text.split('\n')) for (const [a, b] of quoteSpans(line)) {
      const q = line.slice(a + 1, b - 1);
      if (!isQuoteLong(q, lang)) continue;
      const m = line.slice(b).match(MARK_AFTER);
      if (!m) { add('quotesMarked', i, `${P_} ${where(i)}: the quote "${q.slice(0, 40)}" has no source mark.`, 'Put [ko:N] right after it (N = the line in lock.md it says), or drop the quote marks if it is not a quote.'); continue; }
      checkQuote(q, marksOf(m[1]), i);
    }
    for (const d of p.images.filter((x) => x.kind === 'quote')) {
      const ref = (d.args || []).find((x) => /^ko:\d+/.test(x));
      if (!ref) { add('quotesMarked', i, `${P_} ${where(i)}: the quote card "${(d.text || '').slice(0, 40)}" has no source mark.`, 'Add ko:N to the line, like [image: quote "..." ko:14].'); continue; }
      checkQuote(d.text || '', marksOf(ref.slice(3)), i);
    }
    function checkQuote(q, ns, i) {
      const bad = ns.filter((n) => !lockLines.has(n));
      if (bad.length) { add('quotesMarked', i, `${P_} ${where(i)}: [ko:${bad.join(',')}] is not a line in lock.md.`, 'Use the line number from lock.md.'); return; }
      const have = new Set(ns.flatMap((n) => lockLines.get(n).numbers));
      for (const n of numbersIn(q, lang)) if (!have.has(n)) add('quoteNumbers', i, `${P_} ${where(i)}: the quote has ${n}, but line ${ns.join(',')} of your source does not.`, 'A quote says what that line says.');
    }
    // names: in the source, in names.json with their Korean spelling in the source, or your own brand
    const named = [p.text, ...p.images.map(P.imageWords), ...(i === 0 ? [post.title, subtitle] : [])].filter(Boolean).join('\n');
    const glossBad = new Set();
    names.names.forEach((e, gi) => {
      if (glossHit.has(gi)) return;
      for (const v of e[lang] || []) if (!(names.always || []).includes(v) && word(v).test(named) && !srcLower.includes(v.toLowerCase())) { glossBad.add(v.toLowerCase()); add('namesInSource', i, `${P_} ${where(i)}: "${v}" is not in your Korean source.`, 'Only names the source has.'); }
    });
    for (const [w, kind] of latinNames(named, lang)) {
      const lw = w.toLowerCase();
      if (word(w).test(lock.text) || allowed.has(lw) || glossBad.has(lw)) continue;
      if ([...glossHit].some((gi) => (names.names[gi][lang] || []).some((v) => v.toLowerCase().split(/\s+/).includes(lw)))) continue;
      if (kind === 'strong') add('namesInSource', i, `${P_} ${where(i)}: "${w}" is not a name in your Korean source.`, 'Take it out, or add it to names.json with its Korean spelling if the source says it.');
      else add('capitalWords', i, `${P_} ${where(i)}: "${w}" looks like a name that is not in your Korean source.`, 'Fine if it is an ordinary word; if it is a name, check it.', 'warn');
    }
    for (const c of (rules.claims || {})[lang] || []) if (word(c).test(all) && !(lock.claims || []).length) add('claimWords', i, `${P_} ${where(i)}: "${c}" is a strong claim your Korean source does not make.`, 'Take it out, or say only what you said.', 'warn');
  });

  // 3. machine tells and speech level of this language (punctuation is already checked above)
  const t = analyze(clean.replace(/^\s*\[(image|img)\s*:.*\]\s*$/gim, '').replace(/^\s*(tags|subtitle)\s*:.*$/gim, ''), lang, {patterns, register: registerOf(sheet) || undefined});
  for (const f of t.findings) if (!['emdash', 'emoji', 'corner'].includes(f.id)) add(f.severity === 'strong' ? 'aiTells' : 'aiTellsMedium', null, `${P_} line ${f.line}: "${f.match}" (${f.family}). ${f.hint}`, '', f.severity === 'strong' ? 'fail' : 'warn');
  for (const r of t.rhythm) add(['register', 'mixed-register'].includes(r.id) ? 'register' : 'rhythm', null, `${P_}: ${r.hint}`, '', 'warn');
  const seen = new Set();
  return {findings: F.filter((f) => { const k = f.rule + f.part + f.message; if (seen.has(k)) return false; seen.add(k); return true; }), tells: {score: t.score, grade: t.grade, stats: t.stats}};
}

export function reviewState(dir, lang) {
  const f = path.join(dir, 'review', `${lang}.answer.md`);
  if (!fs.existsSync(f)) return {done: false};
  const t = fs.readFileSync(f, 'utf8');
  const v = (t.match(/VERDICT\s*:\s*(PASS|FIX)/i) || [])[1];
  return {done: true, verdict: v ? v.toUpperCase() : null, file: f};
}

export function checkRun(dir, {only} = {}) {
  const run = read(path.join(dir, 'run.json'));
  const {platforms, rules, names} = loadSettings(dir);
  const lock = read(path.join(dir, 'lock.json'));
  const results = [];
  for (const lang of run.langs) {
    if (only && !only.includes(lang)) continue;
    const sheetFile = path.join(dir, 'voice', `${lang}.md`);
    const sheet = fs.existsSync(sheetFile) ? fs.readFileSync(sheetFile, 'utf8') : '';
    for (const key of run.platforms[lang]) {
      const platform = platforms[lang]?.[key];
      if (!platform) throw new Error(`unknown platform ${lang}.${key}. Known: ${Object.keys(platforms[lang] || {}).join(', ')}`);
      const file = path.join(dir, lang, `${key}.md`);
      const md = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : P.PLACEHOLDER;
      const r = checkDraft({lang, key, md, platform, lock, rules, names, sheet});
      results.push({lang, key, file: path.relative(dir, file), ...r});
    }
    const rv = reviewState(dir, lang);
    const add = (rule, message, fix) => { const level = rules[rule] || 'warn'; if (level !== 'off') results.push({lang, key: 'review', file: `review/${lang}.answer.md`, findings: [{lang, platform: 'review', rule, level, part: null, message, fix}], tells: null}); };
    if (!rv.done) add('noReview', `${run.langNames?.[lang] || lang}: no second native read yet (review/${lang}.answer.md).`, 'Run review, give the prompt to a second model or a native speaker, save the answer.');
    else if (rv.verdict === 'FIX') add('reviewFix', `${lang}: the second read says FIX (review/${lang}.answer.md).`, 'Fix what it found, run check again, and get a new read.');
  }
  const all = results.flatMap((r) => r.findings);
  const out = {checked: new Date().toISOString(), fails: all.filter((f) => f.level === 'fail').length, warns: all.filter((f) => f.level === 'warn').length, results};
  fs.writeFileSync(path.join(dir, 'check.json'), JSON.stringify(out, null, 2) + '\n');
  return out;
}

export function reportText(out) {
  const L = [];
  L.push(out.fails ? `${out.fails} thing(s) to fix, ${out.warns} to look at.` : out.warns ? `Ready to save as drafts. ${out.warns} thing(s) to look at.` : 'Ready to save as drafts. Every check passed.');
  for (const r of out.results) {
    const head = r.key === 'review' ? `${r.lang} review` : `${r.lang}/${r.key}${r.tells ? ` (tells ${r.tells.score} per 1,000 letters, ${r.tells.grade})` : ''}`;
    if (!r.findings.length) { L.push(`OK   ${head}`); continue; }
    L.push(`--   ${head}`);
    for (const f of [...r.findings.filter((x) => x.level === 'fail'), ...r.findings.filter((x) => x.level === 'warn')]) L.push(`${f.level === 'fail' ? 'FIX ' : 'LOOK'} ${f.message}${f.fix ? '  ' + f.fix : ''}`);
  }
  return L.join('\n');
}
