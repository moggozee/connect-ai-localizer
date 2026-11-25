import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildLock} from '../lib/lock.mjs';
import {checkDraft, checkRun, loadSettings, marksOf} from '../lib/check.mjs';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = [path.join(KIT, 'examples/source/threads.ko.md'), path.join(KIT, 'examples/source/sample.srt')];
const {platforms, rules, names} = loadSettings(null);
const lock = buildLock(SRC, {claimsKo: rules.claimsKo});
const run = (lang, key, md) => checkDraft({lang, key, md, platform: platforms[lang][key], lock, rules, names}).findings;
const fails = (f) => f.filter((x) => x.level === 'fail');
const has = (f, rule) => f.some((x) => x.rule === rule && x.level === 'fail');
const demo = (l, k) => fs.readFileSync(path.join(KIT, 'examples/demo', l, `${k}.md`), 'utf8');

test('fact lock: Korean post + .srt numbered, numbers and names found', () => {
  assert.deepEqual(lock.numbers, ['1', '2', '140', '280', '500']);
  assert.equal(lock.lines.length, 29);
  assert.ok(lock.latin.includes('Ego') && lock.latin.includes('X'));
  const threads = names.names.findIndex((e) => e.en.includes('Threads'));
  assert.ok(lock.glossary.includes(threads), '쓰레드 in the source unlocks Threads / スレッズ');
  assert.ok(!lock.glossary.includes(names.names.findIndex((e) => e.en.includes('Instagram'))));
  assert.deepEqual(marksOf('12-14,20'), [12, 13, 14, 20]);
});

test('the shipped demo passes every check, and the whole run is clean', () => {
  for (const [l, k] of [['en', 'linkedin'], ['en', 'x'], ['ja', 'note'], ['ja', 'x'], ['es', 'linkedin'], ['es', 'x']]) assert.deepEqual(fails(run(l, k, demo(l, k))), [], `${l}/${k}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cal-'));
  fs.cpSync(path.join(KIT, 'examples/demo'), tmp, {recursive: true});
  const out = checkRun(tmp);
  assert.equal(out.fails, 0);
  assert.equal(out.warns, 0);
});

test('a number the Korean source never says fails, in any way of writing it', () => {
  assert.ok(has(run('en', 'linkedin', demo('en', 'linkedin').replace('500 characters', '600 characters')), 'numbersInSource'));
  assert.ok(has(run('es', 'linkedin', demo('es', 'linkedin').replace('caben 500', 'caben 1.500')), 'numbersInSource'));
  assert.ok(has(run('ja', 'note', demo('ja', 'note').replace('500文字', '５０００文字')), 'numbersInSource'));
});

test('an up/down word that turns the source around fails', () => {
  const src = buildLock([writeTmp('매출이 15% 줄었어요.\n그래서 다시 해 봤어요.\n')]);
  const f = checkDraft({lang: 'es', key: 'x', md: 'Las ventas subieron un 15 %.\n[image: title "Ventas" "Un mes"]', platform: platforms.es.x, lock: src, rules, names}).findings;
  assert.ok(has(f, 'directionInSource'));
});

test('quotes: no mark fails, a mark to a line that is not there fails, a number the line does not have fails', () => {
  const md = demo('en', 'linkedin');
  assert.ok(has(run('en', 'linkedin', md.replace(' [ko:14]', '')), 'quotesMarked'));
  assert.ok(has(run('en', 'linkedin', md.replace('[ko:14]', '[ko:99]')), 'quotesMarked'));
  assert.ok(has(run('en', 'linkedin', md.replace("\"It has to read like I'm talking, not like an AI wrote it.\" [ko:14]", '"Threads takes 280 characters." [ko:14]')), 'quoteNumbers'));
  assert.ok(has(run('en', 'x', demo('en', 'x').replace(' ko:14]', ']')), 'quotesMarked'), 'a quote card needs ko:N too');
  assert.ok(has(run('ja', 'note', demo('ja', 'note').replace('」[ko:14]', '」')), 'quotesMarked'), '「」 quotes in Japanese need a mark');
});

test('names: a product or platform the source never says fails, in Latin letters or katakana', () => {
  assert.ok(has(run('en', 'linkedin', demo('en', 'linkedin').replace('a Naver Blog post', 'a GPT5 post')), 'namesInSource'));
  assert.ok(has(run('en', 'linkedin', demo('en', 'linkedin').replace('a Naver Blog post', 'an Instagram post')), 'namesInSource'));
  assert.ok(has(run('ja', 'x', demo('ja', 'x').replace('Naverブログ', 'インスタグラム')), 'namesInSource'));
  assert.deepEqual(fails(run('ja', 'x', demo('ja', 'x').replace('Threads、', 'スレッズ、'))), [], 'スレッズ is the source\'s 쓰레드');
});

test('Korean left in the text, machine tells, X weighted length in Japanese, corner brackets outside Japanese', () => {
  assert.ok(has(run('es', 'x', demo('es', 'x').replace('Nunca.', 'Nunca. 절대 안 만들어요.')), 'hangul'));
  assert.ok(has(run('en', 'linkedin', 'In conclusion, this game-changer will revolutionize your posts.\n[image: title "A" "B"]'), 'aiTells'));
  const long = '動画を1本撮るたびに、'.repeat(15) + '\n[image: title "動画" "書く係"]';
  assert.ok(has(run('ja', 'x', long), 'limits'), 'about 150 Japanese letters weigh over 280');
  assert.ok(has(run('en', 'x', demo('en', 'x').replace('homework.', '「homework」.')), 'cornerBrackets'));
  assert.deepEqual(fails(run('ja', 'note', demo('ja', 'note'))), [], '「」 are native in Japanese');
});

test('platform rules from the writer: empty template, no picture, too many hashtags', () => {
  assert.ok(has(run('en', 'x', '<!-- x -->\n{{write}}\n'), 'placeholder'));
  assert.ok(has(run('es', 'linkedin', 'Grabo un video y escribo.'), 'noImages'));
  assert.ok(has(run('en', 'linkedin', demo('en', 'linkedin').replace('tags: AI, writing, creators', 'tags: AI, writing, creators, video, posts')), 'limits'));
  assert.ok(!run('en', 'reddit', '# I built a writing tool\n\nI film one video and write a post for X.').some((x) => x.rule === 'noImages'), 'Reddit needs no picture');
});

function writeTmp(text) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cal-src-'));
  const f = path.join(d, 'post.md');
  fs.writeFileSync(f, text);
  return f;
}
