// review: a second native read. For each language one prompt file with the Korean source, the voice sheet brief
// and every draft, asking a native editor (another model, or a person) for meaning changes, unnatural lines,
// machine tells, speech level and platform fit, plus a short back-translation. The answer goes to
// review/<lang>.answer.md and starts with "VERDICT: PASS" or "VERDICT: FIX". This kit never sends it anywhere itself.
import fs from 'node:fs';
import path from 'node:path';
import {LANGS} from './lang.mjs';
import {pasteText} from './preview.mjs';
import {loadSettings} from './check.mjs';

export function reviewPrompt(dir, lang) {
  const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(dir, 'lock.json'), 'utf8'));
  const {platforms} = loadSettings(dir);
  const L = LANGS[lang];
  const sheetF = path.join(dir, 'voice', `${lang}.md`);
  const sheet = fs.existsSync(sheetF) ? fs.readFileSync(sheetF, 'utf8') : '';
  const brief = (sheet.match(/## Five-line brief\n\n```\n([\s\S]*?)```/) || [])[1] || '';
  const drafts = run.platforms[lang].map((k) => {
    const md = fs.readFileSync(path.join(dir, lang, `${k}.md`), 'utf8');
    return `### ${platforms[lang][k].name} (${lang}/${k}.md)\n\n${pasteText(md, platforms[lang][k])}`;
  }).join('\n\n');
  return `Answer in plain text only. Do not use tools, do not run commands, do not open links.

You are a native ${L.name} editor who also reads Korean. Below are a Korean source and posts written from it in ${L.name}.
The posts are meant to read as if a native ${L.name} writer wrote them for each platform, in the author's own voice. They are re-written, not translated.

What to look for, in this order:
1. Meaning: anything that says more, less or other than the Korean source (a number, a name, who did what, up or down, a promise the source does not make).
2. Native feel: a line no native writer would write (word choice, word order, a calque from Korean or English, odd politeness).
3. Machine tells: stock openers and closers, hype words, "not X but Y" staging, hedges, connectors at every sentence start.
4. Speech level: ${run.registers[lang]} all the way (see the brief), no mixing.
5. Platform fit: length, first line, how people really post there.

Answer in this format and nothing else:
VERDICT: PASS (nothing a native editor would change) or FIX
FINDINGS:
- [file] "exact phrase from the post" -> what a native writer would write instead. Why: meaning | native | tell | level | platform
BACK-TRANSLATION:
- [file] two or three Korean lines that say what the post says, so the author can compare with the source

## Author voice brief (${L.name})
${brief.trim() || '(no voice sheet)'}

## Korean source (numbered lines)
${lock.lines.map((l) => `${l.n}. ${l.text}`).join('\n')}

## Posts in ${L.name}
${drafts}
`;
}

export function writeReviewPrompts(dir, {only} = {}) {
  const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
  fs.mkdirSync(path.join(dir, 'review'), {recursive: true});
  const out = [];
  for (const lang of run.langs) {
    if (only && !only.includes(lang)) continue;
    const f = path.join(dir, 'review', `${lang}.prompt.md`);
    fs.writeFileSync(f, reviewPrompt(dir, lang));
    out.push(f);
  }
  return out;
}
