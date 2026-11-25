import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {buildSheets, parseKoreanSheet, languageSheet, registerOf} from '../lib/voice.mjs';
import {start, platformPlan} from '../lib/start.mjs';
import {writeReviewPrompts} from '../lib/review.mjs';
import {writePreview, pasteText} from '../lib/preview.mjs';
import {loadSettings} from '../lib/check.mjs';
import {installSkill, removeSkill} from '../lib/install.mjs';
import {WRITER, writerVersion} from '../lib/writer.mjs';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRT = path.join(KIT, 'examples/source/sample.srt');
const POST = path.join(KIT, 'examples/source/threads.ko.md');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cal-run-'));
const quiet = () => {};

test('connect-ai-writer is called, not copied: the pinned dependency is what loads', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(KIT, 'package.json'), 'utf8'));
  assert.match(pkg.dependencies['connect-ai-writer'], /^github:wonseokjung\/connect-ai-writer#[0-9a-f]{40}$/);
  assert.ok(fs.existsSync(path.join(WRITER, 'lib', 'check.mjs')));
  assert.match(writerVersion, /^\d+\.\d+\.\d+$/);
  for (const f of fs.readdirSync(path.join(KIT, 'lib'))) assert.doesNotMatch(fs.readFileSync(path.join(KIT, 'lib', f), 'utf8'), /export function checkPost|export function parseSubtitles/, `${f} does not carry a copy of the writer`);
});

test('voice: one sheet per language from the Korean voice, with the speech level written in', () => {
  const out = tmp();
  const r = buildSheets([SRT], {name: 'Jay', outDir: out, registers: {es: 'usted'}});
  assert.deepEqual(Object.keys(r.sheets), ['en', 'ja', 'es']);
  assert.equal(registerOf(r.sheets.ja), 'desu-masu');
  assert.equal(registerOf(r.sheets.es), 'usted');
  assert.match(r.sheets.ja, /〜んです/);
  assert.match(r.sheets.es, /Así que/);
  assert.match(r.sheets.en, /contractions/);
  assert.doesNotMatch(r.sheets.en, /[—―]/);
  const k = parseKoreanSheet(fs.readFileSync(path.join(out, 'ko.md'), 'utf8'));
  assert.ok(k.ends.length >= 2 && k.samples.length >= 2 && k.avg > 0 && k.thin);
  assert.throws(() => languageSheet(k, 'ja', {register: 'keigo'}), /unknown register/);
  const again = buildSheets([path.join(out, 'ko.md')], {langs: ['ja']});
  assert.equal(again.korean.ends[0][0], k.ends[0][0], 'a writer voice.md works as input too');
});

test('platform plan: defaults, one list for all, per language, unknown fails', () => {
  const {platforms} = loadSettings(null);
  assert.deepEqual(platformPlan(null, ['en', 'ja'], platforms), {en: ['linkedin', 'x'], ja: ['note', 'x']});
  assert.deepEqual(platformPlan('x', ['en', 'ja', 'es'], platforms), {en: ['x'], ja: ['x'], es: ['x']});
  assert.deepEqual(platformPlan('en:substack,reddit;ja:zenn', ['en', 'ja'], platforms), {en: ['substack', 'reddit'], ja: ['zenn']});
  assert.throws(() => platformPlan('ja:tiktok', ['ja'], platforms), /unknown platform/);
});

