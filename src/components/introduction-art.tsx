import { useId, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

const workflows = {
	"/docs/assay": {
		title: "From evidence to a finding",
		description: "A sealed definition and evidence enter Assay. After verification, exact text compares ok with ok and a numeric range check compares 101 mV with the inclusive range 98 to 102 mV. Both required findings pass, so their all group produces a passing private technical result.",
		caption: "Two required checks, one technical result. Academic decisions remain with the host.",
	},
	"/docs/preceptor": {
		title: "A hint with scoped lesson context",
		description: "The host binds guided learning, a lesson revision and permission to read it. The learner requests a hint. Preceptor selects a strategy and calls the optional model. The model requests lesson.read; the dispatcher authorizes the call and the host adapter returns revision r1. The model receives the excerpt and returns advisory guidance.",
		caption: "The model requests operations, Preceptor checks them, and the host owns authority and lesson access.",
	},
	"/docs/retention": {
		title: "From retrieval practice to the next review",
		description: "A host supplies an example policy with intervals of one, three and seven elapsed days, an eligibility policy requiring two qualifying successes in two sessions at least one day apart, and a clock at day eleven. Binary search passes practice at day zero and again at half a day. The early pass keeps the due date at day one. Host-admitted credited passes at days one and four move the due dates to days four and eleven. Reconciliation feeds all four passes into practice scheduling, and only the two credited passes into candidate readiness. At day eleven the due queue contains a delayed retrieval recommendation; the two credited sessions span three days and meet the advisory candidate thresholds.",
		caption: "Example intervals: 1, 3, 7 days. An early pass keeps its due date; due passes advance the schedule. Only host-admitted credited evidence counts toward candidate readiness.",
	},
} as const;

type Product = keyof typeof workflows;

function Panel({ x, y, w, h, children, engine = false }: {
	x: number; y: number; w: number; h: number; children: ReactNode; engine?: boolean;
}) {
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect x="4" y="4" width={w} height={h} className="docs-art-shadow" />
			<rect width={w} height={h} className={engine ? "docs-art-engine" : "docs-art-node"} />
			{children}
		</g>
	);
}

function Label({ x, y, children }: { x: number; y: number; children: ReactNode }) {
	return <text x={x} y={y} className="docs-art-label">{children}</text>;
}

function Heading({ x, y, children }: { x: number; y: number; children: ReactNode }) {
	return <text x={x} y={y} className="docs-art-heading">{children}</text>;
}

function Value({ x, y, children, accent = false }: { x: number; y: number; children: ReactNode; accent?: boolean }) {
	return <text x={x} y={y} className={accent ? "docs-art-value docs-art-accent" : "docs-art-value"}>{children}</text>;
}

function Row({ x, y, w, children }: { x: number; y: number; w: number; children: ReactNode }) {
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect width={w} height="22" className="docs-art-row" />
			<Value x={8} y={15}>{children}</Value>
		</g>
	);
}

function Pin({ x, y }: { x: number; y: number }) {
	return <rect x={x - 3} y={y - 3} width="6" height="6" className="docs-art-pin" />;
}

function Trace({ d, step, marker }: { d: string; step: number; marker: string }) {
	return (
		<g>
			<path d={d} className="docs-art-rail" markerEnd={`url(#${marker})`} />
			<path d={d} pathLength="100" className="docs-art-packet" style={{ "--packet-delay": `${step * 1.5}s` } as CSSProperties} />
		</g>
	);
}

