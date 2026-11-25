// preview: one page with the Korean source next to every language and platform, the check result for each,
// and paste-ready text files (<lang>/<platform>.paste.txt: marks taken out, tags where the platform wants them).
// Nothing is posted.
import fs from 'node:fs';
import path from 'node:path';
import {postfile as P, check as C} from './writer.mjs';
import {LANGS, SOURCE_MARK} from './lang.mjs';
import {loadSettings} from './check.mjs';

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pictureLine = (d) => `[picture: ${d.kind}${P.imageWords(d) ? ' "' + P.imageWords(d).replace(/\n/g, ' / ') + '"' : ''}]`;

// the text you would paste. pictures: true keeps a [picture: ...] line where each picture goes (for reading)
export function pasteText(md, platform, {pictures = true} = {}) {
  let subtitle = '';
  const body = md.replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*subtitle\s*:\s*(.*)$/im, (m, s) => { subtitle = s.trim(); return ''; }).replace(SOURCE_MARK, '').replace(/\s+ko:\d+(?=[\s\]])/g, '').replace(/[ \t]+([.,。、!?])/g, '$1').replace(/[ \t]+$/gm, '');
  const post = P.parsePost(body, platform);
  const parts = post.parts.map((p, i) => {
    const blocks = p.blocks.map((b) => (b.type === 'h2' ? '## ' + b.text : b.type === 'image' ? (pictures ? pictureLine(b) : null) : b.text)).filter((x) => x != null);
    let t = blocks.join('\n\n');
    if (i === post.parts.length - 1 && post.tags.length && platform.tags?.max) t += '\n\n' + (['hashtag', 'topic'].includes(platform.tags.style) ? post.tags.slice(0, platform.tags.max).map((x) => '#' + x.replace(/\s+/g, '')).join(' ') : 'tags: ' + post.tags.slice(0, platform.tags.max).join(', '));
    return t;
  });
  const head = [post.title ? '# ' + post.title : '', subtitle].filter(Boolean).join('\n');
  return (head ? head + '\n\n' : '') + parts.join('\n\n---\n\n');
}

export function writePaste(dir) {
  const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
  const {platforms} = loadSettings(dir);
  const files = [];
  for (const l of run.langs) for (const k of run.platforms[l]) {
    const src = path.join(dir, l, `${k}.md`);
    const md = fs.readFileSync(src, 'utf8');
    if (md.includes(P.PLACEHOLDER)) continue;
    const f = path.join(dir, l, `${k}.paste.txt`);
    fs.writeFileSync(f, pasteText(md, platforms[l][k], {pictures: false}) + '\n');
    files.push(f);
  }
  return files;
}

function partsHtml(md, platform) {
  const body = md.replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*subtitle\s*:\s*(.*)$/im, '');
  const subtitle = (md.match(/^\s*subtitle\s*:\s*(.*)$/im) || [])[1] || '';
  const post = P.parsePost(body.replace(/\s+ko:(\d+)(?=[\s\]])/g, ' ko$1'), platform);
  const mark = (t) => esc(t).replace(/\s*\[ko:\s*([\d,\s-]+)\]/g, (m, n) => `<sup class="ko" title="Korean source line ${n}">ko ${n}</sup>`).replace(/\n/g, '<br>');
  const out = [];
  if (post.title) out.push(`<h3>${esc(post.title)}</h3>`);
  if (subtitle) out.push(`<p class="sub">${esc(subtitle)}</p>`);
  post.parts.forEach((p, i) => {
    const clean = p.text.replace(SOURCE_MARK, '');
    const n = C.length(clean, platform.count);
    out.push(`<div class="part">${p.blocks.map((b) => (b.type === 'h2' ? `<h4>${esc(b.text)}</h4>` : b.type === 'image' ? `<div class="pic"><span>${esc(b.kind)}</span>${esc(P.imageWords(b).replace(/\n/g, ' / '))}${(b.args || []).find((x) => /^ko\d+/.test(x)) ? ` <sup class="ko">ko ${(b.args.find((x) => /^ko\d+/.test(x))).slice(2)}</sup>` : ''}</div>` : `<p>${mark(b.text)}</p>`)).join('')}${platform.kind !== 'article' ? `<div class="count">${n} / ${platform.maxChars}${platform.count === 'x-weighted' ? ' weighted' : ''}${post.parts.length > 1 ? ` · ${i + 1}/${post.parts.length}` : ''}</div>` : ''}</div>`);
  });
  if (post.tags.length) out.push(`<p class="tags">${post.tags.map((t) => (platform.tags?.style === 'hashtag' ? '#' + esc(t.replace(/\s+/g, '')) : esc(t))).join(' · ')}</p>`);
  return out.join('');
}

