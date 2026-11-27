#!/usr/bin/env node
// connect-ai-localizer: your Korean post, written again in English, Japanese and Spanish by a native-sounding hand.
import fs from 'node:fs';
import path from 'node:path';
import {KIT, KIT_NAME, VERSION} from '../lib/name.mjs';
import {banner} from '../lib/banner.mjs';

const argv = process.argv.slice(2);
const VALUE = ['to', 'for', 'voice', 'name', 'out', 'title', 'slug', 'lang', 'after', 'ja', 'es', 'agent', 'dir', 'only', 'register'];
const opts = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    const [k, v] = a.slice(2).split(/=(.*)/s);
    if (v !== undefined) opts[k] = v;
    else if (VALUE.includes(k) && argv[i + 1] != null && !argv[i + 1].startsWith('--')) opts[k] = argv[++i];
    else opts[k] = true;
  } else pos.push(a);
}
const cmd = pos.shift();
const list = (v) => (v ? String(v).split(',').map((s) => s.trim()).filter(Boolean) : null);

const HELP = `${KIT_NAME} ${VERSION} by CONNECT AI LAB
Your Korean post or your video's Korean subtitles, written again in English, Japanese and Spanish
the way a native writer would write them. Drafts only; it never posts.

  start <korean post.md | .srt | notes.md ...>   a run folder: fact lock, voice sheets, one empty draft per platform
        --to en,ja,es   --for "en:linkedin,x;ja:note,x;es:linkedin,x"   --voice <your transcripts or writer voice.md>
        --name "AI Mentor Jay"   --ja desu-masu|da   --es tu|usted|vosotros   --out out   --title "..."
  check <run folder>            every draft: platform limits, numbers / names / quotes / up-down words vs the Korean,
                                machine tells of that language, speech level, second read done
  humanize <file> --lang en|ja|es [--after rewrite.md]   what sounds machine-written; --after proves facts were kept
  review <run folder>           one prompt per language for a second native read (save the answer as review/<lang>.answer.md)
  preview <run folder>          index.html with the Korean next to every language, and <lang>/<platform>.paste.txt
  voice <transcripts | voice.md> --to en,ja,es --out voice/   voice sheets per language from your Korean voice
  lock <korean files ...>       print the fact lock
  platforms [--lang ja]         the platforms and their limits
  demo                          a finished example run (English, Japanese, Spanish), checked, with its page
  install-skill [--agent claude,codex,antigravity,cursor | --dir <folder>]   remove-skill

Install the skill: npx github:wonseokjung/connect-ai-localizer install-skill`;

