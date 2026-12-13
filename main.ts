// Boost X 1212 entry program.
// Reads POSTS.json (the live quote-post URLs), checks every entry is a real
// X status URL from one single account with no repeats and no placeholders,
// then writes the list and a summary into the output directory the grader
// gives us.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(data.posts) || data.posts.length === 0 || data.posts.length > 4) {
  console.error("POSTS.json must list 1 to 4 posts");
  process.exit(1);
}

const seenIds = new Set<string>();
const accounts = new Set<string>();
for (const post of data.posts) {
  const match =
    typeof post === "string" &&
    post.match(/^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d{10,})$/);
  if (!match) {
    console.error(`not a live X status URL: ${String(post)}`);
    process.exit(1);
  }
  accounts.add(match[1].toLowerCase());
  if (seenIds.has(match[2])) {
    console.error(`duplicate status id: ${match[2]}`);
    process.exit(1);
  }
  seenIds.add(match[2]);
}
if (accounts.size !== 1) {
  console.error(`posts must come from one account, saw: ${[...accounts].join(", ")}`);
  process.exit(1);
}

const posts = data.posts as string[];
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
writeFileSync(
  join(outDir, "summary.json"),
  JSON.stringify(
    { competition: "boost-x-daily-20261212-2000", account: [...accounts][0], count: posts.length },
    null,
    2,
  ) + "\n",
);
console.log(`boostx-1212: ${posts.length} post(s) by @${[...accounts][0]} written to ${outDir}/`);
