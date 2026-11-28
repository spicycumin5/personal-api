import { useEffect, useState } from "react";
import { Panel } from "../labs/LabShell";
import Diagram from "./Diagram";
import { EXAMPLES, patternById } from "./sheetData";

const PLAY_MS = 3200;

export default function WorkedExamples({ goTo, params }) {
  const [exId, setExId] = useState(params?.example ?? EXAMPLES[0].id);
  const [step, setStep] = useState(params?.step ?? 0);
  const [playing, setPlaying] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [shownRows, setShownRows] = useState({});

  const ex = EXAMPLES.find((e) => e.id === exId);
  const last = ex.steps.length - 1;
  const cur = ex.steps[step];

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      setStep((s) => {
        if (s >= last) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, PLAY_MS);
    return () => clearInterval(id);
  }, [playing, last]);

  function choose(id) {
    setExId(id);
    setStep(0);
    setPlaying(false);
    setShownRows({});
  }

  function go(k) {
    setPlaying(false);
    setStep(Math.max(0, Math.min(last, k)));
  }

  function togglePlay() {
    if (playing) return setPlaying(false);
    if (step >= last) setStep(0);
    setPlaying(true);
  }

  // Everything revealed up to and including the current step.
  const visibleNodes = new Set();
  const visibleEdges = new Set();
  ex.steps.slice(0, step + 1).forEach((s) => {
    (s.n ?? []).forEach((n) => visibleNodes.add(n));
    (s.e ?? []).forEach((e) => visibleEdges.add(e));
  });
  const highlight = new Set([...(cur.n ?? []), ...(cur.h ?? [])]);

  return (
    <div className="lab">
      <div className="lab-head">
        <h2 className="section-title">Worked examples: the questions and the decisions</h2>
      </div>

      <div className="segmented">
        {EXAMPLES.map((e) => (
          <button key={e.id} className={e.id === exId ? "active" : ""} onClick={() => choose(e.id)}>
            {e.name} <span className="muted small">({e.focus})</span>
          </button>
        ))}
      </div>

      <Panel
        title={`Play it step by step: ${ex.name}`}
        hint="Each step adds the pieces that decision introduces; orange outlines are what the current step is about."
        actions={
          <>
            <button className="btn" onClick={() => go(step - 1)} disabled={step === 0}>
              Prev
            </button>
            <button className="btn btn-primary" onClick={togglePlay}>
              {playing ? "Pause" : "Play"}
            </button>
            <button className="btn" onClick={() => go(step + 1)} disabled={step === last}>
              Next
            </button>
          </>
        }
      >
        <div className="pt-timeline">
          {ex.steps.map((s, i) => (
            <button
              key={i}
              className={`pt-tick ${i === step ? "active" : ""} ${i < step ? "past" : ""}`}
              onClick={() => go(i)}
              title={s.t}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <Diagram
          nodes={ex.nodes}
          edges={ex.edges}
          visibleNodes={visibleNodes}
          visibleEdges={visibleEdges}
          highlight={highlight}
        />

        <div className="pt-step-text">
          <div className="pt-step-head">
            <strong>{cur.t}</strong>
            {cur.p && (
              <button className="chip as-button good" onClick={() => goTo("map", { pattern: cur.p })}>
                {patternById[cur.p].name}
              </button>
            )}
            <span className="muted small pt-step-count">
              {step + 1} / {ex.steps.length}
            </span>
          </div>
          <p>{cur.d}</p>
        </div>
      </Panel>

      <Panel
        title="Every question, every decision"
        hint={quiz ? "Quiz mode: decide yourself, then click a row to see what the sheet chose." : "The full walkthrough for this example."}
        actions={
          <button
            className="btn"
            onClick={() => {
              setQuiz((q) => !q);
              setShownRows({});
            }}
          >
            {quiz ? "Show all answers" : "Quiz me"}
          </button>
        }
      >
        <table className="pt-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>Question asked</th>
              <th>Decision and why</th>
            </tr>
          </thead>
          <tbody>
            {ex.table.map(([stage, q, decision, pat], i) => {
              const hidden = quiz && !shownRows[i];
              return (
                <tr
                  key={q}
                  className={quiz ? "clickable" : ""}
                  onClick={quiz ? () => setShownRows((r) => ({ ...r, [i]: !r[i] })) : undefined}
                >
                  <td className="pt-stage-cell">{stage}</td>
                  <td>{q}</td>
                  <td>
                    {hidden ? (
                      <span className="muted">click to reveal</span>
                    ) : (
                      <>
                        {decision}{" "}
                        {pat && <span className="chip good pt-inline-chip">{patternById[pat].name}</span>}
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
