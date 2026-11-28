const DEFAULT_W = 150;
const DEFAULT_H = 54;

const sign = (v) => (v < 0 ? -1 : 1);

// Straight arrow from the side of `a` facing `b` to the side of `b` facing `a`.
function edgePoints(a, b) {
  const [aw, ah] = [a.w, a.h];
  const [bw, bh] = [b.w, b.h];
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  if (Math.abs(dx) * DEFAULT_H > Math.abs(dy) * DEFAULT_W) {
    return [a.cx + (sign(dx) * aw) / 2, a.cy, b.cx - (sign(dx) * bw) / 2, b.cy];
  }
  return [a.cx, a.cy + (sign(dy) * ah) / 2, b.cx, b.cy - (sign(dy) * bh) / 2];
}

// nodes: id → [title, subtitle, cx, cy, w?, h?]; edges: [from, to, label?]
// visibleNodes / visibleEdges: Sets (omit to show everything); highlight: Set of node ids.
export default function Diagram({
  nodes,
  edges,
  viewBox = "0 0 1352 360",
  visibleNodes,
  visibleEdges,
  highlight = new Set(),
  dimmed = new Set(),
  goalId = "r",
  onNodeClick,
  nodeW = DEFAULT_W,
  nodeH = DEFAULT_H,
}) {
  const geo = Object.fromEntries(
    Object.entries(nodes).map(([id, [title, sub, cx, cy, w, h]]) => [
      id,
      { id, title, sub, cx, cy, w: w ?? nodeW, h: h ?? nodeH },
    ]),
  );
  const showNode = (id) => !visibleNodes || visibleNodes.has(id);

  return (
    <svg className="pt-diagram" viewBox={viewBox} role="img">
      <defs>
        <marker id="pt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0L10 5L0 10z" className="pt-arrowhead" />
        </marker>
      </defs>

      {edges.map(([from, to, label], i) => {
        if (visibleEdges ? !visibleEdges.has(i) : !(showNode(from) && showNode(to))) return null;
        const [x1, y1, x2, y2] = edgePoints(geo[from], geo[to]);
        const hot = highlight.has(from) && highlight.has(to);
        return (
          <g key={i} className={`pt-edge ${hot ? "hot" : ""}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} markerEnd="url(#pt-arrow)" />
            {label && (
              <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 7} textAnchor="middle">
                {label}
              </text>
            )}
          </g>
        );
      })}

      {Object.values(geo).map((n) => {
        if (!showNode(n.id)) return null;
        const cls = [
          "pt-node",
          n.id === goalId ? "goal" : "",
          highlight.has(n.id) ? "hot" : "",
          dimmed.has(n.id) ? "dim" : "",
          onNodeClick ? "clickable" : "",
        ].join(" ");
        const lines = n.sub ? [n.title, n.sub] : [n.title];
        return (
          <g key={n.id} className={cls} onClick={onNodeClick ? () => onNodeClick(n.id) : undefined}>
            <rect x={n.cx - n.w / 2} y={n.cy - n.h / 2} width={n.w} height={n.h} rx="8" />
            {lines.map((t, k) => (
              <text
                key={k}
                x={n.cx}
                y={n.cy + (k - (lines.length - 1) / 2) * 16 + 5}
                textAnchor="middle"
                className={k ? "sub" : "title"}
              >
                {t}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
