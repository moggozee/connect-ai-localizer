// voice: one voice sheet per language, made from YOUR Korean voice (connect-ai-writer's voice sheet, counted from
// your own transcripts) plus how that voice goes in English, Japanese and Spanish. Not a translation of your lines:
// a description of how you talk, carried into another language's habits and speech level.
import fs from 'node:fs';
import path from 'node:path';
import {voice as V, writerBanned} from './writer.mjs';
import {LANGS} from './lang.mjs';

// how each of your Korean endings goes in another language (our own table)
export const ENDINGS = {
  '~거든요': {en: 'Give the reason as its own short sentence, or "See, ..." / "because ...".', ja: '〜んです / 〜んですよね (the reason, said as a plain fact)', es: '"Es que ..." / "porque ...", or the reason as its own short sentence'},
  '~잖아요': {en: '"You know how ...?" / "..., right?"', ja: '〜じゃないですか / 〜ですよね', es: '"¿verdad?" / "ya sabes que ..."'},
  '~더라고요': {en: '"Turns out ..." / "I found that ..."', ja: '〜んですよね (what you found) / 〜でした', es: '"Resulta que ..." / "Me di cuenta de que ..."'},
  '~는데요': {en: 'A short set-up sentence, then "But" or "So".', ja: '〜んですが、', es: 'A set-up sentence, then "pero" / "así que"'},
  '~거예요': {en: 'Plain present: "It writes ...", "That\'s what ..."', ja: '〜んです', es: 'Plain present: "Lo que hace es ..."'},
  '~거죠': {en: '"That\'s the whole point." / "That\'s it."', ja: '〜わけです / 〜ということです', es: '"De eso se trata." / "Eso es."'},
  '~볼까요?': {en: '"Let\'s try it."', ja: '〜てみましょうか', es: '"¿Lo probamos?"'},
  '~겠습니다': {en: '"I\'ll ..."', ja: '〜します', es: '"Voy a ..."'},
  '~습니다': {en: 'A firm, plain statement.', ja: '〜です / 〜ます (firm)', es: 'A firm, plain statement.'},
  '~니다': {en: 'A firm, plain statement.', ja: '〜です / 〜ます (firm)', es: 'A firm, plain statement.'},
  '~세요': {en: 'A friendly imperative: "Try ...", "Give it ..."', ja: '〜てみてください', es: 'Tú imperative: "Prueba ...", "Mira ..."'},
  '~까요?': {en: 'A real question.', ja: '〜でしょうか / 〜ますか', es: '"¿...?"'},
  '~네요': {en: 'A light observation: "Nice." / "Huh, ..."', ja: '〜ですね', es: '"Mira, ..." / "¡Qué ...!"'},
  '~군요': {en: 'A light observation.', ja: '〜んですね', es: '"Vaya, ..."'},
  '~래요': {en: '"Apparently ..."', ja: '〜らしいです / 〜そうです', es: '"Dicen que ..."'},
  '~대요': {en: '"Apparently ..."', ja: '〜らしいです / 〜そうです', es: '"Dicen que ..."'},
  '~죠': {en: '"..., right?"', ja: '〜ですよね', es: '"¿no?"'},
  '~요': {en: 'Contractions and short spoken lines.', ja: 'です/ます, light', es: 'Tú, short spoken lines'},
  '~다': {en: 'A plain statement.', ja: '(rare for you) stay in です/ます', es: 'A plain statement.'},
};
export const OPENERS = {
  그래서: {en: 'So', ja: 'だから / それで', es: 'Así que'}, 근데: {en: 'But', ja: 'でも', es: 'Pero'}, 그리고: {en: 'And', ja: 'それと', es: 'Y'},
  그러면: {en: 'Then / So', ja: 'じゃあ', es: 'Entonces'}, 그럼: {en: 'Then', ja: 'じゃあ', es: 'Entonces'}, 일단: {en: 'First', ja: 'まず', es: 'Primero'},
  자: {en: 'OK,', ja: 'さて', es: 'Bueno,'}, 사실: {en: 'Honestly,', ja: '実は', es: 'La verdad,'}, 결국: {en: 'In the end', ja: '結局', es: 'Al final'},
  '예를': {en: 'For example', ja: 'たとえば', es: 'Por ejemplo'}, 왜냐하면: {en: 'Because', ja: 'なぜかというと', es: 'Porque'},
  제가: {en: 'I', ja: '私が (often dropped)', es: '(the verb says it: "Hice ...")'}, 저는: {en: 'I', ja: '私は (often dropped)', es: '(the verb says it)'},
  이게: {en: 'This', ja: 'これが', es: 'Esto'}, 이거: {en: 'This', ja: 'これ', es: 'Esto'}, 마지막으로: {en: 'Last,', ja: '最後に', es: 'Por último,'},
  제일: {en: 'The biggest thing:', ja: 'いちばん', es: 'Lo más'},
};
export const STRONG = {
  진짜: {en: 'really', ja: '本当に', es: 'de verdad'}, 정말: {en: 'really', ja: '本当に', es: 'de verdad'}, 굉장히: {en: 'so', ja: 'すごく', es: 'muy'},
  엄청: {en: 'so', ja: 'すごく', es: 'muchísimo'}, 되게: {en: 'really', ja: 'かなり', es: 'súper'}, 너무: {en: 'so', ja: 'とても', es: 'muy'},
  완전: {en: 'totally', ja: '完全に', es: 'totalmente'}, 무조건: {en: 'no matter what', ja: '絶対', es: 'sí o sí'}, 무궁무진: {en: 'endless', ja: '無限に (careful: hype)', es: 'infinito (careful: hype)'},
};
export const REGISTER = {
  en: {plain: 'Plain spoken English, first person, contractions (it\'s, don\'t, I\'m). Not corporate, not salesy.'},
  ja: {'desu-masu': 'です/ます, warm and light, like a kind senior at the next desk. Not だ/である, and not stiff keigo (〜させていただきます, 〜でございます).', da: 'だ/である, calm and direct. Do not mix in です/ます.'},
  es: {tu: 'Tú for one reader, ustedes for everyone (works in Latin America and Spain). Warm and direct. No vosotros, no usted.', usted: 'Usted, polite and warm. No tú forms.', vosotros: 'Tú and vosotros (Spain). Warm and direct.'},
};
export const DEFAULT_REGISTER = {en: 'plain', ja: 'desu-masu', es: 'tu'};
export const NEVER = {
  en: ['In today\'s fast-paced world', 'Let\'s dive in', 'delve', 'game-changer', 'unlock', 'seamless', 'leverage', 'It\'s not just X, it\'s Y', 'In conclusion', 'I hope this helps', 'long dash'],
  ja: ['いかがでしたか', '参考になれば幸いです', 'この記事では〜を解説します', 'と言えるでしょう', 'と言っても過言ではありません', '革新的', '画期的', 'することができます', '単なる〜ではなく', '長いダッシュ ――'],
  es: ['En el mundo actual', 'Es importante destacar', 'Cabe destacar', 'juega un papel fundamental', 'revolucionario', 'llevar al siguiente nivel', 'En conclusión', 'Espero que te haya sido útil', '¿preguntas sin ¿ de apertura?', 'raya larga'],
};
const SELF = {en: 'I', ja: '私 (or nothing: Japanese drops "I")', es: 'yo (mostly dropped: the verb says it)'};
const YOU = {en: 'you', ja: '皆さん, at most once (Japanese drops "you")', es: 'tú (one reader) / ustedes (everyone)'};
const LEN = {en: (a) => `about ${Math.max(6, Math.round(a * 0.36))} words`, ja: (a) => `about ${Math.max(12, Math.round(a * 0.85))} Japanese letters`, es: (a) => `about ${Math.max(7, Math.round(a * 0.4))} words`};

