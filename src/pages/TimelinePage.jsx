import { STATUS } from "../constants";
import { td, pct } from "../utils";
import { Card, SBadge } from "../components/ui";

const TimelinePage = ({ projects }) => {
  const sorted = [...projects]
    .filter(p => p.startDate && p.endDate)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  if (sorted.length === 0) {
    return (
      <Card>
        <p style={{ color: "#334155", textAlign: "center", padding: 55, fontFamily: "'JetBrains Mono',monospace", fontSize: 11 }}>
          No projects with date ranges.
        </p>
      </Card>
    );
  }

  const minD  = new Date(sorted[0].startDate);
  const maxD  = sorted.reduce((mx, p) => new Date(p.endDate) > mx ? new Date(p.endDate) : mx, new Date(sorted[0].endDate));
  const tMs   = Math.max(1, (maxD - minD)) + 86400000 * 14;
  const toP   = d => ((new Date(d) - minD) / tMs) * 100;
  const todP  = toP(td());

  const months = [];
  const c = new Date(minD);
  c.setDate(1);
  while (c <= maxD) {
    months.push({ l: c.toLocaleDateString("en-US", { month: "short", year: "2-digit" }), p: Math.max(0, toP(c.toISOString().split("T")[0])) });
    c.setMonth(c.getMonth() + 1);
  }

  return (
    <Card>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 680 }}>
          {/* Month labels */}
          <div style={{ position: "relative", height: 26, marginLeft: 175, marginBottom: 4 }}>
            {months.map((m, i) => (
              <div key={i} style={{ position: "absolute", left: `${m.p}%`, fontSize: 8, color: "#334155", fontFamily: "'JetBrains Mono',monospace", transform: "translateX(-50%)", whiteSpace: "nowrap" }}>
                {m.l}
              </div>
            ))}
          </div>

          <div style={{ position: "relative" }}>
            {/* Grid lines */}
            {months.map((m, i) => (
              <div key={i} style={{ position: "absolute", left: `calc(175px + ${m.p}% * (100% - 175px) / 100)`, top: 0, bottom: 0, width: 1, background: "#1a2535", zIndex: 0 }} />
            ))}

            {/* Today line */}
            {todP >= 0 && todP <= 100 && (
              <div style={{ position: "absolute", left: `calc(175px + ${todP}% * (100% - 175px) / 100)`, top: 0, bottom: 0, width: 1, background: "#34d399", zIndex: 5, opacity: 0.5 }}>
                <div style={{ position: "absolute", top: -14, left: 4, fontSize: 7, color: "#34d399", fontFamily: "'JetBrains Mono',monospace", whiteSpace: "nowrap", background: "#0a1220", padding: "1px 4px", borderRadius: 3 }}>TODAY</div>
              </div>
            )}

            {/* Project rows */}
            {sorted.map(p => {
              const left  = toP(p.startDate);
              const width = Math.max(0.5, toP(p.endDate) - left);
              const col   = STATUS[p.status]?.color || "#64748b";
              const pc    = pct(p.tasks);
              return (
                <div key={p.id} style={{ display: "flex", alignItems: "center", marginBottom: 9, position: "relative", zIndex: 2 }}>
                  <div style={{ width: 167, flexShrink: 0, marginRight: 8 }}>
                    <div style={{ fontSize: 11, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: 700 }}>{p.name}</div>
                    <SBadge s={p.status} />
                  </div>
                  <div style={{ flex: 1, position: "relative", height: 26 }}>
                    <div style={{ position: "absolute", left: `${left}%`, width: `${width}%`, height: "100%", borderRadius: 5, background: `${col}20`, border: `1px solid ${col}40`, display: "flex", alignItems: "center", overflow: "hidden", minWidth: 5 }}>
                      <div style={{ height: "100%", width: `${pc}%`, background: `${col}50`, transition: "width .5s", minWidth: pc > 0 ? 3 : 0 }} />
                      {width > 4 && <span style={{ position: "absolute", left: 6, fontSize: 8, color: col, fontFamily: "'JetBrains Mono',monospace", whiteSpace: "nowrap" }}>{pc}%</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default TimelinePage;
