import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const version = "0.0.2";
const directory = "content/docs/retention";
const temporary = await mkdtemp(join(tmpdir(), "retention-docs-"));
const expected = new Map([
  ["getting-started.mdx", "binary-search 86400000 ordinary"],
  ["scheduling.mdx", "86400000 345600000"],
  ["replay.mdx", "1 DUE_PASS"],
  ["readiness.mdx", "developing 1 candidate_ready 2"],
  ["priority.mdx", "binary-search:5 sorting:0"],
]);
try {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  execFileSync(npm, ["install", "--prefix", temporary, "--ignore-scripts",
    "--no-audit", "--no-fund", "--package-lock=false",
    "--registry=https://registry.npmjs.org", "@0xbuff/retention@" + version],
    { stdio: "inherit", timeout: 120_000, shell: process.platform === "win32" });
  const packageDir = join(temporary, "node_modules", "@0xbuff", "retention");
  const manifest = JSON.parse(await readFile(join(packageDir, "package.json"), "utf8"));
  assert.equal(manifest.version, version);
  const retention = await import(pathToFileURL(join(packageDir, manifest.exports["."].import)).href);
  assert.deepEqual(Object.keys(retention).sort(), ["advanceReview", "evaluateReadiness", "explainReview", "rebuildReview", "scheduleDue", "validateEvents", "validatePolicy"]);
  const api = await readFile(join(directory, "api.mdx"), "utf8");
  for (const name of Object.keys(retention)) {
    assert.match(api, new RegExp("\\b" + name + "\\b"), "Undocumented export: " + name);
  }
  // Verify the exact synthetic scenario shown in the introduction artwork.
  const day = 86_400_000;
  const policy = {
    schemaVersion: 1, algorithmVersion: "1", policyId: "art", policyVersion: "v1",
    scheduling: { intervalsDays: [1, 3, 7], retryDays: 1, maintenanceDays: 30,
      supportAfterMisses: 2, longProbeAction: "restart", dateArithmetic: "elapsed_milliseconds" },
    eligibility: { eligibilityPolicyVersion: "v1", minSuccesses: 2, minSessions: 2,
      minSpanMs: day, requireFresh: true, maxHints: 0, minLadder: 3,
      onFailure: "reset", onNonqualifying: "ignore" },
  };
  const practice = { schemaVersion: 1, kind: "practice_observation", scopeId: "deck",
    conceptId: "binary-search", eventId: "p0", sequence: 0, atMs: 0, sessionId: "p0", outcome: "pass" };
  const credit = (sequence, atMs, sessionId) => ({
    ...practice, kind: "eligible_credited_retrieval", eventId: "c" + sequence,
    sequence, atMs, sessionId, fresh: true, hints: 0, ladder: 3,
    eligibilityPolicyVersion: "v1", creditDecisionId: "decision-" + sequence, decisionVersion: 1,
  });
  const history = [practice, { ...practice, eventId: "p1", sequence: 1, atMs: day / 2 },
    credit(2, day, "A"), credit(3, 4 * day, "B")];
  const value = (result) => {
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    return result.value;
  };
  for (const [index, expectedStage, expectedDue] of [[0, 0, 1], [1, 0, 1], [2, 1, 4], [3, 2, 11]]) {
    const review = value(retention.rebuildReview(policy, "deck", history.slice(0, index + 1), 11 * day));
    assert.equal(review.concepts[0].stageIndex, expectedStage);
    assert.equal(review.concepts[0].dueAtMs, expectedDue * day);
    assert.equal(review.concepts[0].candidate.qualifyingSuccesses, Math.max(0, index - 1));
  }
  const artReview = value(retention.rebuildReview(policy, "deck", history, 11 * day));
  const artCandidate = artReview.concepts[0].candidate;
  assert.equal(artCandidate.distinctSessions, 2);
  assert.equal(artCandidate.qualifyingSpanMs, 3 * day);
  assert.equal(artCandidate.readiness, "candidate_ready");
  const artDue = value(retention.scheduleDue(policy, "deck", artReview, 11 * day));
  assert.equal(artDue.length, 1);
  assert.equal(artDue[0].conceptId, "binary-search");
  assert.equal(artDue[0].recommendationKind, "delayed_retrieval");
  console.log("Verified Retention introduction artwork scenario.");
  const seen = new Set();
  for (const file of (await readdir(directory)).filter((name) => name.endsWith(".mdx"))) {
    const source = await readFile(join(directory, file), "utf8");
    const examples = [...source.matchAll(/^\x60\x60\x60js\r?\n\/\/ retention-docs: runnable\r?\n([\s\S]*?)^\x60\x60\x60\s*$/gm)];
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
  console.log("Verified documented runtime exports and standalone examples.");
} finally {
  await rm(temporary, { recursive: true, force: true });
}
