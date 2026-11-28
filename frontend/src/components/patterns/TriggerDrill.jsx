import { useState } from "react";
import { Callout, Panel, Stat } from "../labs/LabShell";
import { EXAMPLES, PATTERNS, patternById } from "./sheetData";

// Question pool: the seven "ask yourself" triggers, plus every worked-example
// question the sheet tags with a pattern.
const POOL = [
  ...PATTERNS.map((p) => ({ q: p.trigger, answer: p.id, source: "Deep-dive trigger", why: p.approaches[0] })),
  ...EXAMPLES.flatMap((ex) =>
    ex.table
      .filter((row) => row[3])
      .map(([, q, decision, answer]) => ({ q, answer, source: ex.name, why: decision })),
  ),
];

function shuffled(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function TriggerDrill({ goTo }) {
  const [deck, setDeck] = useState(() => shuffled(POOL));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ right: 0, wrong: 0, streak: 0, best: 0 });
  const [missed, setMissed] = useState([]);
  const [showTable, setShowTable] = useState(false);

  const done = idx >= deck.length;
  const card = deck[idx];

  function pick(id) {
    if (picked) return;
    setPicked(id);
    const ok = id === card.answer;
    setScore((s) => {
      const streak = ok ? s.streak + 1 : 0;
      return { right: s.right + ok, wrong: s.wrong + !ok, streak, best: Math.max(s.best, streak) };
    });
    if (!ok) setMissed((m) => [...m, card]);
  }

  function next() {
    setPicked(null);
    setIdx(idx + 1);
  }

  function restart(cards) {
    setDeck(shuffled(cards));
    setIdx(0);
    setPicked(null);
    setMissed([]);
    setScore({ right: 0, wrong: 0, streak: 0, best: 0 });
  }

  return (
    <div className="lab">
      <div className="lab-head">
        <h2 className="section-title">Deep-dive trigger drill</h2>
        <div className="lab-head-actions">
          <button className="btn" onClick={() => setShowTable((v) => !v)}>
            {showTable ? "Hide" : "Show"} trigger table
          </button>
          <button className="btn" onClick={() => restart(POOL)}>
            Restart
          </button>
        </div>
      </div>

      <div className="stat-row">
        <Stat label="correct" value={score.right} tone="good" />
        <Stat label="missed" value={score.wrong} tone={score.wrong ? "bad" : ""} />
        <Stat label="streak" value={score.streak} />
        <Stat label="best streak" value={score.best} />
        <Stat label="card" value={`${Math.min(idx + 1, deck.length)} / ${deck.length}`} />
      </div>

      {showTable && (
        <Panel title="Deep-dive triggers" hint="Ask yourself the question; if the answer is yes, apply the pattern.">
          <table className="pt-table">
            <thead>
              <tr>
                <th>Ask yourself</th>
                <th>Apply</th>
              </tr>
            </thead>
            <tbody>
              {PATTERNS.map((p) => (
                <tr key={p.id}>
                  <td>{p.trigger}</td>
                  <td>
                    <button className="chip as-button good" onClick={() => goTo("map", { pattern: p.id })}>
                      {p.name}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      {!done ? (
        <Panel title="Which pattern does this call for?" hint={`From: ${card.source}`}>
          <p className="pt-drill-q">{card.q}</p>
          <div className="pt-drill-options">
            {PATTERNS.map((p) => {
              let cls = "";
              if (picked) {
                if (p.id === card.answer) cls = "right";
                else if (p.id === picked) cls = "wrong";
                else cls = "faded";
              }
              return (
                <button key={p.id} className={`pt-option ${cls}`} onClick={() => pick(p.id)} disabled={!!picked}>
                  {p.name}
                </button>
              );
            })}
          </div>

          {picked && (
            <>
              <Callout tone={picked === card.answer ? "good" : "bad"}>
                <strong>{picked === card.answer ? "Right: " : `It's ${patternById[card.answer].name}. `}</strong>
                {card.why}
              </Callout>
              <div className="pt-stage-nav">
                <button className="pt-textlink" onClick={() => goTo("map", { pattern: card.answer })}>
                  read the {patternById[card.answer].name} card →
                </button>
                <button className="btn btn-primary" onClick={next}>
                  Next card →
                </button>
              </div>
            </>
          )}
        </Panel>
      ) : (
        <Panel title="Deck finished">
          <p>
            {score.right} of {deck.length} right, best streak {score.best}.
          </p>
          <div className="pt-stage-nav">
            {missed.length > 0 && (
              <button className="btn btn-primary" onClick={() => restart(missed)}>
                Retry the {missed.length} I missed
              </button>
            )}
            <button className="btn" onClick={() => restart(POOL)}>
              Shuffle the full deck
            </button>
          </div>
        </Panel>
      )}
    </div>
  );
}
