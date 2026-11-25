// Cross-language reading: sentences, numbers, up/down words, names and speech level in English, Japanese and Spanish,
// so a post in any of them can be held against the Korean source. Korean itself is read by connect-ai-writer.
import {check} from './writer.mjs';

export const LANGS = {
  en: {name: 'English', native: 'English', x: 'X'},
  ja: {name: 'Japanese', native: '日本語', x: 'X'},
  es: {name: 'Spanish', native: 'Español', x: 'X'},
};
export const langList = (want = 'en,ja,es') => {
  const keys = String(want).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).map((k) => ({english: 'en', japanese: 'ja', jp: 'ja', spanish: 'es', 영어: 'en', 일본어: 'ja', 스페인어: 'es', 日本語: 'ja', español: 'es', espanol: 'es'}[k] || k));
  const bad = keys.filter((k) => !LANGS[k]);
  if (bad.length) throw new Error(`unknown language: ${bad.join(', ')}. Known: ${Object.keys(LANGS).join(', ')}`);
  return [...new Set(keys)];
};

// ---------- sentences ----------
// Japanese ends a sentence with 。！？ and no space after; English and Spanish need the space (84.6 stays one number).
export function sentences(text, lang) {
  const t = String(text || '').replace(/\r/g, '');
  const parts = lang === 'ja' ? t.split(/(?<=[。！？!?])|\n+/) : t.split(/(?<=[.!?…])\s+(?=\S)|\n+/);
  return parts.map((s) => s.trim()).filter((s) => s.replace(/[#*>\-\s「」"“”]/g, '').length > 1);
}

// ---------- numbers ----------
// Every number written the way the source counts it: full-width digits, Spanish 1.000 and 84,6, 3万 / 3만, 30k.
export const SOURCE_MARK = /\[ko:\s*\d+(?:\s*[-,]\s*\d+)*\s*\]/g;
export function canonical(text, lang) {
  let t = String(text || '').normalize('NFKC').replace(SOURCE_MARK, ' ').replace(/(?<![\p{L}\p{N}])ko:\d+/gu, ' ');
  if (lang === 'es') {
    t = t.replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?![\d]|[.,]\d)/g, (m) => m.replace(/\./g, ''));
    t = t.replace(/(?<![\d.,])(\d+),(\d{1,2})(?!\d)/g, '$1.$2');
    t = t.replace(/(\d+(?:\.\d+)?)\s*millones?\b/gi, (m, a) => String(Math.round(Number(a) * 1e6)));
    t = t.replace(/(\d+(?:\.\d+)?)\s*mil\b/gi, (m, a) => String(Math.round(Number(a) * 1000)));
  }
  if (lang === 'en') {
    t = t.replace(/(\d+(?:\.\d+)?)\s*(k|K)\b/g, (m, a) => String(Math.round(Number(a) * 1000)));
    t = t.replace(/(\d+(?:\.\d+)?)\s*million\b/gi, (m, a) => String(Math.round(Number(a) * 1e6)));
  }
  // East Asian multipliers (Japanese 万 億, Korean 만 억 천)
  t = t.replace(/(\d+(?:\.\d+)?)\s*(億|억)/g, (m, a) => String(Math.round(Number(a) * 1e8)));
  t = t.replace(/(\d+(?:\.\d+)?)\s*(万|만)/g, (m, a) => String(Math.round(Number(a) * 1e4)));
  t = t.replace(/(\d+(?:\.\d+)?)\s*(千|천)(?![가-힣])/g, (m, a) => String(Math.round(Number(a) * 1e3)));
  return t;
}
export const numbersIn = (text, lang) => check.numbersIn(canonical(text, lang));

// Numbers written as words. "one" / "uno" / 一 are left out: they are words far more often than counts.
const WORDS = {
  en: {two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, fifty: 50, hundred: 100, thousand: 1000, twice: 2, half: 0.5, dozen: 12},
  es: {dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, veinte: 20, treinta: 30, cincuenta: 50, cien: 100, mitad: 0.5, doble: 2},
};
const KANJI = {一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9};
const JA_COUNTER = '(?:つ|人|回|個|本|枚|件|年|ヶ月|か月|カ月|日|分|秒|時間|文字|字|倍|種類|社|名|歳|点|章|話|言語|行|カ国|ヶ国|か国|週間|段階|ステップ)';
export function kanjiNumber(s) {
  let total = 0, cur = 0;
  for (const ch of s) {
    if (KANJI[ch]) cur = KANJI[ch];
    else if (ch === '十' || ch === '百' || ch === '千') { const m = {十: 10, 百: 100, 千: 1000}[ch]; total += (cur || 1) * m; cur = 0; }
  }
  return total + cur;
}
export function spelledNumbers(text, lang) {
  const out = new Set();
  const t = String(text || '').replace(SOURCE_MARK, ' ');
  if (WORDS[lang]) for (const m of t.toLowerCase().matchAll(/\p{L}+/gu)) if (WORDS[lang][m[0]] != null) out.add(String(WORDS[lang][m[0]]));
  if (lang === 'ja') for (const m of t.matchAll(new RegExp(`([一二三四五六七八九十百千]+)${JA_COUNTER}`, 'g'))) { const v = kanjiNumber(m[1]); if (v > 1) out.add(String(v)); }
  return out;
}

// ---------- up / down next to a number ----------
const DIR = {
  en: {up: /\b(up|more|increase[sd]?|increasing|rise[sn]?|rose|rising|grew|grow[sn]?|growing|higher|gain(?:ed|s)?|jump(?:ed|s)?|doubled|tripled|surge[sd]?)\b/gi, down: /\b(down|less|fewer|decrease[sd]?|decreasing|drop(?:ped|s)?|fell|fall(?:en|s)?|lower|decline[sd]?|shrank|shrunk|halved)\b/gi, before: 30, after: 40},
  es: {up: /(?<![\p{L}])(aument\p{L}*|sub(?:e|en|i[oó]|ieron|ir)|crec\p{L}*|m[aá]s|mayor|al alza|duplic\p{L}*|triplic\p{L}*)(?![\p{L}])/giu, down: /(?<![\p{L}])(baj(?:a|an|[oó]|aron|ar)|disminu\p{L}*|ca(?:e|en|y[oó]|yeron|[ií]da)|menos|menor|reduc\p{L}*|descend\p{L}*|a la baja)(?![\p{L}])/giu, before: 30, after: 40},
  ja: {up: /増え|増加|増や|増し|(?<![売出仕立])上が|上昇|伸び|伸ば|多く|高く|拡大|急増|倍に/g, down: /減っ|減り|減少|減ら|減る|(?<![以廊])下が|低下|落ち|少なく|低く|縮小|急減/g, before: 12, after: 16},
};
export function directionNear(sentence, num, lang) {
  if (lang === 'ko' || !DIR[lang]) return check.directionNear(canonical(sentence, 'ko'), num);
  const s = canonical(sentence, lang);
  const D = DIR[lang];
  let best = null;
  for (const m of s.matchAll(/(?<![A-Za-z])\d+(?:,\d{3})*(?:\.\d+)?/g)) {
    if (m[0].replace(/,/g, '').replace(/\.0+$/, '') !== String(num)) continue;
    const a = Math.max(0, m.index - D.before), b = m.index + m[0].length + D.after;
    const win = s.slice(a, b), at = m.index - a;
    for (const [re, dir] of [[D.up, 'up'], [D.down, 'down']]) for (const h of win.matchAll(re)) { const d = Math.abs(h.index - at); if (!best || d < best.d) best = {dir, d}; }
  }
  return best ? best.dir : null;
}
// numbers in the post whose up/down word goes the other way from every Korean source sentence with the same number
export function directionClashes(text, lang, sourceText) {
  const src = sentences(sourceText, 'ko').concat(check.sentencesOf(sourceText));
  const out = [];
  for (const sent of sentences(text, lang)) for (const num of numbersIn(sent, lang)) {
    const said = directionNear(sent, num, lang);
    if (!said) continue;
    const there = src.filter((x) => numbersIn(x, 'ko').has(num)).map((x) => ({x, dir: directionNear(x, num, 'ko')})).filter((y) => y.dir);
    if (there.length && !there.some((y) => y.dir === said)) out.push({num, said, source: there[0].dir, sentence: sent.slice(0, 120), sourceSentence: there[0].x.slice(0, 160)});
  }
  return out;
}

// ---------- names ----------
const STOP = {
  en: new Set('I I\'m I\'ve I\'ll I\'d OK Okay Mr Mrs Ms Dr'.split(' ')),
  es: new Set('Sr Sra Dr Dra OK'.split(' ')),
  ja: new Set(['OK']),
};
// Latin-script names: ALLCAPS (AI, LAB), letters with digits (M5, GPT4), and Capitalised words that do not start a
// sentence (English and Spanish start sentences with a capital, so those are left out). Headings and hashtags are skipped.
export function latinNames(text, lang) {
  const out = new Map(); // name -> kind
  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    const line = raw.replace(SOURCE_MARK, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/`[^`]*`/g, ' ');
    if (/^\s*#/.test(line) || /^\s*(tags|subtitle|keyword|title)\s*:/i.test(line) || /^\s*\[(image|img)\s*:/i.test(line)) continue;
    for (const m of line.matchAll(/(?<![#@\p{Script=Latin}\p{N}_'’-])[\p{Script=Latin}\p{N}][\p{Script=Latin}\p{N}.+'’-]*(?![\p{Script=Latin}\p{N}])/gu)) {
      const w = m[0].replace(/[.'’-]+$/, '');
      if (!/[A-Za-z]/.test(w)) continue;
      if (STOP[lang]?.has(w)) continue;
      const before = line.slice(0, m.index);
      const prev = before.replace(/[*_]+$/, '').trimEnd();
      const startsSentence = lang !== 'ja' && (!prev || /[.!?¿¡:…"“«(]$/.test(prev) || /^[\s*>\-\d.)]*$/.test(before));
      if (/^[A-Z]{2,}$/.test(w) || /^[A-Za-z]+\d|\d+[A-Za-z]/.test(w) && /[A-Za-z]/.test(w)) out.set(w, 'strong');
      else if (/^[A-Z]/.test(w) && !startsSentence) out.set(w, out.get(w) || 'capital');
    }
  }
  return out;
}

// ---------- speech level ----------
export function jaRegister(s) {
  const e = s.replace(/[\s」』"”)\]]+$/, '').replace(/[。！？!?…]+$/, '').replace(/(よね|よ|ね|か)$/, '');
  if (/(です|ます|でした|ました|ません|でしょう|ください|ましょう|ませんか)$/.test(e)) return 'polite';
  if (/(だ|である|だった|ではない|じゃない|だろう|のだ|んだ|した|していた|している|できる|なる|しない|ない|た)$/.test(e)) return 'plain';
  return null;
}
export function esAddress(text) {
  const t = ' ' + String(text || '').toLowerCase() + ' ';
  const count = (re) => (t.match(re) || []).length;
  return {
    tu: count(/(?<![\p{L}])(tú|te|ti|contigo|tienes|puedes|quieres|sabes|haces|eres|estás|necesitas|pruébalo|prueba|mira|cuéntame|dime)(?![\p{L}])/gu),
    usted: count(/(?<![\p{L}])usted(?![\p{L}])/gu),
    vosotros: count(/(?<![\p{L}])(vosotros|vosotras|os|tenéis|podéis|queréis|sabéis|habéis)(?![\p{L}])/gu),
  };
}
const EN_CONTRACT = /\b(i'm|i've|i'll|i'd|it's|that's|there's|don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|you're|you'll|you've|we're|we've|they're|let's|here's|what's)\b/gi;
const EN_FULL = /\b(i am|it is|that is|do not|does not|did not|can ?not|will not|is not|are not|was not|you are|we are|they are|let us)\b/gi;
export const enContractions = (t) => ({short: (String(t).replace(/’/g, "'").match(EN_CONTRACT) || []).length, full: (String(t).match(EN_FULL) || []).length});
