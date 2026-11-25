// start: a run folder for one Korean source and the languages you want.
//   source/      your Korean post, .srt or notes, copied
//   lock.md      every Korean line numbered, with the numbers and names a post may use (lock.json for the check)
//   voice/       your Korean voice sheet and one sheet per language made from it
//   <lang>/<platform>.md   one draft per platform, still empty ({{write}})
//   BRIEF.md     what your agent does next
import fs from 'node:fs';
import path from 'node:path';
import {postfile as P} from './writer.mjs';
import {LANGS, langList} from './lang.mjs';
import {buildLock, writeLock} from './lock.mjs';
import {buildSheets, DEFAULT_REGISTER} from './voice.mjs';
import {loadSettings} from './check.mjs';

export const DEFAULT_FOR = {en: ['linkedin', 'x'], ja: ['note', 'x'], es: ['linkedin', 'x']};

// "x,linkedin" for every language, or "en:x,substack;ja:note,zenn;es:x"
export function platformPlan(spec, langs, platforms) {
  const plan = {};
  if (!spec) { for (const l of langs) plan[l] = DEFAULT_FOR[l].filter((k) => platforms[l]?.[k]); return plan; }
  if (/:/.test(spec)) {
    for (const chunk of spec.split(/[;\s]+/).filter(Boolean)) {
      const [l, list] = chunk.split(':');
      const lang = langList(l)[0];
      if (!langs.includes(lang)) continue;
      plan[lang] = list === 'all' ? Object.keys(platforms[lang]) : list.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    }
    for (const l of langs) if (!plan[l]) plan[l] = DEFAULT_FOR[l];
  } else {
    const want = spec === 'all' ? null : spec.split(',').map((s) => s.trim().toLowerCase());
    for (const l of langs) plan[l] = want ? want.filter((k) => platforms[l]?.[k]) : Object.keys(platforms[l]);
    for (const l of langs) if (!plan[l].length) throw new Error(`none of ${spec} is a ${LANGS[l].name} platform. Known: ${Object.keys(platforms[l]).join(', ')}`);
  }
  for (const l of langs) for (const k of plan[l]) if (!platforms[l]?.[k]) throw new Error(`unknown platform ${l}:${k}. Known for ${l}: ${Object.keys(platforms[l] || {}).join(', ')}`);
  return plan;
}

export function skeleton(lang, key, p) {
  const count = p.count === 'x-weighted' ? `weighted characters${lang === 'ja' ? ' (Japanese letters count 2)' : ''}` : 'characters';
  const how = {
    chain: `Write one post, then a line with only --- , then the next post (a thread, up to ${p.maxParts}). Up to ${p.maxChars} ${count} and ${p.maxImages} pictures per post.`,
    article: `Start with "# Title"${p.subtitle ? ', then a line "subtitle: ..."' : ''}. "## Heading" for sections, an [image: ...] line between paragraphs.${p.tags.max ? ` End with "tags: a, b" (up to ${p.tags.max}).` : ' No tags.'}`,
    single: `One post, up to ${p.maxChars} ${count}. Pictures go in [image: ...] lines. End with "tags: a, b" (up to ${p.tags.max}).`,
  }[p.kind];
  return `<!-- ${p.name}. ${how}
Tone: ${p.tone}
Read ../voice/${lang}.md first. Re-write from the Korean, do not translate line by line.
Numbers and names only as ../lock.md has them. A quote of the source gets its line mark right after it: "..." [ko:12]. A quote card: [image: quote "..." ko:14].
Pictures: [image: frame 03:12 "caption"]  [image: stat "500" "label"]  [image: title "headline" "small line"]  [image: steps "one" "two"]  [image: file photo.jpg]
Replace the line below. -->
${P.PLACEHOLDER}
`;
}

const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'run';
const today = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');

