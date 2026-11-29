import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [art, route, css, actions, meta, overview] = await Promise.all([
  "src/components/introduction-art.tsx",
  "src/routes/docs/$.tsx",
  "src/app.css",
  "src/components/ai/page-actions.tsx",
  "content/docs/throughline/meta.json",
  "content/docs/throughline/index.mdx",
].map((path) => readFile(path, "utf8")));

test("conceptual art is limited to Assay, Preceptor and Retention introductions, after page actions", () => {
  assert.deepEqual([...art.matchAll(/^\s+"(\/docs\/[^"]+)": \{/gm)].map((match) => match[1]), ["/docs/assay", "/docs/preceptor", "/docs/retention"]);
  assert.match(art, /if \(!workflow\) return null/);
  assert.match(route, /<ViewOptions[^\n]*\/>\s*<\/div>\s*<IntroductionArt url=\{url\} \/>\s*<DocsBody/);
  assert.match(overview, /<ThroughlineDemo id="checkout" \/>/);
});

test("workflow art uses native SVG, theme tokens and accessible motion controls", () => {
  assert.match(art, /<svg/);
  assert.match(art, /<figcaption>/);
  assert.match(art, /aria-describedby=\{descriptionId\}/);
  assert.match(art, /aria-pressed=\{paused\}/);
  assert.match(art, /useId\(\)/);
  assert.match(css, /\.docs-intro-art\[data-paused="true"\] \.docs-art-packet \{ animation-play-state: paused; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.docs-intro-art \.docs-art-packet \{ animation: none !important; display: none; \}/);
  assert.match(css, /\.docs-intro-art rect \{ rx: var\(--radius\); \}/);
  assert.match(css, /\.docs-art-viewport \{ overflow-x: auto; max-width: 100%; \}/);
  assert.match(art, /function AssayArt/);
  assert.match(art, /function PreceptorArt/);
  assert.match(art, /ALL: pass ∧ pass/);
  assert.match(art, /CLOSED DISPATCHER/);
  assert.doesNotMatch(art, /\brx=/);
  assert.match(css, /\.docs-art-pin \{ fill: var\(--brand-orange\); \}/);
});

test("Throughline has no product icon and Cursor is absent from page actions", () => {
  assert.equal(JSON.parse(meta).icon, undefined);
  assert.doesNotMatch(overview, /^icon:/m);
  assert.doesNotMatch(actions, /Open in Cursor|cursor:\/\//);
  for (const label of ["Open in GitHub", "View as Markdown", "Open in ChatGPT", "Open in Claude"]) {
    assert.ok(actions.includes(label));
  }
});

test("Retention art shows concrete review transitions and separates credited readiness", () => {
  assert.match(art, /product === "\/docs\/retention" && <RetentionArt marker=\{marker\} \/>/);
  const retention = art.slice(art.indexOf("function RetentionArt"), art.indexOf("export function IntroductionArt"));
  for (const text of ["intervals: 1 / 3 / 7 days", "clock: day 11", "day 0.5", "0 (early)", "PRACTICE / ALL 4 PASSES", "ELIGIBILITY / CREDITED ONLY", "span: 3 days", "delayed_retrieval · due now", "candidate_ready", "No credit or mastery award"]) {
    assert.ok(retention.includes(text), text);
  }
  assert.match(retention, /<Trace[^\n]*step=\{6\}/);
  assert.doesNotMatch(retention, /\brx=/);
});
