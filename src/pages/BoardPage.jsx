import { useState, useMemo } from "react";
import { STATUS, PRIORITY, TC } from "../constants";
import { can } from "../constants";
import { dl, pct, spnt, fmtM } from "../utils";
import { Av, SBadge, PBadge, Tag, PBar, Btn, Sel } from "../components/ui";

const BoardPage = ({ projects, members, onOpen, onDelete, currentUser, onAdd }) => {
  const [srch, setSrch] = useState("");
  const [fS,   setFS]   = useState("All");
  const [fP,   setFP]   = useState("All");
  const [fM,   setFM]   = useState("All");

  const filtered = useMemo(() => projects.filter(p => {
    const q = srch.toLowerCase();
    if (q && !p.name.toLowerCase().includes(q) && !(p.description || "").toLowerCase().includes(q)) return false;
    if (fS !== "All" && p.status   !== fS) return false;
    if (fP !== "All" && p.priority !== fP) return false;
    if (fM !== "All" && !p.assignees.includes(fM)) return false;
    return true;
  }), [projects, srch, fS, fP, fM]);

  return (
    <div>
      {/* Filters */}
      <div style={{ display: "flex", gap: 9, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
        <input
          value={srch}
          onChange={e => setSrch(e.target.value)}
          placeholder="🔍  Search…"
          style={{
            flex: 1, minWidth: 160, padding: "7px 13px", borderRadius: 7,
            background: "#0a1220", border: "1px solid #1a2535", color: "#e2e8f0",
            fontSize: 11, fontFamily: "'Syne',sans-serif", outline: "none",
          }}
        />
        <Sel value={fS} onChange={e => setFS(e.target.value)} style={{ width: 130 }}>
          <option>All</option>
          {Object.keys(STATUS).map(s => <option key={s}>{s}</option>)}
        </Sel>
        <Sel value={fP} onChange={e => setFP(e.target.value)} style={{ width: 110 }}>
          <option>All</option>
          {Object.keys(PRIORITY).map(p => <option key={p}>{p}</option>)}
        </Sel>
        <Sel value={fM} onChange={e => setFM(e.target.value)} style={{ width: 130 }}>
          <option>All</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </Sel>
        {can(currentUser.role, "createProject") && <Btn ch="+ Project" onClick={onAdd} />}
      </div>

      {/* Cards */}
      {filtered.length === 0
        ? (
          <div style={{ textAlign: "center", padding: 70, color: "#1e293b" }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>◈</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11 }}>No projects found</div>
          </div>
        )
        : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: 14 }}>
            {filtered.map(p => {
              const pc   = pct(p.tasks);
              const d    = dl(p.endDate);
              const am   = members.filter(m => p.assignees.includes(m.id));
              const tags = (typeof p.tags === "string" ? p.tags.split(",") : p.tags || []).filter(Boolean);
              const ov   = d !== null && d < 0 && p.status !== "Completed";

              return (
                <div
                  key={p.id}
                  onClick={() => onOpen(p)}
                  style={{ background: "#0a1220", border: `1px solid ${ov ? "#f8717133" : "#1a2535"}`, borderRadius: 13, padding: "17px 18px", cursor: "pointer", transition: "border-color .2s,transform .2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = ov ? "#f87171" : "#34d39944"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = ov ? "#f8717133" : "#1a2535"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <h3 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", flex: 1, marginRight: 7, lineHeight: 1.3 }}>{p.name}</h3>
                    {can(currentUser.role, "deleteProject") && (
                      <button
                        onClick={e => { e.stopPropagation(); onDelete(p.id); }}
                        style={{ background: "none", border: "none", color: "#1e293b", cursor: "pointer", fontSize: 13 }}
                        onMouseEnter={e => e.currentTarget.style.color = "#f87171"}
                        onMouseLeave={e => e.currentTarget.style.color = "#1e293b"}
                      >✕</button>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 9 }}>
                    <SBadge s={p.status} /><PBadge p={p.priority} />
                  </div>

                  {p.description && (
                    <p style={{ margin: "0 0 10px", color: "#475569", fontSize: 10, lineHeight: 1.5, fontFamily: "'Syne',sans-serif", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {p.description}
                    </p>
                  )}

                  {/* Task progress */}
                  <div style={{ marginBottom: 9 }}>
                    <PBar val={pc} color={pc === 100 ? "#818cf8" : "#34d399"} h={4} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>
                      <span>{p.tasks.filter(t => t.done).length}/{p.tasks.length} tasks</span>
                      <span>{pc}%</span>
                    </div>
                  </div>

                  {/* Budget bar */}
                  {Number(p.budget) > 0 && (
                    <div style={{ marginBottom: 9 }}>
                      <PBar val={Math.min(100, Math.round(spnt(p.expenses) / Number(p.budget) * 100))} color="#fbbf24" h={3} />
                      <div style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>
                        {fmtM(spnt(p.expenses))} / {fmtM(Number(p.budget))}
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                    <div style={{ display: "flex" }}>
                      {am.slice(0, 4).map((m, j) => (
                        <div key={m.id} style={{ marginLeft: j === 0 ? 0 : -7, zIndex: 4 - j }}>
                          <Av init={m.avatar} size={23} color={TC[members.indexOf(m) % TC.length]} />
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                      {p.comments?.length > 0 && <span style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>💬{p.comments.length}</span>}
                      {p.files?.length > 0    && <span style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>📎{p.files.length}</span>}
                      {d !== null && (
                        <span style={{ fontSize: 9, fontFamily: "'JetBrains Mono',monospace", color: ov ? "#f87171" : d < 7 ? "#fbbf24" : "#334155" }}>
                          {ov ? `${Math.abs(d)}d over` : d === 0 ? "today" : `${d}d`}
                        </span>
                      )}
                    </div>
                  </div>

                  {tags.length > 0 && (
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 9 }}>
                      {tags.slice(0, 3).map(t => <Tag key={t} t={t.trim()} />)}
                      {tags.length > 3 && <Tag t={`+${tags.length - 3}`} />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
};

export default BoardPage;
