import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const version = "0.0.2";
const directory = "content/docs/preceptor";
const temporary = await mkdtemp(join(tmpdir(), "preceptor-docs-"));
const expected = new Map([
  ["getting-started.mdx", "Predict what happens next and explain the reasoning behind your prediction."],
  ["sessions.mdx", "completed"],
  ["memory.mdx", "completed"],
  ["summaries.mdx", "applied"],
]);
try {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  execFileSync(npm, ["install", "--prefix", temporary, "--ignore-scripts",
    "--no-audit", "--no-fund", "--package-lock=false",
    "--registry=https://registry.npmjs.org", "@0xbuff/preceptor@" + version],
    { stdio: "inherit", timeout: 120_000, shell: process.platform === "win32" });
  const packageDir = join(temporary, "node_modules", "@0xbuff", "preceptor");
  const manifest = JSON.parse(await readFile(join(packageDir, "package.json"), "utf8"));
  assert.equal(manifest.version, version);
  const preceptor = await import(pathToFileURL(join(packageDir, manifest.exports["."].import)).href);
  assert.equal(preceptor.POLICY_REVISION, "preceptor-policy-v1");
  assert.equal(preceptor.SUMMARY_SCHEMA_VERSION, "preceptor-summary-v1");
  const api = await readFile(join(directory, "api.mdx"), "utf8");
  for (const name of Object.keys(preceptor)) {
    assert.match(api, new RegExp("\\b" + name + "\\b"), "Undocumented export: " + name);
  }
  const limits = await readFile(join(directory, "contracts.mdx"), "utf8");
  for (const [name, value] of Object.entries(preceptor.SESSION_LIMITS)) {
    assert.ok(limits.includes("| " + name + " | " + value.toLocaleString("en-US") + " |"), "Missing or incorrect limit: " + name);
  }
  const seen = new Set();
  for (const file of (await readdir(directory)).filter((name) => name.endsWith(".mdx"))) {
    const source = await readFile(join(directory, file), "utf8");
    const examples = [...source.matchAll(/^\x60\x60\x60js\r?\n\/\/ preceptor-docs: runnable\r?\n([\s\S]*?)^\x60\x60\x60\s*$/gm)];
    assert.equal(examples.length, expected.has(file) ? 1 : 0, file);
    for (const match of examples) {
      const path = join(temporary, file.replace(".mdx", ".mjs"));
      await writeFile(path, match[1]);
      const output = execFileSync(process.execPath, [path], { encoding: "utf8", timeout: 10_000 }).trim();
      assert.equal(output, expected.get(file), file);
      seen.add(file);
      console.log("Verified " + file + ": " + output);
    }
  }
  assert.deepEqual([...seen].sort(), [...expected.keys()].sort());
  console.log("Verified documented runtime exports and session limits.");
} finally {
  await rm(temporary, { recursive: true, force: true });
}
