import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../lib/lang.mjs';

test('numbers: Spanish 1.000 and 84,6, full-width Japanese digits, 万 / 만, 30k', () => {
  assert.deepEqual([...L.numbersIn('Pasé de 1.000 a 84,6 % y 3 mil', 'es')].sort(), ['1000', '3000', '84.6']);
  assert.deepEqual([...L.numbersIn('１４０文字、3万円', 'ja')].sort(), ['140', '30000']);
  assert.deepEqual([...L.numbersIn('30k views, 1.5 million', 'en')].sort(), ['1500000', '30000']);
  assert.ok(L.numbersIn('3만 명', 'ko').has('30000'));
  assert.ok(!L.numbersIn('the quote [ko:12] here', 'en').has('12'), 'a source mark is not a number');
});

test('numbers written as words (but not one / uno / 一)', () => {
  assert.deepEqual([...L.spelledNumbers('two posts and one idea', 'en')], ['2']);
  assert.deepEqual([...L.spelledNumbers('cinco reglas y un video', 'es')], ['5']);
  assert.deepEqual([...L.spelledNumbers('三つの言語と一つの動画', 'ja')], ['3']);
  assert.equal(L.kanjiNumber('二十五'), 25);
});

test('sentences: Japanese splits on 。 without spaces, English keeps 84.6 whole', () => {
  assert.equal(L.sentences('撮ります。違います！本当？', 'ja').length, 3);
  assert.equal(L.sentences('It went up 84.6 percent. Then it stopped.', 'en').length, 2);
});

test('up/down across languages: a post that turns the Korean around is caught', () => {
  assert.equal(L.directionNear('Las visitas bajaron un 15 % este mes', '15', 'es'), 'down');
  assert.equal(L.directionNear('売上が15%増えました', '15', 'ja'), 'up');
  const src = '매출이 15% 줄었어요.';
  assert.equal(L.directionClashes('Sales grew 15% this month.', 'en', src).length, 1);
  assert.equal(L.directionClashes('売上が15%減りました。', 'ja', src).length, 0);
  assert.equal(L.directionClashes('Las ventas subieron un 15 %.', 'es', src).length, 1);
});

test('names: ALLCAPS and letter+digit are strong, sentence-start capitals are not names', () => {
  const n = L.latinNames('So I built it. It uses Ego Lite, not GPT5 or AWS.', 'en');
  assert.equal(n.get('GPT5'), 'strong');
  assert.equal(n.get('AWS'), 'strong');
  assert.equal(n.get('Ego'), 'capital');
  assert.ok(!n.has('So') && !n.has('It') && !n.has('I'));
  const j = L.latinNames('ThreadsとEgo Liteで書きます', 'ja');
  assert.ok(j.has('Threads') && j.has('Ego'), 'Latin names inside Japanese are found');
});

test('speech level helpers', () => {
  assert.equal(L.jaRegister('書きました。'), 'polite');
  assert.equal(L.jaRegister('書いたんだ。'), 'plain');
  assert.deepEqual(L.esAddress('Tú puedes, y usted también'), {tu: 2, usted: 1, vosotros: 0});
  assert.deepEqual(L.enContractions("I am sure it is fine. Don't worry"), {short: 1, full: 2});
  assert.deepEqual(L.langList('english, 日本語,es'), ['en', 'ja', 'es']);
  assert.throws(() => L.langList('fr'), /unknown language/);
});
