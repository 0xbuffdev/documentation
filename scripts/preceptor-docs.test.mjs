import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

const directory = "content/docs/preceptor";
const pages = ["index", "getting-started", "policy", "sessions", "memory", "summaries", "architecture", "api", "contracts"];
const files = (await readdir(directory)).filter((name) => name.endsWith(".mdx"));
const sources = new Map(await Promise.all(files.map(async (name) => [
  name.slice(0, -4), await readFile(join(directory, name), "utf8"),
])));

test("Preceptor navigation covers all pages", async () => {
  const meta = JSON.parse(await readFile(join(directory, "meta.json"), "utf8"));
  assert.equal(meta.root, true);
  assert.deepEqual(meta.pages, pages);
  assert.deepEqual([...sources.keys()].sort(), [...pages].sort());
});

test("Preceptor links resolve and installation uses the public package", () => {
  let runnable = 0;
  for (const [page, source] of sources) {
    runnable += [...source.matchAll(/^\x60\x60\x60js\r?\n\/\/ preceptor-docs: runnable\r?\n/gm)].length;
    const prose = source.replace(/^\x60\x60\x60[^\n]*\n[\s\S]*?^\x60\x60\x60\s*$/gm, "");
    for (const match of prose.matchAll(/\]\(\/docs\/preceptor(?:\/([a-z0-9-]+))?(?:#([^)]*))?\)/g)) {
      const target = sources.get(match[1] ?? "index");
      assert.ok(target, page + ": " + match[0]);
      if (match[2]) assert.ok([...target.matchAll(/^## (.+)$/gm)].some((m) => m[1].toLowerCase().replaceAll(" ", "-") === match[2]), match[0]);
    }
    assert.doesNotMatch(prose, /\bPT-I\d+\b/, page);
    assert.doesNotMatch(source, /(?:npm install|pnpm add|yarn add)\s+@0xbuff\/preceptor@\S+/, page);
  }
  assert.equal(runnable, 4);
  const start = sources.get("getting-started");
  for (const command of ["npm install", "pnpm add", "yarn add"]) assert.ok(start.includes(command + " @0xbuff/preceptor\n"));
  assert.doesNotMatch(sources.get("index"), /npm install/);
});

test("Preceptor skill installation and changelog follow the product documentation conventions", () => {
  const intro = sources.get("index");
  const start = sources.get("getting-started");
  assert.ok(intro.includes("[Changelog](https://0xbuff.com/changelog/preceptor)"));
  assert.ok(intro.includes("[Agent skill](/docs/preceptor/getting-started#agent-skill)"));
  assert.doesNotMatch(intro, /npx skills add/);
  assert.match(start, /## Installation[\s\S]*?## Agent skill\n\n[\s\S]*?\x60{3}sh\nnpx skills add 0xbuffdev\/skills --skill preceptor\n\x60{3}\n\n## Quick start/);
});