test('start -> review -> preview on the bundled Korean source', () => {
  const out = tmp();
  const {dir, run, lock} = start({sources: [POST, SRT], out, title: 'Writer', slug: 't', log: quiet});
  assert.deepEqual(run.langs, ['en', 'ja', 'es']);
  for (const f of ['lock.md', 'lock.json', 'BRIEF.md', 'voice/ja.md', 'en/x.md', 'ja/note.md', 'es/linkedin.md']) assert.ok(fs.existsSync(path.join(dir, f)), f);
  assert.match(fs.readFileSync(path.join(dir, 'lock.md'), 'utf8'), /\| 14 \| AI가 쓴 것 같은 글이 아니라/);
  assert.equal(lock.lines.length, 29);
  assert.throws(() => start({sources: [POST], out, slug: 't', log: quiet}), /already exists/);
  for (const [l, k] of [['en', 'linkedin'], ['en', 'x'], ['ja', 'note'], ['ja', 'x'], ['es', 'linkedin'], ['es', 'x']]) fs.copyFileSync(path.join(KIT, 'examples/demo', l, `${k}.md`), path.join(dir, l, `${k}.md`));
  const prompts = writeReviewPrompts(dir);
  assert.equal(prompts.length, 3);
  const ja = fs.readFileSync(prompts[1], 'utf8');
  assert.match(ja, /^Answer in plain text only\. Do not use tools/);
  assert.match(ja, /VERDICT: PASS/);
  assert.match(ja, /14\. AI가 쓴 것 같은 글이 아니라/);
  assert.doesNotMatch(ja, /\[ko:14\]/, 'marks are taken out of what the reader sees');
  const p = writePreview(dir);
  assert.equal(p.paste.length, 6);
  const paste = fs.readFileSync(path.join(dir, 'en', 'linkedin.paste.txt'), 'utf8');
  assert.doesNotMatch(paste, /\[ko:|\[image:|\{\{write\}\}/);
  assert.match(paste, /#AI #writing #creators\s*$/);
  assert.match(fs.readFileSync(p.index, 'utf8'), /한국어 원문/);
});

test('paste text: a thread keeps its breaks, an article its title and subtitle', () => {
  const {platforms} = loadSettings(null);
  assert.equal(pasteText('One.\n[image: title "a" "b"]\n\n---\n\nTwo.', platforms.en.x, {pictures: false}), 'One.\n\n---\n\nTwo.');
  assert.match(pasteText('# Title\nsubtitle: More\n\nBody "quote here now" [ko:3].', platforms.en.medium, {pictures: false}), /^# Title\nMore\n\nBody "quote here now"\.$/);
});

test('cli: help, platforms, check exit codes, demo', () => {
  const cli = (args, cwd = KIT) => spawnSync(process.execPath, [path.join(KIT, 'bin/cli.mjs'), ...args], {cwd, encoding: 'utf8'});
  assert.match(cli(['help']).stdout, /connect-ai-localizer/);
  assert.match(cli(['platforms', '--lang', 'ja']).stdout, /ja:zenn/);
  const d = tmp();
  const demo = cli(['demo', '--out', path.join(d, 'demo')]);
  assert.equal(demo.status, 0, demo.stderr);
  assert.match(demo.stdout, /Every check passed/);
  assert.match(demo.stdout, /Nothing was posted/);
  fs.appendFileSync(path.join(d, 'demo', 'en', 'x.md'), '\nIt grew 999 times.\n');
  assert.equal(cli(['check', path.join(d, 'demo'), '--no-preview']).status, 1);
  const h = cli(['humanize', path.join(d, 'demo', 'ja', 'note.md'), '--lang', 'ja']);
  assert.equal(h.status, 0, h.stdout + h.stderr);
  assert.ok(fs.existsSync(path.join(d, 'demo', 'ja', 'note.tells.html')));
});

test('install-skill: copies the skill with the kit path written in, and removes only its own folder', () => {
  const dir = tmp();
  const logs = [];
  const [t] = installSkill({dir, runtime: false, log: (l) => logs.push(l)});
  const skill = fs.readFileSync(path.join(t.dest, 'SKILL.md'), 'utf8');
  assert.match(skill, /^---\nname: connect-ai-localizer\n/);
  assert.ok(skill.includes(path.join(KIT, 'bin', 'cli.mjs')));
  assert.ok(fs.existsSync(path.join(t.dest, 'skills', 'localize.md')));
  fs.mkdirSync(path.join(dir, 'other'));
  removeSkill({dir, log: quiet});
  assert.ok(!fs.existsSync(t.dest));
  assert.ok(fs.existsSync(path.join(dir, 'other')));
});