export function previewHtml(dir) {
  const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(dir, 'lock.json'), 'utf8'));
  const {platforms} = loadSettings(dir);
  const checked = fs.existsSync(path.join(dir, 'check.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'check.json'), 'utf8')) : null;
  const status = (l, k) => checked?.results.find((r) => r.lang === l && r.key === k);
  const review = (l) => { const f = path.join(dir, 'review', `${l}.answer.md`); if (!fs.existsSync(f)) return 'no second read yet'; const v = (fs.readFileSync(f, 'utf8').match(/VERDICT\s*:\s*(PASS|FIX)/i) || [])[1]; return v ? 'second read: ' + v.toUpperCase() : 'second read saved'; };
  const sections = run.langs.map((l) => `<section class="lang"><div class="lh"><b>${esc(LANGS[l].native)}</b><span>${esc(LANGS[l].name)} · ${esc(run.registers[l])} · ${esc(review(l))}</span></div><div class="cards">${run.platforms[l].map((k) => {
    const md = fs.readFileSync(path.join(dir, l, `${k}.md`), 'utf8');
    const s = status(l, k);
    const fails = s ? s.findings.filter((f) => f.level === 'fail').length : null, warns = s ? s.findings.filter((f) => f.level === 'warn').length : null;
    const badge = s == null ? '<em>not checked</em>' : fails ? `<em class="bad">${fails} to fix</em>` : `<em class="ok">checked${warns ? `, ${warns} to look at` : ''}</em>`;
    return `<article lang="${l}"><div class="ph"><span>${esc(platforms[l][k].name)}</span>${badge}${s?.tells ? `<small>tells ${s.tells.score}</small>` : ''}</div>${md.includes(P.PLACEHOLDER) ? '<p class="empty">not written yet</p>' : partsHtml(md, platforms[l][k])}</article>`;
  }).join('')}</div></section>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(run.title)} · connect-ai-localizer</title>
<style>
:root{--bg:#0b0a08;--panel:#110f0c;--fg:#f3ede2;--mute:#9a9183;--gold:#D6892A;--line:#2a251e;--ok:#9cc59a;--bad:#ff8a65}
*{box-sizing:border-box}html,body{overflow-x:hidden}body{overflow-wrap:anywhere;margin:0;background:var(--bg);color:var(--fg);font:15px/1.7 -apple-system,"Helvetica Neue","Hiragino Sans","Apple SD Gothic Neo","Noto Sans JP","Noto Sans KR",sans-serif}
main{max-width:1480px;margin:0 auto;padding:44px 24px 70px}.k{color:var(--gold);letter-spacing:.22em;font-size:11px;text-transform:uppercase}
h1{font-family:"Bodoni 72",Didot,"Times New Roman",serif;font-weight:400;font-size:40px;margin:6px 0 4px;letter-spacing:.01em}.lead{color:var(--mute);margin:0 0 28px}
.grid{display:grid;grid-template-columns:330px minmax(0,1fr);gap:26px;align-items:start}
.src{border:1px solid var(--line);background:var(--panel);padding:18px 18px 8px;position:sticky;top:16px;max-height:calc(100vh - 32px);overflow:auto}
.src h2,.lh b{font-family:"Bodoni 72",Didot,serif;font-weight:400}.src h2{font-size:22px;margin:0 0 4px}.src p{margin:0 0 12px;font-size:13px;color:var(--mute)}
.src ol{margin:0;padding:0;list-style:none}.src li{display:grid;grid-template-columns:28px 1fr;gap:6px;font-size:13.5px;padding:5px 0;border-top:1px solid var(--line)}.src li i{color:var(--gold);font-style:normal;font:11px/2 ui-monospace,Menlo,monospace}
.lang{margin:0 0 34px}.lh{display:flex;align-items:baseline;gap:14px;border-bottom:1px solid var(--gold);padding-bottom:8px;margin-bottom:14px}.lh b{font-size:30px}.lh span{color:var(--mute);font-size:13px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr));gap:16px}
article{border:1px solid var(--line);background:var(--panel);padding:16px 18px}.ph{display:flex;gap:10px;align-items:baseline;margin-bottom:10px}.ph span{letter-spacing:.16em;text-transform:uppercase;font-size:11px;color:var(--gold)}
.ph em{font-style:normal;font-size:12px;color:var(--mute)}.ph em.ok{color:var(--ok)}.ph em.bad{color:var(--bad)}.ph small{margin-left:auto;color:var(--mute);font-size:12px}
h3{font-size:19px;margin:0 0 4px;line-height:1.35}.sub{color:var(--mute);margin:0 0 10px}h4{font-size:15px;margin:14px 0 4px;color:var(--gold)}
.part{border-top:1px dashed var(--line);padding-top:8px;margin-top:8px}.part:first-of-type{border-top:0;margin-top:0;padding-top:0}.part p{margin:0 0 8px}
.pic{font-size:12.5px;color:#e9d4b4;border:1px solid rgba(214,137,42,.35);padding:6px 9px;margin:6px 0 10px}.pic span{color:var(--gold);letter-spacing:.12em;text-transform:uppercase;font-size:10px;margin-right:8px}
.count{text-align:right;color:var(--mute);font:11px ui-monospace,Menlo,monospace}.tags{color:var(--gold);font-size:13px}.empty{color:var(--mute)}
sup.ko{color:var(--gold);font:10px ui-monospace,Menlo,monospace;margin-left:3px}
footer{color:var(--mute);font-size:12px;margin-top:30px;border-top:1px solid var(--line);padding-top:14px}
@media(max-width:900px){.grid{grid-template-columns:minmax(0,1fr)}.src{position:static;max-height:none}h1{font-size:30px}main{padding:30px 16px}.cards{grid-template-columns:1fr}}
</style></head><body><main><div class="k">connect-ai-localizer · drafts only, nothing posted</div><h1>${esc(run.title)}</h1><p class="lead">${run.langs.map((l) => LANGS[l].name).join(', ')} from one Korean source. Re-written for each platform, every number and name held to the source${checked ? ` · check: ${checked.fails} to fix, ${checked.warns} to look at` : ''}.</p>
<div class="grid"><aside class="src"><h2>한국어 원문</h2><p>${lock.lines.length} lines · numbers ${esc(lock.numbers.join(', ') || 'none')}</p><ol>${lock.lines.map((x) => `<li><i>${x.n}</i><span>${esc(x.text)}</span></li>`).join('')}</ol></aside><div>${sections}</div></div>
<footer>Made with connect-ai-localizer by CONNECT AI LAB. Paste-ready text: &lt;lang&gt;/&lt;platform&gt;.paste.txt. Posting is your click.</footer></main></body></html>
`;
}

export function writePreview(dir) {
  const files = writePaste(dir);
  const f = path.join(dir, 'index.html');
  fs.writeFileSync(f, previewHtml(dir));
  return {index: f, paste: files};
}
