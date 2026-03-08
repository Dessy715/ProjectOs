import { useState } from "react";
import { ROLES, TC } from "../constants";
import { can } from "../constants";
import { Av, SBadge, RolePill, Card, SL, Btn, Sel } from "../components/ui";

const TeamPage = ({ members, projects, currentUser, onAdd, onUpdate, onRemove }) => {
  const [editR, setEditR] = useState(null);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <span style={{ fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>{members.length} MEMBERS</span>
        {can(currentUser.role, "manageMembers") && <Btn ch="+ Add Member" onClick={onAdd} />}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))", gap: 14 }}>
        {members.map((m, i) => {
          const asgn = projects.filter(p => p.assignees.includes(m.id));
          const done = asgn.filter(p => p.status === "Completed").length;
          return (
            <Card key={m.id}>
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 14 }}>
                <Av init={m.avatar} size={50} color={TC[i % TC.length]} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>{m.name}</div>
                  <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginTop: 2 }}>{m.jobTitle}</div>
                  <div style={{ marginTop: 5 }}>
                    {editR === m.id && can(currentUser.role, "changeRoles")
                      ? (
                        <Sel
                          value={m.role}
                          style={{ width: "auto", padding: "3px 7px", fontSize: 10 }}
                          onChange={e => { onUpdate({ ...m, role: e.target.value }); setEditR(null); }}
                        >
                          {Object.values(ROLES).map(r => <option key={r}>{r}</option>)}
                        </Sel>
                      )
                      : (
                        <div onClick={() => can(currentUser.role, "changeRoles") && setEditR(m.id)}
                          style={{ cursor: can(currentUser.role, "changeRoles") ? "pointer" : "default" }}>
                          <RolePill role={m.role} />
                        </div>
                      )}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, marginBottom: 13 }}>
                {[["Projects", asgn.length, "#34d399"], ["Done", done, "#818cf8"]].map(([l, v, c]) => (
                  <div key={l} style={{ background: "#0d1525", borderRadius: 7, padding: "9px 11px", border: "1px solid #1a2535" }}>
                    <div style={{ fontSize: 8, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>{l.toUpperCase()}</div>
                    <div style={{ fontSize: 19, fontWeight: 800, color: c, fontFamily: "'Syne',sans-serif" }}>{v}</div>
                  </div>
                ))}
              </div>

              {/* Assigned projects */}
              <SL t="Assigned" />
              {asgn.length === 0
                ? <p style={{ fontSize: 10, color: "#1e293b", fontFamily: "'JetBrains Mono',monospace" }}>None assigned</p>
                : asgn.map(p => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 9px", background: "#0d1525", borderRadius: 5, border: "1px solid #1a2535", marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: "#64748b", fontFamily: "'Syne',sans-serif", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, marginRight: 7 }}>{p.name}</span>
                    <SBadge s={p.status} />
                  </div>
                ))}

              {/* Remove button */}
              {can(currentUser.role, "manageMembers") && currentUser.id !== m.id && (
                <button
                  onClick={() => onRemove(m.id)}
                  style={{ marginTop: 13, width: "100%", padding: "6px", borderRadius: 5, border: "1px solid #2d0a0a", background: "transparent", color: "#4a1515", cursor: "pointer", fontSize: 9, fontFamily: "'JetBrains Mono',monospace", transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "#2d0a0a"; e.currentTarget.style.color = "#f87171"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#4a1515"; }}
                >
                  REMOVE MEMBER
                </button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default TeamPage;