async function main() {
  if (!cmd || cmd === 'help' || opts.help) { console.log(banner()); console.log(HELP); return; }
  if (cmd === 'version' || opts.version) { console.log(VERSION); return; }
  switch (cmd) {
    case 'start': {
      const {start} = await import('../lib/start.mjs');
      start({sources: pos, to: opts.to || 'en,ja,es', for: opts.for, voice: list(opts.voice), name: opts.name, out: opts.out || 'out', title: opts.title, slug: opts.slug, resume: !!opts.resume, registers: {ja: opts.ja, es: opts.es}});
      return;
    }
    case 'check': {
      const dir = path.resolve(pos[0] || '.');
      const {checkRun, reportText} = await import('../lib/check.mjs');
      const out = checkRun(dir, {only: list(opts.only)});
      console.log(reportText(out));
      if (!opts['no-preview']) { const {writePreview} = await import('../lib/preview.mjs'); console.log(`\nPage: ${writePreview(dir).index}`); }
      process.exitCode = out.fails ? 1 : 0;
      return;
    }
    case 'humanize': {
      const file = pos[0];
      if (!file || !opts.lang) throw new Error('humanize <file> --lang en|ja|es [--after rewrite.md]');
      const T = await import('../lib/tells.mjs');
      const {langList} = await import('../lib/lang.mjs');
      const lang = langList(opts.lang)[0];
      // a draft's picture, tags and subtitle lines are not prose
      const prose = (f) => fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*\[(image|img)\s*:.*\]\s*$/gim, '').replace(/^\s*(tags|subtitle)\s*:.*$/gim, '');
      const text = prose(file);
      const result = T.analyze(text, lang, {register: opts.register});
      let afterText = null, cmp = null;
      if (opts.after) { afterText = prose(opts.after); cmp = T.compare(text, afterText, lang, {register: opts.register}); }
      const r = cmp ? cmp.after : result;
      console.log(`${lang}: ${r.score} per 1,000 letters (${r.grade}), ${r.findings.length} mark(s)`);
      for (const l of T.reportLines(r)) console.log(l);
      if (cmp) console.log(cmp.kept ? 'Facts kept: every number, quote and name is still there, nothing new added.' : `Changed facts: ${cmp.lost.map((x) => x.kind + ' ' + x.value).join(', ')}`);
      const out = path.resolve(opts.out || file.replace(/\.[^.]+$/, '') + '.tells.html');
      fs.writeFileSync(out, T.humanizeHtml({file, text, result, afterText, cmp}));
      console.log(`Page: ${out}`);
      process.exitCode = (cmp && !cmp.kept) || r.findings.some((f) => f.severity === 'strong') ? 1 : 0;
      return;
    }
    case 'review': {
      const {writeReviewPrompts} = await import('../lib/review.mjs');
      const files = writeReviewPrompts(path.resolve(pos[0] || '.'), {only: list(opts.only)});
      for (const f of files) console.log(`Prompt: ${f}`);
      console.log('Give each prompt to a second reader (another model or a native speaker). Save the answer next to it as <lang>.answer.md, starting with VERDICT: PASS or VERDICT: FIX.');
      return;
    }
    case 'preview': {
      const {writePreview} = await import('../lib/preview.mjs');
      const r = writePreview(path.resolve(pos[0] || '.'));
      console.log(`Page: ${r.index}`);
      for (const f of r.paste) console.log(`Paste: ${f}`);
      return;
    }
    case 'voice': {
      const {buildSheets} = await import('../lib/voice.mjs');
      const {langList} = await import('../lib/lang.mjs');
      if (!pos.length) throw new Error('voice <your Korean transcripts (.srt/.txt) or connect-ai-writer voice.md> --to en,ja,es --out voice');
      const outDir = path.resolve(opts.out || 'voice');
      const r = buildSheets(pos, {langs: langList(opts.to || 'en,ja,es'), name: opts.name, registers: {ja: opts.ja, es: opts.es}, outDir});
      console.log(`Voice sheets in ${outDir}: ko.md, ${Object.keys(r.sheets).map((l) => l + '.md').join(', ')}${r.korean.thin ? ' (try-out: only a few Korean lines)' : ''}`);
      return;
    }
    case 'lock': {
      const {buildLock, lockMarkdown} = await import('../lib/lock.mjs');
      console.log(lockMarkdown(buildLock(pos.map((f) => path.resolve(f)))));
      return;
    }
    case 'platforms': {
      const {loadSettings} = await import('../lib/check.mjs');
      const {platforms} = loadSettings(pos[0] ? path.resolve(pos[0]) : null);
      for (const [l, ps] of Object.entries(platforms)) {
        if (opts.lang && opts.lang !== l) continue;
        for (const [k, p] of Object.entries(ps)) console.log(`${l}:${k.padEnd(9)} ${p.name.padEnd(20)} ${p.kind.padEnd(8)} ${String(p.maxChars).padStart(6)} ${p.count === 'x-weighted' ? 'weighted' : 'chars   '} ${p.verified ? 'checked ' + p.checked : 'not verified'}`);
      }
      return;
    }
    case 'demo': {
      const src = path.join(KIT, 'examples', 'demo');
      const dst = path.resolve(opts.out || 'connect-ai-localizer-demo');
      fs.cpSync(src, dst, {recursive: true});
      const {checkRun, reportText} = await import('../lib/check.mjs');
      const {writePreview} = await import('../lib/preview.mjs');
      const out = checkRun(dst);
      console.log(reportText(out));
      console.log(`\nDemo run: ${dst}\nPage: ${writePreview(dst).index}\nNothing was posted.`);
      return;
    }
    case 'install-skill': {
      const {installSkill} = await import('../lib/install.mjs');
      console.log(banner());
      console.log(`Installing the ${KIT_NAME} skill:`);
      installSkill({agent: opts.agent || 'all', dir: opts.dir, dryRun: !!opts['dry-run']});
      console.log('Done. Open a new chat and say: "이 글 영어, 일본어, 스페인어로 현지화해 줘" or "localize this post for Japan".');
      return;
    }
    case 'remove-skill': {
      const {removeSkill} = await import('../lib/install.mjs');
      removeSkill({agent: opts.agent || 'all', dir: opts.dir, dryRun: !!opts['dry-run']});
      return;
    }
    default:
      throw new Error(`unknown command "${cmd}". Run: ${KIT_NAME} help`);
  }
}
main().catch((e) => { console.error('Error: ' + e.message); process.exitCode = 2; });
