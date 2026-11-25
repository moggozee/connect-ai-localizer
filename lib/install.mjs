// Skill installer, the same shape as the other CONNECT AI LAB employees (connect-ai-writer, connect-ai-motion, ...):
// the kit is copied to ~/.connect-ai/connect-ai-localizer/<version>/ (npx caches get cleaned), its dependencies
// (connect-ai-writer) are installed there once, and skill/ is copied into each agent's skills folder with the
// full path of that copy written in. Only our own folder is ever created or removed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {KIT, KIT_NAME, VERSION, REPO} from './name.mjs';

const MARKER = '.connect-ai-localizer.json';
export const runtimeRoot = ({home = os.homedir(), env = process.env} = {}) => path.join(env.CONNECT_AI_HOME || path.join(home, '.connect-ai'), KIT_NAME);

function copyDir(src, dst) {
  fs.mkdirSync(dst, {recursive: true});
  let n = 0;
  for (const e of fs.readdirSync(src, {withFileTypes: true})) {
    if (e.name === '.DS_Store' || e.name === 'node_modules') continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) n += copyDir(s, d);
    else if (e.isFile()) { fs.copyFileSync(s, d); n++; }
  }
  return n;
}
function defaultNpm(args, {cwd}) {
  const r = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, {cwd, encoding: 'utf8', timeout: 10 * 60 * 1000, shell: process.platform === 'win32', windowsHide: true});
  return {code: r.error ? 1 : r.status, out: ((r.stdout || '') + (r.stderr || '')).trim()};
}

export function installRuntime({home = os.homedir(), env = process.env, kit = KIT, npm = defaultNpm, log = console.log, dryRun = false} = {}) {
  const dir = path.join(runtimeRoot({home, env}), VERSION);
  const bin = path.join(dir, 'bin', 'cli.mjs');
  if (dryRun || path.resolve(kit) === path.resolve(dir)) return {dir, bin};
  const pkg = JSON.parse(fs.readFileSync(path.join(kit, 'package.json'), 'utf8'));
  for (const e of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (e !== 'node_modules') fs.rmSync(path.join(dir, e), {recursive: true, force: true});
  fs.mkdirSync(dir, {recursive: true});
  for (const f of [...new Set([...(pkg.files || []), 'package.json'])]) {
    const s = path.join(kit, f.replace(/\/$/, ''));
    if (!fs.existsSync(s)) continue;
    const d = path.join(dir, f.replace(/\/$/, ''));
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else { fs.mkdirSync(path.dirname(d), {recursive: true}); fs.copyFileSync(s, d); }
  }
  const have = fs.existsSync(path.join(dir, 'node_modules', 'connect-ai-writer', 'lib', 'check.mjs'));
  if (!have) {
    log(`  runtime: ${dir}`);
    log('    npm install --omit=dev (connect-ai-writer, once)...');
    const r = npm(['install', '--omit=dev', '--no-audit', '--no-fund'], {cwd: dir});
    if (r.code !== 0) { fs.rmSync(dir, {recursive: true, force: true}); throw new Error(`npm install in ${dir} failed: ${String(r.out).split('\n').slice(-4).join(' ')}`); }
  } else log(`  runtime: ${dir}  (already there)`);
  return {dir, bin};
}

export function agentTable({home = os.homedir(), env = process.env} = {}) {
  const claude = env.CLAUDE_CONFIG_DIR || path.join(home, '.claude');
  const codex = env.CODEX_HOME || path.join(home, '.codex');
  const shared = path.join(home, '.agents', 'skills');
  return [
    {key: 'claude', label: 'Claude Code', detect: [claude], skills: path.join(claude, 'skills')},
    {key: 'codex', label: 'Codex', detect: [codex], skills: shared},
    {key: 'antigravity', label: 'Antigravity', detect: [path.join(home, '.gemini', 'config'), path.join(home, '.gemini', 'antigravity')], skills: path.join(home, '.gemini', 'config', 'skills')},
    {key: 'cursor', label: 'Cursor', detect: [path.join(home, '.cursor')], skills: path.join(home, '.cursor', 'skills')},
  ];
}
const exists = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
const mine = (dir) => { try { return JSON.parse(fs.readFileSync(path.join(dir, MARKER), 'utf8')).package === KIT_NAME; } catch { return false; } };

function targets({agent = 'all', dir, home = os.homedir(), env = process.env}) {
  if (dir) return [{label: 'folder you gave', dest: path.join(path.resolve(dir), KIT_NAME)}];
  const table = agentTable({home, env});
  let keys = agent === 'all' ? table.filter((a) => a.detect.some(exists)).map((a) => a.key) : agent.split(',').map((k) => k.trim().toLowerCase());
  const bad = keys.filter((k) => !table.some((a) => a.key === k));
  if (bad.length) throw new Error(`unknown agent: ${bad.join(', ')}. Use ${table.map((a) => a.key).join(', ')}, or --dir <folder>.`);
  if (!keys.length) keys = env.CLAUDECODE ? ['claude'] : ['claude', 'codex', 'antigravity'];
  const seen = new Map();
  for (const a of keys.map((k) => table.find((t) => t.key === k))) { const d = path.join(a.skills, KIT_NAME); if (seen.has(d)) seen.get(d).label += ', ' + a.label; else seen.set(d, {label: a.label, dest: d}); }
  return [...seen.values()];
}

export function pinSkill(md, {bin, kit}) {
  const block = `<!-- connect-ai-localizer:runtime -->\nOn this computer the kit runs as: \`node ${JSON.stringify(bin)}\` (that is \`CL\` below). If that file is gone, use \`npx github:${REPO}\`. The kit folder (\`<kit>\`) is \`${kit}\`.\n<!-- /connect-ai-localizer:runtime -->`;
  return md.replace(/<!-- connect-ai-localizer:runtime -->[\s\S]*?<!-- \/connect-ai-localizer:runtime -->/, block);
}

export function installSkill({agent, dir, dryRun, log = console.log, home = os.homedir(), env = process.env, runtime = true, npm, kit = KIT} = {}) {
  const list = targets({agent, dir, home, env});
  const rt = runtime ? installRuntime({home, env, kit, npm, log, dryRun}) : {dir: kit, bin: path.join(kit, 'bin', 'cli.mjs')};
  for (const t of list) {
    const action = !exists(t.dest) ? 'install' : mine(t.dest) ? 'update' : 'skip';
    log(`  ${t.label}: ${t.dest}  ${action}${action === 'skip' ? ' (another folder with this name is there)' : ''}`);
    t.action = action;
    if (dryRun || action === 'skip') continue;
    if (action === 'update') fs.rmSync(t.dest, {recursive: true, force: true});
    copyDir(path.join(kit, 'skill'), t.dest);
    const f = path.join(t.dest, 'SKILL.md');
    fs.writeFileSync(f, pinSkill(fs.readFileSync(f, 'utf8'), {bin: rt.bin, kit: rt.dir}));
    fs.writeFileSync(path.join(t.dest, MARKER), JSON.stringify({package: KIT_NAME, version: VERSION, kit: rt.dir, bin: rt.bin, installedAt: new Date().toISOString()}, null, 2) + '\n');
    t.done = true;
  }
  return list;
}

export function removeSkill({agent, dir, dryRun, log = console.log, home = os.homedir(), env = process.env} = {}) {
  for (const t of targets({agent, dir, home, env})) {
    if (!exists(t.dest)) continue;
    const ok = mine(t.dest);
    log(`  ${t.dest}  ${ok ? 'remove' : 'keep (not ours)'}`);
    if (ok && !dryRun) fs.rmSync(t.dest, {recursive: true, force: true});
  }
}
