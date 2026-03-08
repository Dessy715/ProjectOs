import { fmtT } from "../utils";

const ICONS  = { project_created:"◈", project_completed:"✓", status:"⟳", task:"☑", comment:"💬", file:"📎", member:"👤" };
const COLORS = { project_created:"#34d399", project_completed:"#818cf8", status:"#38bdf8", task:"#fbbf24", comment:"#f472b6", file:"#fb923c", member:"#e879f9" };

const ActivityPage = ({ activities, projects }) => {
  const sorted = [...activities].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const groups = {};
  sorted.forEach(a => {
    const d = a.timestamp.split("T")[0];
    if (!groups[d]) groups[d] = [];
    groups[d].push(a);
  });

  return (
    <div>
      <div style={{ fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginBottom: 18 }}>
        {activities.length} EVENTS
      </div>

      {Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(date => (
        <div key={date} style={{ marginBottom: 22 }}>
          {/* Date header */}
          <div style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1.5, marginBottom: 9, paddingBottom: 5, borderBottom: "1px solid #1a2535" }}>
            {new Date(date + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </div>

          {/* Events */}
          {groups[date].map(a => {
            const icon  = ICONS[a.type]  || "●";
            const color = COLORS[a.type] || "#64748b";
            const proj  = projects.find(p => p.id === a.projectId);
            return (
              <div key={a.id} style={{ display: "flex", gap: 13, padding: "9px 13px", background: "#0a1220", borderRadius: 7, border: "1px solid #1a2535", alignItems: "flex-start", marginBottom: 5 }}>
                <div style={{ width: 26, height: 26, borderRadius: 7, background: `${color}18`, border: `1px solid ${color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>
                  {icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", lineHeight: 1.4 }}>{a.message}</div>
                  <div style={{ display: "flex", gap: 9, marginTop: 3, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>by {a.actor}</span>
                    {proj && <span style={{ fontSize: 9, color: `${color}aa`, fontFamily: "'JetBrains Mono',monospace" }}>· {proj.name}</span>}
                    <span style={{ fontSize: 9, color: "#1e293b", fontFamily: "'JetBrains Mono',monospace" }}>{fmtT(a.timestamp)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {activities.length === 0 && (
        <div style={{ textAlign: "center", padding: 70, color: "#1e293b" }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>◈</div>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11 }}>No activity yet</div>
        </div>
      )}
    </div>
  );
};

export default ActivityPage;
