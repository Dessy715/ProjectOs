import { pct, spnt, fmtM, fmt, dl } from "../utils";
import { Card, SBadge, PBadge, PBar, Btn } from "../components/ui";

const ReportsPage = ({ projects, members }) => {
  // Escape a CSV cell: neutralize formula injection (=,+,-,@) and quote/escape the value.
  const csvCell = (val) => {
    let s = String(val ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };

  const exportCSV = () => {
    const h    = ["Name","Status","Priority","Start","End","Assignees","% Complete","Budget","Spent","Remaining","Tasks","Done","Tags"];
    const rows = projects.map(p => {
      const an = members.filter(m => p.assignees.includes(m.id)).map(m => m.name).join("; ");
      const tg = typeof p.tags === "string" ? p.tags : (p.tags || []).join("; ");
      const b  = Number(p.budget || 0);
      const s  = spnt(p.expenses);
      return [p.name, p.status, p.priority, p.startDate || "", p.endDate || "", an, pct(p.tasks) + "%", b, s, Math.max(0, b - s), p.tasks.length, p.tasks.filter(t => t.done).length, tg].map(csvCell).join(",");
    });
    const csv  = [h.map(csvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "report.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const tB = projects.reduce((s, p) => s + Number(p.budget || 0), 0);
  const tS = projects.reduce((s, p) => s + spnt(p.expenses), 0);
  const tT = projects.reduce((s, p) => s + p.tasks.length, 0);
  const dT = projects.reduce((s, p) => s + p.tasks.filter(t => t.done).length, 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <span style={{ fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>PROJECT SUMMARY</span>
        <Btn ch="⬇ Export CSV" onClick={exportCSV} v="outline" />
      </div>

      {/* Summary KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 11, marginBottom: 22 }}>
        {[
          ["Total Budget",  fmtM(tB),                                 "#e2e8f0"],
          ["Total Spent",   fmtM(tS),                                 tS > tB ? "#f87171" : "#34d399"],
          ["Remaining",     fmtM(Math.max(0, tB - tS)),               "#818cf8"],
          ["Total Tasks",   tT,                                        "#e2e8f0"],
          ["Tasks Done",    dT,                                        "#34d399"],
          ["Completion",    tT > 0 ? `${Math.round(dT / tT * 100)}%` : "0%", "#fbbf24"],
        ].map(([l, v, c]) => (
          <Card key={l}>
            <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>{l.toUpperCase()}</div>
            <div style={{ fontSize: 21, fontWeight: 800, color: c, fontFamily: "'Syne',sans-serif" }}>{v}</div>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 680 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1a2535" }}>
                {["Project","Status","Priority","Due","Team","Progress","Budget","Spent"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "7px 11px", fontSize: 8, color: "#475569", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1, fontWeight: 700 }}>
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projects.map(p => {
                const an  = members.filter(m => p.assignees.includes(m.id)).map(m => m.name.split(" ")[0]).join(", ");
                const b   = Number(p.budget || 0);
                const s   = spnt(p.expenses);
                const pc  = pct(p.tasks);
                const d   = dl(p.endDate);
                return (
                  <tr key={p.id} style={{ borderBottom: "1px solid #1a2535" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#0d1525"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "9px 11px" }}>
                      <div style={{ fontSize: 12, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", fontWeight: 700 }}>{p.name}</div>
                      <div style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>{p.tasks.filter(t => t.done).length}/{p.tasks.length} tasks</div>
                    </td>
                    <td style={{ padding: "9px 11px" }}><SBadge s={p.status} /></td>
                    <td style={{ padding: "9px 11px" }}><PBadge p={p.priority} /></td>
                    <td style={{ padding: "9px 11px" }}>
                      <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono',monospace", color: d !== null && d < 0 && p.status !== "Completed" ? "#f87171" : d !== null && d < 7 ? "#fbbf24" : "#64748b" }}>
                        {fmt(p.endDate)}
                      </span>
                    </td>
                    <td style={{ padding: "9px 11px", fontSize: 10, color: "#64748b", fontFamily: "'Syne',sans-serif" }}>{an || "—"}</td>
                    <td style={{ padding: "9px 11px", minWidth: 95 }}>
                      <PBar val={pc} color={pc === 100 ? "#818cf8" : "#34d399"} h={4} />
                      <span style={{ fontSize: 8, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>{pc}%</span>
                    </td>
                    <td style={{ padding: "9px 11px", fontSize: 10, color: "#64748b", fontFamily: "'JetBrains Mono',monospace" }}>{b > 0 ? fmtM(b) : "—"}</td>
                    <td style={{ padding: "9px 11px", fontSize: 10, fontFamily: "'JetBrains Mono',monospace", color: b > 0 && s > b ? "#f87171" : "#34d399" }}>{b > 0 ? fmtM(s) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default ReportsPage;