function AssayArt({ marker }: { marker: string }) {
	return (
		<>
			<Panel x={22} y={24} w={250} h={113}>
				<Label x={14} y={19}>01 / SEALED DEFINITION</Label>
				<Heading x={14} y={39}>Required criteria</Heading>
				<Row x={14} y={49} w={222}>text = ok</Row>
				<Row x={14} y={77} w={222}>98 ≤ voltage ≤ 102 mV</Row>
				<Pin x={125} y={113} />
			</Panel>
			<Panel x={328} y={24} w={250} h={113}>
				<Label x={14} y={19}>02 / SEALED EVIDENCE</Label>
				<Heading x={14} y={39}>Captured observations</Heading>
				<Row x={14} y={49} w={222}>text: ok</Row>
				<Row x={14} y={77} w={222}>voltage: 101 mV</Row>
				<Pin x={125} y={113} />
			</Panel>
			<Trace d="M147 141 V157 H246 V182" step={0} marker={marker} />
			<Trace d="M453 141 V157 H354 V182" step={0} marker={marker} />
			<Panel x={66} y={184} w={468} h={254} engine>
				<Label x={16} y={20}>03 / ASSAY</Label>
				<Heading x={16} y={40}>Evaluation</Heading>
				<rect x="144" y="12" width="308" height="32" className="docs-art-row" />
				<Value x={158} y={32}>Verify structure + lineage + digests</Value>
				<Pin x={180} y={0} />
				<Pin x={288} y={0} />
				<path d="M180 3 V12 M288 3 V12" className="docs-art-rail" />
				<Trace d="M234 44 V60 H114 V73" step={1} marker={marker} />
				<Trace d="M234 44 V60 H354 V73" step={1} marker={marker} />
				<Panel x={16} y={74} w={208} h={100}>
					<Label x={12} y={19}>CHECK / 01</Label>
					<Heading x={12} y={39}>Exact text</Heading>
					<Value x={12} y={60}>ok = ok</Value>
					<rect x="12" y="71" width="184" height="18" className="docs-art-meter" />
					<Value x={20} y={84} accent>✓ pass</Value>
				</Panel>
				<Panel x={244} y={74} w={208} h={100}>
					<Label x={12} y={19}>CHECK / 02</Label>
					<Heading x={12} y={39}>Numeric range</Heading>
					<path d="M18 62 H190" className="docs-art-bus" />
					<path d="M45 62 H163" className="docs-art-range" />
					<path d="M45 55 V69 M163 55 V69" className="docs-art-rail" />
					<circle cx="133.5" cy="62" r="4" className="docs-art-pin" />
					<Value x={31} y={52}>98</Value>
					<Value x={121} y={52} accent>101</Value>
					<Value x={158} y={52}>102</Value>
					<rect x="12" y="71" width="184" height="18" className="docs-art-meter" />
					<Value x={20} y={84} accent>✓ pass</Value>
				</Panel>
				<Trace d="M120 178 V190 H234 V201" step={2} marker={marker} />
				<Trace d="M348 178 V190 H234 V201" step={2} marker={marker} />
				<rect x="136" y="202" width="196" height="36" className="docs-art-composition" />
				<Value x={151} y={224}>ALL: pass ∧ pass</Value>
				<Trace d="M234 238 V250" step={3} marker={marker} />
				<Pin x={234} y={254} />
			</Panel>
			<Trace d="M300 442 V467" step={3} marker={marker} />
			<Panel x={162} y={469} w={276} h={76}>
				<Label x={14} y={19}>04 / PRIVATE TECHNICAL RESULT</Label>
				<Heading x={14} y={43}>Outcome: pass</Heading>
				<Value x={14} y={61}>2 required findings · 2 pass</Value>
			</Panel>
		</>
	);
}

