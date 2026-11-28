import { useState } from "react";
import { Callout, Panel } from "../labs/LabShell";
import { STAGES, STAGE_NOTE } from "./sheetData";

// Flashcards for "What to ask at each stage": answer it in your head, reveal the rule of thumb, mark it.
export default function InterviewFlow({ goTo }) {
  const [stageIdx, setStageIdx] = useState(0);
  const [revealed, setRevealed] = useState({}); // "stage:q" → true
  const [marks, setMarks] = useState({}); // "stage:q" → "got" | "review"

  const stage = STAGES[stageIdx];
  const key = (i) => `${stage.id}:${i}`;
  const allShown = stage.qa.every((_, i) => revealed[key(i)]);

  function toggleAll() {
    setRevealed((prev) => {
      const next = { ...prev };
      stage.qa.forEach((_, i) => (next[key(i)] = !allShown));
      return next;
    });
  }

  function mark(i, value) {
    setMarks((prev) => ({ ...prev, [key(i)]: prev[key(i)] === value ? undefined : value }));
  }

  const tally = (s) => {
    const ms = s.qa.map((_, i) => marks[`${s.id}:${i}`]);
    return { got: ms.filter((m) => m === "got").length, review: ms.filter((m) => m === "review").length };
  };

  return (
    <div className="lab">
      <div className="lab-head">
        <h2 className="section-title">What to ask at each stage</h2>
        <div className="lab-head-actions">
          <button className="pt-textlink" onClick={() => goTo("delivery")}>
            practise the timing in the Delivery lab →
          </button>
        </div>
      </div>

      <div className="pt-stages">
        {STAGES.map((s, i) => {
          const t = tally(s);
          return (
            <button
              key={s.id}
              className={`pt-stage ${i === stageIdx ? "active" : ""}`}
              onClick={() => setStageIdx(i)}
            >
              <span className="pt-stage-name">{s.name}</span>
              <span className="pt-stage-tally">
                {t.got}/{s.qa.length} known{t.review ? ` · ${t.review} to review` : ""}
              </span>
            </button>
          );
        })}
      </div>

      <Panel
        title={stage.name}
        hint="Answer each question out loud first, then reveal the rule of thumb and mark whether you had it."
        actions={
          <button className="btn" onClick={toggleAll}>
            {allShown ? "Hide all" : "Reveal all"}
          </button>
        }
      >
        <div className="pt-cards">
          {stage.qa.map(([q, a], i) => {
            const shown = revealed[key(i)];
            const m = marks[key(i)];
            return (
              <div key={q} className={`pt-card ${shown ? "shown" : ""} ${m ?? ""}`}>
                <button
                  className="pt-card-q"
                  onClick={() => setRevealed((prev) => ({ ...prev, [key(i)]: !prev[key(i)] }))}
                >
                  <span>{q}</span>
                  <span className="muted small">{shown ? "hide" : "reveal"}</span>
                </button>
                {shown && (
                  <>
                    <p className="pt-card-a">{a}</p>
                    <div className="pt-card-marks">
                      <button className={`chip as-button good ${m === "got" ? "on" : ""}`} onClick={() => mark(i, "got")}>
                        ✓ had it
                      </button>
                      <button
                        className={`chip as-button warn ${m === "review" ? "on" : ""}`}
                        onClick={() => mark(i, "review")}
                      >
                        ↺ review
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-stage-nav">
          <button className="btn" disabled={stageIdx === 0} onClick={() => setStageIdx(stageIdx - 1)}>
            ← Previous stage
          </button>
          {stageIdx < STAGES.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setStageIdx(stageIdx + 1)}>
              Next stage →
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => goTo("drill")}>
              Drill the deep-dive triggers →
            </button>
          )}
        </div>
      </Panel>

      <Callout tone="info">{STAGE_NOTE}</Callout>
    </div>
  );
}