// read a writer voice.md back into the numbers it was made from
export function parseKoreanSheet(md) {
  const name = (md.match(/^# Voice sheet: (.+)$/m) || [])[1] || 'you';
  const avg = Number((md.match(/about (\d+) characters per sentence/) || [])[1] || 0);
  const sentences = Number((md.match(/(\d+) finished sentences/) || [])[1] || 0);
  const sec = (title) => { const m = md.match(new RegExp(`## ${title}[^\\n]*\\n\\n([\\s\\S]*?)(\\n## |$)`)); return m ? m[1].trim() : ''; };
  const ends = [...sec('How you end sentences').matchAll(/^\| (~[^|(]+?)\s*(\([^)]*\))? \| (\d+) % \((\d+)\) \|$/gm)].map((m) => [m[1].trim() + (m[2] ? ' ' + m[2] : ''), Number(m[4]), Number(m[3])]);
  const pairs = (s) => [...s.matchAll(/([^\s,()]+) \(?(\d+)\)?/g)].map((m) => [m[1], Number(m[2])]);
  const opens = pairs(sec('How you start them'));
  const strong = pairs(sec('Words that make it stronger'));
  const who = pairs(sec('Who is talking, to whom'));
  const samples = sec('Your own lines \\(word for word\\)').split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  return {name, avg, sentences, ends, opens, strong, who, samples, thin: /Try-out sheet/.test(md)};
}
function fromAnalysis(a, name, thin) {
  const pct = (n) => (a.sentences ? Math.round((n * 100) / a.sentences) : 0);
  return {name, avg: a.avg, sentences: a.sentences, ends: a.ends.map(([e, n]) => [e, n, pct(n)]), opens: a.opens, strong: Object.entries(a.counts).filter(([w, n]) => STRONG[w] && n), who: Object.entries(a.counts).filter(([w, n]) => n && /제가|저는|저희|여러분|대표님/.test(w)), samples: a.samples, thin};
}

export function koreanVoice(inputs, {name} = {}) {
  const files = inputs.map((f) => path.resolve(f));
  if (files.length === 1 && /\.md$/i.test(files[0]) && /# Voice sheet/.test(fs.readFileSync(files[0], 'utf8'))) {
    const md = fs.readFileSync(files[0], 'utf8');
    const k = parseKoreanSheet(md);
    return {k: {...k, name: name || k.name}, md};
  }
  const r = V.buildVoice(files, {banned: writerBanned(), name: name || 'you'});
  return {k: fromAnalysis(r.analysis, name || 'you', !!r.analysis.thin), md: r.markdown};
}

export function languageSheet(k, lang, {register = DEFAULT_REGISTER[lang]} = {}) {
  const L = LANGS[lang];
  if (!REGISTER[lang][register]) throw new Error(`unknown register "${register}" for ${lang}: ${Object.keys(REGISTER[lang]).join(', ')}`);
  const out = [];
  const who = k.name === 'you' ? 'you' : k.name;
  out.push(`# Voice sheet (${L.name}): ${k.name}`, '');
  out.push(`Made by connect-ai-localizer from ${who === 'you' ? 'your' : who + "'s"} Korean voice sheet (${k.sentences} sentences, about ${k.avg} Korean letters each) and ${L.name} writing habits.`);
  out.push(`Do not translate the Korean lines below one by one. Write the way a ${L.name}-speaking person with this voice would write it from scratch.`, '');
  if (k.thin) out.push('> Try-out sheet: the Korean voice came from only a few lines. Give a few of your own lives or lectures for a real one.', '');
  out.push(`<!-- register: ${register} -->`, '');
  out.push('## Speech level', '', REGISTER[lang][register], '');
  out.push(`## How ${who === 'you' ? 'you sound' : who + ' sounds'}, and how that goes in ${L.name}`, '', '| In Korean | share | In ' + L.name + ' |', '|---|---|---|');
  for (const [e, n, p] of k.ends.slice(0, 8)) { const base = e.split(' ')[0]; const m = ENDINGS[base]; if (m) out.push(`| ${e} | ${p} % (${n}) | ${m[lang]} |`); }
  out.push('');
  const opens = k.opens.filter(([o]) => OPENERS[o]).slice(0, 8);
  if (opens.length) out.push('## How lines start', '', '| In Korean | count | In ' + L.name + ' |', '|---|---|---|', ...opens.map(([o, n]) => `| ${o} | ${n} | ${OPENERS[o][lang]} |`), '');
  out.push('## Who talks to whom', '', `First person: ${SELF[lang]}. The reader: ${YOU[lang]}.`, '');
  const strong = k.strong.filter(([w]) => STRONG[w]);
  out.push('## Strong words', '', strong.length ? strong.map(([w, n]) => `${w} ${n} -> ${STRONG[w][lang]}`).join(', ') + '. One per paragraph at most.' : 'None in the Korean voice. Keep it calm.', '');
  out.push('## Sentence length', '', `${LEN[lang](k.avg || 30)} per sentence on average. Mix in one very short line now and then.`, '');
  out.push(`## Never (machine tells in ${L.name})`, '', NEVER[lang].join(', ') + '. The full list is tells/' + lang + '.json; `humanize --lang ' + lang + '` marks them.', '');
  if (k.samples.length) out.push(`## ${who === 'you' ? 'Your' : who + "'s"} own Korean lines (for the feel only)`, '', ...k.samples.slice(0, 10).map((s) => `- ${s}`), '');
  out.push('## Five-line brief', '', '```');
  out.push(`Write as ${k.name}, first person, in ${L.name}: ${REGISTER[lang][register].split('.')[0]}.`);
  out.push(`Carry the Korean habits over, not the Korean words: ${k.ends.slice(0, 3).map(([e]) => ENDINGS[e.split(' ')[0]]?.[lang]).filter(Boolean).join('; ')}.`);
  out.push(`Sentences ${LEN[lang](k.avg || 30)}. Start with a real scene or a fact from the source, never a stock opener.`);
  out.push('Every number, name and quote exactly as the fact lock has it (lock.md). Quote a line only with its [ko:N] mark.');
  out.push(`No machine tells (${NEVER[lang].slice(0, 3).join(', ')}), no emoji, no long dash.`);
  out.push('```', '');
  return out.join('\n');
}

export function buildSheets(inputs, {langs = ['en', 'ja', 'es'], name, registers = {}, outDir} = {}) {
  const {k, md} = koreanVoice(inputs, {name});
  const sheets = Object.fromEntries(langs.map((l) => [l, languageSheet(k, l, {register: registers[l] || DEFAULT_REGISTER[l]})]));
  if (outDir) {
    fs.mkdirSync(outDir, {recursive: true});
    fs.writeFileSync(path.join(outDir, 'ko.md'), md);
    for (const [l, s] of Object.entries(sheets)) fs.writeFileSync(path.join(outDir, `${l}.md`), s);
  }
  return {korean: k, sheets};
}
export const registerOf = (sheet) => (String(sheet || '').match(/<!-- register: ([\w-]+) -->/) || [])[1] || null;
