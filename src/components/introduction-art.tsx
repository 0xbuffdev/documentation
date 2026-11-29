import { useId, useState } from "react";

type Stage = {
  label: string;
  title: string;
  rows: readonly [string, string];
};
type Workflow = {
  title: string;
  description: string;
  stages: readonly [Stage, Stage, Stage];
  transfers: readonly [string, string];
  caption: string;
};

const workflows: Record<string, Workflow> = {
  "/docs/assay": {
    title: "Evidence to technical finding",
    description: "Expected and observed text both equal ok. Assay compares them using an exact text criterion and returns a passing technical finding.",
    stages: [
      { label: "01 / INPUT", title: "Evidence + criteria", rows: ["expected: ok", "observed: ok"] },
      { label: "02 / EVALUATE", title: "Assay", rows: ["exact_text", "ok = ok"] },
      { label: "03 / FINDING", title: "Technical result", rows: ["criterion: pass", "outcome: pass"] },
    ],
    transfers: ["records", "findings"],
    caption: "Example: an exact text comparison. The host decides how to use the technical result.",
  },
  "/docs/preceptor": {
    title: "Request to instructional guidance",
    description: "An authenticated host chooses guided learning with no grants. A hint request reaches Preceptor, which selects the hint strategy and returns a fixed prompt without calling a model.",
    stages: [
      { label: "01 / REQUEST", title: "Host + learner", rows: ["guided_learning", "intent: hint"] },
      { label: "02 / PLAN", title: "Preceptor", rows: ["strategy: hint", "capabilities: []"] },
      { label: "03 / GUIDANCE", title: "Fixed prompt", rows: ["Find a principle", "Choose next step"] },
    ],
    transfers: ["request", "plan"],
    caption: "Example: model-free planning. The host supplies authority; the tutor returns advisory guidance.",
  },
};

function StageNode({ stage, index, x, y, width }: {
  stage: Stage;
  index: number;
  x: number;
  y: number;
  width: number;
}) {
  const engine = index === 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <text x="0" y="-12" className="docs-art-label">{stage.label}</text>
      <rect x="4" y="4" width={width} height="104" rx="7" className="docs-art-shadow" />
      <rect width={width} height="104" rx="7" className={engine ? "docs-art-engine" : "docs-art-node"} />
      {engine && [20, 48, 76].map((pin) => (
        <g key={pin} className="docs-art-pin">
          <rect x="-4" y={pin} width="5" height="8" rx="1" />
          <rect x={width - 1} y={pin} width="5" height="8" rx="1" />
        </g>
      ))}
      <text x="12" y="23" className="docs-art-heading">{stage.title}</text>
      <path d={`M12 34 H${width - 12}`} className="docs-art-divider" />
      {stage.rows.map((row, i) => (
        <g key={row} transform={`translate(12 ${44 + i * 26})`}>
          <rect width={width - 24} height="20" rx="3" className="docs-art-row" />
          <rect x="6" y="7" width="6" height="6" rx="1" className={engine || index === 2 ? "docs-art-pin" : "docs-art-indicator"} />
          <text x="19" y="14" className="docs-art-value">{row}</text>
        </g>
      ))}
    </g>
  );
}

function Transfer({ d, label, x, y, index, arrow }: {
  d: string;
  label: string;
  x: number;
  y: number;
  index: number;
  arrow: string;
}) {
  return (
    <g>
      <path d={d} className="docs-art-rail" markerEnd={`url(#${arrow})`} />
      <path d={d} pathLength="100" className={`docs-art-packet docs-art-packet-${index}`} />
      <text x={x} y={y} textAnchor="middle" className="docs-art-transfer">{label}</text>
    </g>
  );
}

function WorkflowSvg({ workflow, mobile = false }: { workflow: Workflow; mobile?: boolean }) {
  const id = useId();
  const positions = mobile ? [[50, 30], [50, 194], [50, 358]] : [[12, 58], [238, 58], [464, 58]];
  const width = mobile ? 220 : 164;
  return (
    <svg
      className={mobile ? "docs-art-mobile" : "docs-art-wide"}
      viewBox={mobile ? "0 0 320 472" : "0 0 640 184"}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" className="docs-art-arrow" />
        </marker>
      </defs>
      {workflow.transfers.map((label, index) => {
        const [x, y] = positions[index];
        const [nextX, nextY] = positions[index + 1];
        return mobile ? (
          <Transfer key={label} d={`M160 ${y + 104} V${nextY - 5}`} label={label} x={205} y={y + 136} index={index} arrow={id} />
        ) : (
          <Transfer key={label} d={`M${x + width + 5} ${y + 54} H${nextX - 5}`} label={label} x={(x + width + nextX) / 2} y={y + 43} index={index} arrow={id} />
        );
      })}
      {workflow.stages.map((stage, index) => (
        <StageNode key={stage.label} stage={stage} index={index} x={positions[index][0]} y={positions[index][1]} width={width} />
      ))}
    </svg>
  );
}

export function IntroductionArt({ url }: { url: string }) {
  const workflow = workflows[url.replace(/\/$/, "")];
  const [paused, setPaused] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  if (!workflow) return null;

  return (
    <figure className="not-prose docs-intro-art" data-paused={paused} aria-labelledby={titleId} aria-describedby={descriptionId}>
      <div className="docs-art-header">
        <span id={titleId}>{workflow.title}</span>
        <button type="button" className="docs-art-motion" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
          {paused ? "Resume motion" : "Pause motion"}
        </button>
      </div>
      <WorkflowSvg workflow={workflow} />
      <WorkflowSvg workflow={workflow} mobile />
      <p className="sr-only" id={descriptionId}>{workflow.description}</p>
      <figcaption>{workflow.caption}</figcaption>
    </figure>
  );
}