function PreceptorArt({ marker }: { marker: string }) {
	return (
		<>
			<Panel x={22} y={24} w={250} h={116}>
				<Label x={14} y={19}>01 / TRUSTED HOST POLICY</Label>
				<Heading x={14} y={39}>Guided learning</Heading>
				<Row x={14} y={49} w={222}>lesson.read permitted</Row>
				<Row x={14} y={77} w={222}>lesson: loops / r1</Row>
				<Pin x={125} y={116} />
			</Panel>
			<Panel x={328} y={24} w={250} h={116}>
				<Label x={14} y={19}>02 / LEARNER REQUEST</Label>
				<Heading x={14} y={39}>Request a hint</Heading>
				<Row x={14} y={49} w={222}>intent: hint</Row>
				<Row x={14} y={77} w={222}>Why does my loop stop?</Row>
				<Pin x={125} y={116} />
			</Panel>
			<Trace d="M147 144 V158 H253 V179" step={0} marker={marker} />
			<Trace d="M453 144 V158 H347 V179" step={0} marker={marker} />
			<Panel x={184} y={181} w={232} h={253} engine>
				<Label x={14} y={19}>03 / PRECEPTOR</Label>
				<Heading x={14} y={39}>Session engine</Heading>
				<rect x="14" y="50" width="204" height="48" className="docs-art-row" />
				<Label x={24} y={66}>POLICY + STRATEGY</Label>
				<Value x={24} y={84} accent>validate → hint</Value>
				<Trace d="M116 98 V116" step={1} marker={marker} />
				<rect x="14" y="117" width="204" height="48" className="docs-art-row" />
				<Label x={24} y={133}>SESSION CONTEXT</Label>
				<Value x={24} y={151}>request / lesson excerpt</Value>
				<Trace d="M104 165 V183" step={2} marker={marker} />
				<Trace d="M128 183 V165" step={4} marker={marker} />
				<rect x="14" y="184" width="204" height="51" className="docs-art-composition" />
				<Label x={24} y={201}>CLOSED DISPATCHER</Label>
				<Value x={24} y={219}>authorize lesson.read</Value>
				<Pin x={232} y={127} />
				<Pin x={232} y={149} />
				<Pin x={0} y={200} />
				<Pin x={0} y={221} />
				<Pin x={232} y={158} />
			</Panel>
			<Panel x={456} y={195} w={122} h={150}>
				<Label x={10} y={19}>OPTIONAL PORT</Label>
				<Heading x={10} y={39}>Model</Heading>
				<path d="M12 51 H110" className="docs-art-bus" />
				<Value x={10} y={70}>request</Value>
				<Value x={10} y={85}>lesson.read</Value>
				<path d="M12 96 H110" className="docs-art-bus" />
				<Value x={10} y={116}>then return</Value>
				<Value x={10} y={131} accent>advisory</Value>
			</Panel>
			<Trace d="M420 308 H451" step={1} marker={marker} />
			<Trace d="M452 330 H420" step={2} marker={marker} />
			<Trace d="M420 308 H451" step={5} marker={marker} />
			<Trace d="M452 330 H420" step={6} marker={marker} />
			<Panel x={22} y={334} w={122} h={98}>
				<Label x={10} y={19}>HOST ADAPTER</Label>
				<Heading x={10} y={39}>Lesson</Heading>
				<Value x={10} y={58}>loops / r1</Value>
				<Value x={10} y={76}>exit condition</Value>
			</Panel>
			<Trace d="M180 381 H149" step={3} marker={marker} />
			<Trace d="M148 402 H180" step={4} marker={marker} />
			<Trace d="M420 339 H436 V453 H382 V467" step={7} marker={marker} />
			<Panel x={110} y={469} w={380} h={76}>
				<Label x={14} y={19}>04 / ADVISORY GUIDANCE</Label>
				<Heading x={14} y={42}>Check when the exit condition is true.</Heading>
				<Value x={14} y={61}>strategy: hint · no academic decision</Value>
			</Panel>
		</>
	);
}

