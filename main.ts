// Boost X Daily 20261217 entrypoint.
// Reads POSTS.json from the bot folder, verifies the list holds one to
// four x.com status addresses from a single account, then writes the
// same bytes to the output folder.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR || '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
const data: unknown = JSON.parse(raw);

if (!data || typeof data !== 'object' || !('posts' in data)) {
  throw new Error('POSTS.json must be an object with a posts field');
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error('posts must list between one and four addresses');
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const ids = new Set<string>();
let handle = '';
for (const item of posts) {
  if (typeof item !== 'string') throw new Error('every post must be a string');
  const match = pattern.exec(item);
  if (!match) throw new Error('not an x.com status address: ' + item);
  if (ids.has(match[2])) throw new Error('duplicate status id ' + match[2]);
  ids.add(match[2]);
  if (handle && handle !== match[1]) throw new Error('posts come from different accounts');
  handle = match[1];
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
// The house runs this twice, so the output must be byte-identical each time.
console.log('boost entry ready: ' + posts.length + ' posts by @' + handle);
