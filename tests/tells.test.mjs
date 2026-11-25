import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../lib/tells.mjs';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ids = (r) => r.findings.map((f) => f.id);

test('every pattern in every tell list compiles, and each list is ours (no CC BY / CC BY-SA source named)', () => {
  for (const l of ['en', 'ja', 'es']) {
    const j = JSON.parse(fs.readFileSync(path.join(KIT, 'tells', `${l}.json`), 'utf8'));
    assert.match(j._about, /Written from scratch by CONNECT AI LAB/);
    assert.doesNotMatch(JSON.stringify(j), /wikipedia/i);
    assert.ok(T.loadTells(l).length >= 15, `${l} has a real list`);
  }
});

test('English tells: stock opener, ornate words, not-X-it-is-Y, chat residue', () => {
  const r = T.analyze("In today's fast-paced world, we delve into AI. It is not just a tool, it is a movement. Certainly! Here's the revised version.", 'en');
  for (const id of ['en-open-today', 'en-words-ornate', 'en-staging-not', 'en-residue']) assert.ok(ids(r).includes(id), id);
  assert.equal(r.grade, 'sounds machine-written');
  const plain = T.analyze("I film one video, and then I still have to write three posts. So I built something that does it. It counts the letters for me.", 'en');
  assert.equal(plain.findings.length, 0);
});

test('English rhythm: no contractions at all reads written', () => {
  const r = T.analyze('I am sure it is fine. It is not hard. You are going to like it. We are done. That is all.', 'en');
  assert.ok(r.rhythm.some((x) => x.id === 'no-contractions'));
});

test('Japanese tells: blog closer, self-judging hedge, translated can-do; quotes in 「」 are not counted', () => {
  const r = T.analyze('この記事ではツールの使い方を解説します。書くことができます。これは便利だと言えるでしょう。いかがでしたか？', 'ja');
  for (const id of ['ja-open-announce', 'ja-can-do-soft', 'ja-say-can', 'ja-close-how']) assert.ok(ids(r).includes(id), id);
  const q = T.analyze('友だちに「いかがでしたか」と聞かれました。', 'ja');
  assert.equal(q.findings.length, 0);
  assert.equal(q.quoted.length, 1);
});

test('Japanese rhythm: the same ending again and again, and mixed speech levels', () => {
  const same = T.analyze('動画を撮ります。投稿を書きます。写真も作ります。最後に止まります。', 'ja');
  assert.ok(same.rhythm.some((x) => x.id === 'same-ending'));
  const mixed = T.analyze('動画を撮りました。投稿を書いた。写真も作ります。最後に止まる。ボタンは押さない。全部見ました。', 'ja');
  assert.ok(mixed.rhythm.some((x) => x.id === 'mixed-register'));
});

test('Spanish tells: template opener, filler, English-style passive, a question without ¿, usted in a tú post', () => {
  const r = T.analyze('En el mundo actual, es importante destacar que este texto fue creado por una IA. Te gusta? Usted puede probarlo.', 'es');
  for (const id of ['es-open-world', 'es-filler', 'es-passive', 'es-open-q']) assert.ok(ids(r).includes(id), id);
  assert.ok(r.rhythm.some((x) => x.id === 'register'));
  const ok = T.analyze('¿Te pasa lo mismo? Grabo un video y después escribo tres posts.', 'es');
  assert.equal(ok.findings.length, 0);
});

test('Spanish headings: English Title Case is a tell, sentence case is not', () => {
  assert.ok(ids(T.analyze('## Cómo Escribir Posts En Tres Idiomas', 'es')).includes('es-title-case'));
  assert.ok(!ids(T.analyze('## Cómo escribir posts en tres idiomas', 'es')).includes('es-title-case'));
});

test('compare: a rewrite that drops a number or adds one is caught', () => {
  const c = T.compare('Threads takes 500 characters. X takes 280.', 'Threads takes 500 characters. X takes 300.', 'en');
  assert.ok(c.lost.some((x) => x.kind === 'number' && x.value === '280'));
  assert.ok(c.lost.some((x) => x.kind === 'new number' && x.value === '300'));
  assert.ok(T.compare('Xは280文字です。', 'Xは280文字までです。', 'ja').kept);
});

test('the shipped demo drafts read like a person in all three languages', () => {
  for (const [l, k] of [['en', 'linkedin'], ['en', 'x'], ['ja', 'note'], ['ja', 'x'], ['es', 'linkedin'], ['es', 'x']]) {
    const t = fs.readFileSync(path.join(KIT, 'examples', 'demo', l, `${k}.md`), 'utf8').replace(/^\s*\[image:.*$/gm, '').replace(/^\s*tags:.*$/gm, '');
    const r = T.analyze(t, l);
    assert.equal(r.findings.filter((f) => f.severity === 'strong').length, 0, `${l}/${k}`);
    assert.ok(r.score <= 2, `${l}/${k} score ${r.score}`);
  }
});