function RetentionArt({ marker }: { marker: string }) {
	return (
		<>
			<Panel x={22} y={24} w={250} h={162}>
				<Label x={14} y={19}>01 / HOST POLICY + CLOCK</Label>
				<Heading x={14} y={39}>Binary search review</Heading>
				<Row x={14} y={49} w={222}>intervals: 1 / 3 / 7 days</Row>
				<Row x={14} y={77} w={222}>clock: day 11</Row>
				<Row x={14} y={105} w={222}>eligible: 2 passes / 2 sessions</Row>
				<Row x={14} y={133} w={222}>min. span: 1 day</Row>
				<Pin x={125} y={162} />
			</Panel>
			<Panel x={328} y={24} w={250} h={162}>
				<Label x={14} y={19}>02 / HOST HISTORY</Label>
				<Heading x={14} y={39}>Four successful recalls</Heading>
				<Row x={14} y={49} w={222}>day 0   · practice pass</Row>
				<Row x={14} y={77} w={222}>day 0.5 · early practice</Row>
				<Row x={14} y={105} w={222}>day 1   · credited pass A</Row>
				<Row x={14} y={133} w={222}>day 4   · credited pass B</Row>
				<Pin x={125} y={162} />
			</Panel>
			<Trace d="M147 190 V203 H230 V218" step={0} marker={marker} />
			<Trace d="M453 190 V203 H370 V218" step={0} marker={marker} />
			<Panel x={22} y={220} w={556} h={276} engine>
				<Label x={14} y={19}>03 / RETENTION</Label>
				<Heading x={14} y={39}>Replay the review history</Heading>
				<Pin x={208} y={0} />
				<Pin x={348} y={0} />
				<path d="M208 3 V8 H540 V47 M348 3 V8" className="docs-art-rail" />
				<rect x="14" y="47" width="528" height="32" className="docs-art-row" />
				<Value x={26} y={67}>Validate + reconcile controls + order observations</Value>
				<Trace d="M278 79 V89 H165 V98" step={1} marker={marker} />
				<Trace d="M278 79 V89 H439 V98" step={1} marker={marker} />
				<Panel x={14} y={100} w={302} h={156}>
					<Label x={12} y={19}>PRACTICE / ALL 4 PASSES</Label>
					<Heading x={12} y={39}>Next due date</Heading>
					<Label x={35} y={54}>OBSERVED</Label>
					<Label x={130} y={54}>STAGE</Label>
					<Label x={216} y={54}>DUE</Label>
					<path d="M19 68 V139" className="docs-art-bus" />
					<Trace d="M19 68 V89" step={2} marker={marker} />
					<Trace d="M19 91 V112" step={3} marker={marker} />
					<Trace d="M19 114 V135" step={4} marker={marker} />
					<circle cx="19" cy="68" r="3" className="docs-art-pin" />
					<circle cx="19" cy="91" r="3" className="docs-art-pin" />
					<circle cx="19" cy="114" r="3" className="docs-art-pin" />
					<circle cx="19" cy="137" r="3" className="docs-art-pin" />
					<Value x={35} y={72}>day 0</Value><Value x={130} y={72}>0</Value><Value x={216} y={72}>day 1</Value>
					<Value x={35} y={95}>day 0.5</Value><Value x={130} y={95}>0 (early)</Value><Value x={216} y={95}>day 1</Value>
					<Value x={35} y={118}>day 1</Value><Value x={130} y={118}>1</Value><Value x={216} y={118}>day 4</Value>
					<rect x="29" y="125" width="260" height="23" className="docs-art-composition" />
					<Value x={35} y={141}>day 4</Value><Value x={130} y={141}>2</Value><Value x={216} y={141} accent>day 11</Value>
				</Panel>
				<Panel x={336} y={100} w={206} h={156}>
					<Label x={12} y={19}>ELIGIBILITY / CREDITED ONLY</Label>
					<Heading x={12} y={39}>Qualifying streak</Heading>
					<Row x={12} y={49} w={182}>day 1 · session A</Row>
					<Trace d="M103 71 V80" step={3} marker={marker} />
					<Row x={12} y={81} w={182}>day 4 · session B</Row>
					<Value x={12} y={119}>2 passes / 2 sessions</Value>
					<Value x={12} y={138} accent>span: 3 days</Value>
				</Panel>
				<Trace d="M165 260 V272" step={5} marker={marker} />
				<Trace d="M439 260 V272" step={5} marker={marker} />
				<Pin x={165} y={276} />
				<Pin x={439} y={276} />
			</Panel>
			<Trace d="M187 500 V516 H173 V532" step={6} marker={marker} />
			<Trace d="M461 500 V516 H462 V532" step={6} marker={marker} />
			<Panel x={22} y={534} w={302} h={78}>
				<Label x={14} y={19}>04 / DUE QUEUE AT DAY 11</Label>
				<Heading x={14} y={41}>Review binary search</Heading>
				<Value x={14} y={61} accent>delayed_retrieval · due now</Value>
			</Panel>
			<Panel x={346} y={534} w={232} h={78}>
				<Label x={14} y={19}>05 / ADVISORY READINESS</Label>
				<Heading x={14} y={41}>candidate_ready</Heading>
				<Value x={14} y={61}>No credit or mastery award</Value>
			</Panel>
		</>
	);
}

export function IntroductionArt({ url }: { url: string }) {
	const product = url.replace(/\/$/, "") as Product;
	const workflow = workflows[product];
	const [paused, setPaused] = useState(false);
	const titleId = useId();
	const descriptionId = useId();
	const marker = useId();
	if (!workflow) return null;

	return (
		<figure className="not-prose docs-intro-art" data-paused={paused} data-product={product} aria-labelledby={titleId} aria-describedby={descriptionId}>
			<div className="docs-art-header">
				<span id={titleId}>{workflow.title}</span>
				<button type="button" className="docs-art-motion" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
					{paused ? "Resume motion" : "Pause motion"}
				</button>
			</div>
			<div className="docs-art-viewport" tabIndex={0} role="region" aria-label="Workflow illustration, scroll horizontally if needed">
				<svg viewBox={product === "/docs/retention" ? "0 0 600 628" : "0 0 600 562"} aria-hidden="true" focusable="false">
					<defs>
						<marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
							<path d="M0 0 L8 4 L0 8 Z" className="docs-art-arrow" />
						</marker>
					</defs>
					{product === "/docs/assay" && <AssayArt marker={marker} />}
					{product === "/docs/preceptor" && <PreceptorArt marker={marker} />}
					{product === "/docs/retention" && <RetentionArt marker={marker} />}
				</svg>
			</div>
			<p className="sr-only" id={descriptionId}>{workflow.description}</p>
			<figcaption>{workflow.caption}</figcaption>
		</figure>
	);
}
