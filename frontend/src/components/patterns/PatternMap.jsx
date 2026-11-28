import { useState } from "react";
import { Panel } from "../labs/LabShell";
import Diagram from "./Diagram";
import { ARCH, BLOCKS, EXAMPLES, HEADLINE, INTERVIEW_FLOW, PATTERNS, PATTERN_LINKS, patternById } from "./sheetData";

// Which architecture-diagram nodes light up for each building block.
const BLOCK_NODES = {
  gateway: ["client", "gateway"],
  services: ["services"],
  queue: ["queue", "workers"],
  cache: ["cache"],
  database: ["database"],
  storage: ["storage"],
};
const NODE_BLOCK = Object.fromEntries(
  Object.entries(BLOCK_NODES).flatMap(([block, nodes]) => nodes.map((n) => [n, block])),
);

const blockName = (id) => BLOCKS.find((b) => b.id === id)?.name ?? id;

export default function PatternMap({ goTo, params }) {
  const [selected, setSelected] = useState(params?.pattern ?? "reads");
  const [hoverBlock, setHoverBlock] = useState(null);
  const [pinnedBlock, setPinnedBlock] = useState(null);
  const activeBlock = hoverBlock ?? pinnedBlock;

  const pattern = patternById[selected];
  const leadsTo = PATTERN_LINKS.filter((l) => l.from === selected);
  const pulledFrom = PATTERN_LINKS.filter((l) => l.to === selected);
  const usedIn = EXAMPLES.map((ex) => ({
    ex,
    steps: ex.steps.map((s, i) => ({ ...s, i })).filter((s) => s.p === selected),
  })).filter((u) => u.steps.length);

  const litBlocks = new Set(activeBlock ? [activeBlock] : pattern.blocks);
  const litNodes = new Set([...litBlocks].flatMap((b) => BLOCK_NODES[b]));

  const patternLit = (p) => (activeBlock ? p.blocks.includes(activeBlock) : p.id === selected);

  return (
    <div className="lab">
      <div className="pt-hero">
        <h2 className="pt-hero-title">System Design Patterns</h2>
        <p className="pt-hero-line">{HEADLINE}</p>
        <p className="pt-flow">
          {INTERVIEW_FLOW.split(" → ").map((step, i, all) => (
            <span key={step}>
              <button className="pt-flow-step" onClick={() => goTo("flow")}>
                {step}
              </button>
              {i < all.length - 1 && <span className="pt-flow-arrow">→</span>}
            </span>
          ))}
        </p>
      </div>

      <Panel
        title="Building blocks → patterns"
        hint="Hover a building block to see which patterns lean on it; click it to pin. Click a pattern for its approaches, what it pulls in next, and where the worked examples use it."
      >
        <div className="pt-map">
          <div className="pt-blocks">
            {BLOCKS.map((b) => (
              <button
                key={b.id}
                className={`pt-block ${litBlocks.has(b.id) ? "lit" : ""} ${pinnedBlock === b.id ? "pinned" : ""}`}
                onMouseEnter={() => setHoverBlock(b.id)}
                onMouseLeave={() => setHoverBlock(null)}
                onFocus={() => setHoverBlock(b.id)}
                onBlur={() => setHoverBlock(null)}
                onClick={() => setPinnedBlock((cur) => (cur === b.id ? null : b.id))}
              >
                <strong>{b.name}</strong>
                <span>{b.short}</span>
              </button>
            ))}
          </div>

          <div className="pt-patterns">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                className={`pt-pattern ${patternLit(p) ? "lit" : ""} ${p.id === selected ? "selected" : ""}`}
                onClick={() => {
                  setSelected(p.id);
                  setPinnedBlock(null);
                }}
              >
                <strong>{p.name}</strong>
                <span className="pt-pattern-blocks">{p.blocks.map(blockName).join(" · ")}</span>
              </button>
            ))}
          </div>

          <div className="pt-detail">
            <div className="mini-head">Pattern</div>
            <h3 className="pt-detail-title">{pattern.name}</h3>
            <p className="pt-trigger">
              <span className="muted small">Reach for it when: </span>
              {pattern.trigger}
            </p>
            <div className="mini-head">Approaches</div>
            <ul className="pt-approaches">
              {pattern.approaches.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>

            {(leadsTo.length > 0 || pulledFrom.length > 0) && (
              <>
                <div className="mini-head">How it connects</div>
                <ul className="pt-links">
                  {leadsTo.map((l) => (
                    <li key={l.to}>
                      <span className="muted">leads to</span>{" "}
                      <button className="chip as-button info" onClick={() => setSelected(l.to)}>
                        {patternById[l.to].name}
                      </button>{" "}
                      <span className="muted small">({l.why})</span>
                    </li>
                  ))}
                  {pulledFrom.map((l) => (
                    <li key={l.from}>
                      <span className="muted">pulled in by</span>{" "}
                      <button className="chip as-button info" onClick={() => setSelected(l.from)}>
                        {patternById[l.from].name}
                      </button>{" "}
                      <span className="muted small">({l.why})</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {usedIn.length > 0 && (
              <>
                <div className="mini-head">In the worked examples</div>
                <ul className="pt-links">
                  {usedIn.map(({ ex, steps }) =>
                    steps.map((s) => (
                      <li key={`${ex.id}-${s.i}`}>
                        <button
                          className="pt-textlink"
                          onClick={() => goTo("examples", { example: ex.id, step: s.i })}
                        >
                          {ex.name}: {s.t.replace(/^\d\. /, "")}
                        </button>
                      </li>
                    )),
                  )}
                </ul>
              </>
            )}

            {pattern.labs.length > 0 && (
              <div className="pt-lab-links">
                {pattern.labs.map((l) => (
                  <button key={l.tab} className="btn" onClick={() => goTo(l.tab)}>
                    Try it: {l.label} →
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </Panel>

      <Panel
        title="How the blocks connect"
        hint="The reference architecture. Lit boxes are the blocks behind the pattern or block you picked above; click a box to pin it."
      >
        <Diagram
          nodes={ARCH.nodes}
          edges={ARCH.edges}
          viewBox="0 0 960 310"
          highlight={litNodes}
          goalId={null}
          onNodeClick={(id) => {
            const block = NODE_BLOCK[id];
            if (block) setPinnedBlock((cur) => (cur === block ? null : block));
          }}
        />
        <p className="pt-caption">{ARCH.caption}</p>
      </Panel>
    </div>
  );
}
