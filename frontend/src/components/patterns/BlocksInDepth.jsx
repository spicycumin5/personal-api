import { useState } from "react";
import { Panel } from "../labs/LabShell";
import { BLOCK_DEPTH, PATTERNS } from "./sheetData";

// Labs that exercise each building block.
const BLOCK_LABS = {
  gateway: [{ tab: "networking", label: "Networking lab" }],
  services: [{ tab: "api", label: "API Design lab" }],
  cache: [{ tab: "caching", label: "Caching lab" }],
  database: [
    { tab: "data", label: "Data Modeling lab" },
    { tab: "sharding", label: "Sharding lab" },
  ],
};

export default function BlocksInDepth({ goTo }) {
  const [blockId, setBlockId] = useState(BLOCK_DEPTH[0].id);
  const [filter, setFilter] = useState("");

  const block = BLOCK_DEPTH.find((b) => b.id === blockId);
  const patterns = PATTERNS.filter((p) => p.blocks.includes(blockId) || (blockId === "workers" && p.blocks.includes("queue")));
  const needle = filter.trim().toLowerCase();
  const rows = needle ? block.rows.filter((r) => r.join(" ").toLowerCase().includes(needle)) : block.rows;

  // Search across every block so a filter can point you elsewhere.
  const elsewhere = needle
    ? BLOCK_DEPTH.filter((b) => b.id !== blockId && b.rows.some((r) => r.join(" ").toLowerCase().includes(needle)))
    : [];

  return (
    <div className="lab">
      <div className="lab-head">
        <h2 className="section-title">Building blocks in depth</h2>
        <div className="field">
          <input
            type="search"
            placeholder="search, e.g. Kafka, CDN, idempotent"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="pt-depth">
        <nav className="pt-depth-nav">
          {BLOCK_DEPTH.map((b, i) => (
            <button key={b.id} className={b.id === blockId ? "active" : ""} onClick={() => setBlockId(b.id)}>
              <span className="muted">{i + 1}.</span> {b.name}
            </button>
          ))}
        </nav>

        <div>
          <Panel title={block.name}>
            <p className="pt-blurb">{block.blurb}</p>
            <table className="pt-table">
              <thead>
                <tr>
                  <th>Common choice</th>
                  <th>Specific use case</th>
                  <th>Watch out for</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([choice, use, watch]) => (
                  <tr key={choice}>
                    <td className="pt-choice">{choice}</td>
                    <td>{use}</td>
                    <td className="pt-watch">{watch}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={3} className="muted">
                      Nothing in {block.name} matches "{filter}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {elsewhere.length > 0 && (
              <p className="small muted">
                Also matches in:{" "}
                {elsewhere.map((b) => (
                  <button key={b.id} className="chip as-button info" onClick={() => setBlockId(b.id)}>
                    {b.name}
                  </button>
                ))}
              </p>
            )}

            {(patterns.length > 0 || BLOCK_LABS[blockId]) && (
              <div className="pt-lab-links">
                {patterns.map((p) => (
                  <button key={p.id} className="chip as-button good" onClick={() => goTo("map", { pattern: p.id })}>
                    {p.name}
                  </button>
                ))}
                {(BLOCK_LABS[blockId] ?? []).map((l) => (
                  <button key={l.tab} className="btn" onClick={() => goTo(l.tab)}>
                    Try it: {l.label} →
                  </button>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