export function start({sources, to = 'en,ja,es', for: spec, voice, name, out = 'out', title, slug, registers = {}, resume = false, log = console.log}) {
  if (!sources?.length) throw new Error('Give your Korean post, .srt or notes: start my-post.md [video.srt]');
  const files = sources.map((f) => path.resolve(f));
  for (const f of files) if (!fs.existsSync(f)) throw new Error('not found: ' + f);
  for (const f of voice || []) if (!fs.existsSync(f)) throw new Error('voice file not found: ' + f);
  const langs = langList(to);
  const {platforms, rules} = loadSettings(null);
  const plan = platformPlan(spec, langs, platforms);
  const dir = path.resolve(out, `${today()}_${slug || slugify(title || path.basename(files[0]).replace(/\.[^.]+$/, ''))}`);
  if (fs.existsSync(path.join(dir, 'run.json')) && !resume) throw new Error(`${dir} already exists. Use --resume to add to it, or --slug for a new folder.`);
  fs.mkdirSync(path.join(dir, 'source'), {recursive: true});
  const copied = files.map((f) => { const d = path.join(dir, 'source', path.basename(f)); if (path.resolve(f) !== d) fs.copyFileSync(f, d); return d; });
  const lock = buildLock(copied, {dirs: [dir], allowNumbers: rules.allowNumbers || [], claimsKo: rules.claimsKo || []});
  writeLock(dir, lock);
  // the voice: your own transcripts or writer voice.md; without one, a try-out sheet from the source subtitles
  let voiceFrom = voice?.length ? voice : copied.filter((f) => /\.(srt|vtt)$/i.test(f));
  let voiceNote = '';
  if (voiceFrom.length) {
    try { buildSheets(voiceFrom, {langs, name, registers, outDir: path.join(dir, 'voice')}); voiceNote = voice?.length ? 'from the voice files you gave' : 'a try-out sheet from the source subtitles'; }
    catch (e) { if (voice?.length) throw e; voiceNote = 'none yet (' + e.message + ')'; voiceFrom = []; }
  } else voiceNote = 'none yet: give --voice with your own transcripts or your connect-ai-writer voice.md';
  for (const l of langs) {
    fs.mkdirSync(path.join(dir, l), {recursive: true});
    for (const k of plan[l]) { const f = path.join(dir, l, `${k}.md`); if (!fs.existsSync(f)) fs.writeFileSync(f, skeleton(l, k, platforms[l][k])); }
  }
  const run = {kind: 'localize', title: title || path.basename(files[0]), sources: copied.map((f) => path.relative(dir, f)), langs, platforms: plan, registers: Object.fromEntries(langs.map((l) => [l, registers[l] || DEFAULT_REGISTER[l]])), langNames: Object.fromEntries(langs.map((l) => [l, LANGS[l].name])), voice: voiceNote, created: new Date().toISOString()};
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify(run, null, 2) + '\n');
  fs.writeFileSync(path.join(dir, 'BRIEF.md'), brief(run, lock));
  log(`Run folder: ${dir}`);
  log(`  fact lock: ${lock.lines.length} Korean lines, numbers ${lock.numbers.join(', ') || 'none'}`);
  log(`  voice: ${voiceNote}`);
  for (const l of langs) log(`  ${l}: ${plan[l].map((k) => `${l}/${k}.md`).join(', ')}`);
  log('Next: read BRIEF.md and write each draft.');
  return {dir, run, lock};
}

function brief(run, lock) {
  return `# Brief: ${run.title}

You are the localization employee. Turn the Korean source into posts that read as if a native writer in each language wrote them. Re-write, never translate line by line.

1. Read lock.md (the Korean lines, numbered) and the source files in source/.
2. For each language, read voice/<lang>.md. Speech level: ${run.langs.map((l) => `${l} ${run.registers[l]}`).join(', ')}.
3. Write each draft (${run.langs.map((l) => run.platforms[l].map((k) => `${l}/${k}.md`).join(', ')).join(', ')}). Keep the story and every fact; change the order, the examples of phrasing and the length to fit how people write on that platform in that country.
4. Numbers: only ${lock.numbers.join(', ') || 'none'} (as the source has them). Names: only what the source says. A quote of the source gets [ko:N] after it.
5. Run: check <this folder>. Fix every FIX. Then humanize --lang <lang> on any draft that scores above 2.
6. Run: review <this folder>. Get a second native read of review/<lang>.prompt.md (another model, or a native speaker), save it as review/<lang>.answer.md, fix, check again.
7. Run: preview <this folder>. Show the user index.html. Nothing is posted; the paste-ready text is in <lang>/<platform>.paste.txt.
`;
}
