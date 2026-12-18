// Levi's Boost entry: validate the post list, then hand it to the grader.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw);
const posts: string[] = Array.isArray(parsed.posts) ? parsed.posts : [];

if (posts.length === 0 || posts.length > 4) {
  throw new Error(`expected 1-4 posts, got ${posts.length}`);
}
const seen = new Set<string>();
for (const url of posts) {
  if (!/^https:\/\/x\.com\/fxhpul\/status\/\d+$/.test(url)) {
    throw new Error(`unexpected post address: ${url}`);
  }
  if (seen.has(url)) throw new Error(`duplicate post: ${url}`);
  seen.add(url);
}

mkdirSync(outputDir, { recursive: true });
// Write the list back in canonical form so both grader runs agree byte for byte.
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`boost entry ready: ${posts.length} posts by @fxhpul`);
