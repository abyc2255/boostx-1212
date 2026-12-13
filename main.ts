// Boost X 1212 entry program (first revision).
// Reads POSTS.json and echoes the quote-post list into the output directory.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const data = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};
if (!Array.isArray(data.posts) || data.posts.length === 0) {
  console.error("POSTS.json must list at least one post");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts: data.posts }, null, 2) + "\n");
console.log(`boostx-1212: ${data.posts.length} post(s) written to ${outDir}/`);
