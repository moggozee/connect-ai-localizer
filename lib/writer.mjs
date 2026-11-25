// connect-ai-writer is a dependency, not a copy. Its fact check, subtitle reader, post reader, voice sheet and
// humanize engine are called from here, so a fix in the writer is a fix in the localizer too.
// CONNECT_AI_WRITER_DIR=<folder> points at a writer checkout instead of node_modules (for working on both at once).
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

function writerDir() {
  const env = process.env.CONNECT_AI_WRITER_DIR;
  if (env) {
    if (!fs.existsSync(path.join(env, 'lib', 'check.mjs'))) throw new Error(`CONNECT_AI_WRITER_DIR=${env} has no lib/check.mjs.`);
    return path.resolve(env);
  }
  try {
    const req = createRequire(import.meta.url);
    return path.dirname(req.resolve('connect-ai-writer/package.json'));
  } catch {
    throw new Error('connect-ai-writer is not installed next to connect-ai-localizer. Run "npm install" in the localizer folder (it comes from github:wonseokjung/connect-ai-writer).');
  }
}

export const WRITER = writerDir();
const load = (f) => import(pathToFileURL(path.join(WRITER, 'lib', f)).href);

export const check = await load('check.mjs');
export const source = await load('source.mjs');
export const postfile = await load('postfile.mjs');
export const voice = await load('voice.mjs');
export const humanize = await load('humanize.mjs');
export const writerVersion = JSON.parse(fs.readFileSync(path.join(WRITER, 'package.json'), 'utf8')).version;
export const writerBanned = () => JSON.parse(fs.readFileSync(path.join(WRITER, 'banned.json'), 'utf8'));
