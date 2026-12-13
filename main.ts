// Boosting make.fun on X: hand-in program.
//
// The entry itself is the list of X posts in POSTS.json beside this file.
// The house reads that list from the repository and reads the posts on X;
// this program's only job is to copy the list into the output directory,
// byte for byte, so the run record holds exactly what was entered.
//
// It runs twice in the grader and must exit 0 both times with identical
// bytes. There is no clock, no randomness and no network here: the same
// input file always produces the same output file.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "POSTS.json");

// The grader mounts the output at /output; locally MAKEFUN_OUTPUT_DIR
// stands in for it so the entry can be smoke-tested before submitting.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const targetPath = join(outputDir, "POSTS.json");

function readPostList(path: string): string[] {
  if (!existsSync(path)) {
    throw new Error(
      `POSTS.json not found at ${path}: the entry list must sit beside main.ts`,
    );
  }
  const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("POSTS.json must hold an object with a posts list");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json must name between 1 and 4 posts");
  }
  for (const post of posts) {
    if (typeof post !== "string" || !post.startsWith("https://x.com/")) {
      throw new Error(`not an X post address: ${String(post)}`);
    }
  }
  return posts as string[];
}

const posts = readPostList(sourcePath);

if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}
copyFileSync(sourcePath, targetPath);

console.log(`handed in ${posts.length} posts to ${targetPath}`);
for (const post of posts) {
  console.log(`  ${post}`);
}
