// Boost X 1212: hand the grader the four live quote links, nothing else.
// The list lives in POSTS.json next to this file; we sanity-check its shape
// before copying it out, so a placeholder can never slip through as an entry.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Entry = { posts: string[] };

const sourceDir = process.env.MAKEFUN_BOT_DIR || ".";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR || "out";

function fail(message: string): never {
  console.error(`boostx-1212 rejected: ${message}`);
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(join(sourceDir, "POSTS.json"), "utf8"));
} catch {
  fail("POSTS.json is missing or not valid JSON");
}

const posts = (parsed as Partial<Entry>).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("expected between one and four post URLs");
}

const statusPattern = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const url of posts) {
  const hit = typeof url === "string" ? statusPattern.exec(url) : null;
  if (!hit) fail(`not an X status URL: ${String(url)}`);
  handles.add(hit[1].toLowerCase());
  if (ids.has(hit[2])) fail(`status ${hit[2]} listed twice`);
  ids.add(hit[2]);
}
if (handles.size !== 1) fail("all posts must share one author");

mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
const summary = {
  competition: "boost-x-daily-20261212-2000",
  author: [...handles][0],
  quotes: posts.length,
  statusIds: [...ids].sort(),
};
writeFileSync(join(targetDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(`boostx-1212: ${posts.length} quotes by @${summary.author}`);
