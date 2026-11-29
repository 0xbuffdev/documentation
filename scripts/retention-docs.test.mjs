import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

const directory = "content/docs/retention";
const pages = ["index","getting-started","policies","scheduling","events","replay","readiness","priority","integration","architecture","api","contracts"];
const files = (await readdir(directory)).filter((name) => name.endsWith(".mdx"));
const sources = new Map(await Promise.all(files.map(async (name) => [
  name.slice(0, -4), await readFile(join(directory, name), "utf8"),
])));

test("Retention navigation covers all pages", async () => {
  const meta = JSON.parse(await readFile(join(directory, "meta.json"), "utf8"));
  assert.equal(meta.root, true);
  assert.deepEqual(meta.pages, pages);
  assert.deepEqual([...sources.keys()].sort(), [...pages].sort());
});

test("Retention links resolve and installation uses the public package", () => {
  let runnable = 0;
  for (const [page, source] of sources) {
    runnable += [...source.matchAll(/^\x60\x60\x60js\r?\n\/\/ retention-docs: runnable\r?\n/gm)].length;
    const prose = source.replace(/^\x60\x60\x60[^\n]*\n[\s\S]*?^\x60\x60\x60\s*$/gm, "");
    for (const match of prose.matchAll(/\]\(\/docs\/retention(?:\/([a-z0-9-]+))?(?:#([^)]*))?\)/g)) {
      const target = sources.get(match[1] ?? "index");
      assert.ok(target, page + ": " + match[0]);
      if (match[2]) assert.ok([...target.matchAll(/^## (.+)$/gm)].some((m) => m[1].toLowerCase().replaceAll(" ", "-") === match[2]), match[0]);
    }
    assert.doesNotMatch(prose, /\b(?:RV-I\d+|RET-\d+)\b|0xbuffdev\/context/, page);
    assert.doesNotMatch(source, /(?:npm install|pnpm add|yarn add)\s+@0xbuff\/retention@\S+/, page);
  }
  assert.equal(runnable, 5);
  const start = sources.get("getting-started");
  for (const command of ["npm install", "pnpm add", "yarn add"]) assert.ok(start.includes(command + " @0xbuff/retention\n"));
  assert.doesNotMatch(sources.get("index"), /npm install/);
});

test("Retention has its own product root and published release reference", async () => {
  const root = JSON.parse(await readFile("content/docs/meta.json", "utf8"));
  assert.ok(root.pages.includes("retention"));
  assert.ok(sources.get("index").includes("[Changelog](https://0xbuff.com/changelog/retention)"));
});

test("Retention skill installation follows the product documentation conventions", () => {
  const intro = sources.get("index");
  const start = sources.get("getting-started");
  assert.ok(intro.includes("[Agent skill](/docs/retention/getting-started#agent-skill)"));
  assert.doesNotMatch(intro, /npx skills add/);
  assert.match(start, /## Installation[\s\S]*?## Agent skill\n\n[\s\S]*?\x60{3}sh\nnpx skills add 0xbuffdev\/skills --skill retention\n\x60{3}\n\n## Quick start/);
  assert.equal([...start.matchAll(/npx skills add/g)].length, 1);
});
