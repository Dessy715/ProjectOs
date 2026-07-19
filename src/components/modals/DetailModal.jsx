import { useState, useEffect } from "react";
import { TC } from "../../constants";
import { can } from "../../constants";
import { uid, now, td, fmt, fmtS, fmtT, dl, pct, spnt, fmtM } from "../../utils";
import { Av, SBadge, PBadge, Tag, PBar, RolePill, SL, FIcon, Btn, Inp, Txta, Sel, Tabs, Mdl } from "../ui";

const DetailModal = ({ project: initP, members, onClose, onPatch, onPush, onPull, onDelete, onEdit, currentUser, addAct, onComment, onTaskDone }) => {
  const [p, setP]   = useState(initP);
  const [tab, setTab] = useState("Overview");
  const [ct, setCt]   = useState("");
  const [ef, setEf]   = useState({ name: "", amount: "" });
  const [ff, setFf]   = useState({ name: "", size: "", type: "pdf" });

  // Keep the modal in sync with live Firestore updates
  useEffect(() => { setP(initP); }, [initP]);

  const togTask = id => {
    if (!can(currentUser.role, "markTask")) return;
    const task = p.tasks.find(t => t.id === id);
    const tasks = p.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    setP({ ...p, tasks });
    onPatch(p.id, { tasks });
    addAct({ type: "task", message: `Task updated in ${p.name}`, actor: currentUser.name, projectId: p.id });
    // Notify assignees when a task is marked done (not undone)
    if (task && !task.done && onTaskDone) onTaskDone({ ...p, tasks }, task.text);
  };

  const postComment = () => {
    if (!ct.trim() || !can(currentUser.role, "addComment")) return;
    const c = { id: uid(), authorId: currentUser.id, text: ct.trim(), date: now() };
    setP({ ...p, comments: [...p.comments, c] });
    onPush(p.id, "comments", c);
    addAct({ type: "comment", message: `Commented on ${p.name}`, actor: currentUser.name, projectId: p.id });
    if (onComment) onComment({ ...p, comments: [...p.comments, c] });
    setCt("");
  };

  const addExp = () => {
    if (!ef.name.trim() || !ef.amount || !can(currentUser.role, "addExpense")) return;
    const exp = { id: uid(), name: ef.name, amount: Number(ef.amount), date: td(), addedBy: currentUser.name };
    setP({ ...p, expenses: [...p.expenses, exp] });
    onPush(p.id, "expenses", exp);
    setEf({ name: "", amount: "" });
  };

  const delExp = id => {
    if (!can(currentUser.role, "addExpense")) return;
    const exp = p.expenses.find(e => e.id === id);
    setP({ ...p, expenses: p.expenses.filter(e => e.id !== id) });
    if (exp) onPull(p.id, "expenses", exp);
  };

  const attFile = () => {
    if (!ff.name.trim() || !can(currentUser.role, "attachFile")) return;
    const file = { id: uid(), name: ff.name, size: ff.size || "—", type: ff.type, uploadedBy: currentUser.name, date: td() };
    setP({ ...p, files: [...p.files, file] });
    onPush(p.id, "files", file);
    addAct({ type: "file", message: `Attached ${ff.name} to ${p.name}`, actor: currentUser.name, projectId: p.id });
    setFf({ name: "", size: "", type: "pdf" });
  };

  const daysL    = dl(p.endDate);
  const progress = pct(p.tasks);
  const ts       = spnt(p.expenses);
  const bN       = Number(p.budget) || 0;
  const bPct     = bN > 0 ? Math.min(100, Math.round(ts / bN * 100)) : 0;
  const am       = members.filter(m => p.assignees.includes(m.id));
  const tags     = (typeof p.tags === "string" ? p.tags.split(",") : p.tags || []).filter(Boolean);

  return (
    <Mdl title={p.name} onClose={onClose} wide>
      <Tabs tabs={["Overview", "Tasks", "Budget", "Files", "Comments"]} active={tab} onChange={setTab} />

      {/* ── Overview ── */}
      {tab === "Overview" && (
        <div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 12 }}>
            <SBadge s={p.status} /><PBadge p={p.priority} />
            {tags.map(t => <Tag key={t} t={t.trim()} />)}
          </div>
          {p.description && (
            <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.6, marginBottom: 16, fontFamily: "'Syne',sans-serif" }}>
              {p.description}
            </p>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 9, marginBottom: 16 }}>
            {[
              ["Start",     fmt(p.startDate)],
              ["Due",       fmt(p.endDate)],
              ["Days Left", daysL === null ? "—" : daysL < 0 ? `${Math.abs(daysL)}d over` : `${daysL}d`,
                daysL !== null && daysL < 0 ? "#f87171" : daysL !== null && daysL < 7 ? "#fbbf24" : "#34d399"],
            ].map(([l, v, c]) => (
              <div key={l} style={{ background: "#0d1525", borderRadius: 9, padding: "12px 14px", border: "1px solid #1a2535" }}>
                <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginBottom: 3 }}>{l.toUpperCase()}</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: c || "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>{v}</div>
              </div>
            ))}
          </div>
          <SL t="Progress" />
          <PBar val={progress} h={7} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#64748b", fontFamily: "'JetBrains Mono',monospace", marginTop: 4, marginBottom: 16 }}>
            <span>{p.tasks.filter(t => t.done).length}/{p.tasks.length} tasks</span>
            <span>{progress}%</span>
          </div>
          <SL t="Team" />
          {am.map((m, i) => (
            <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 12px", background: "#0d1525", borderRadius: 7, border: "1px solid #1a2535", marginBottom: 6 }}>
              <Av init={m.avatar} size={30} color={TC[i % TC.length]} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>{m.name}</div>
                <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>{m.jobTitle}</div>
              </div>
              <RolePill role={m.role} />
            </div>
          ))}
        </div>
      )}

      {/* ── Tasks ── */}
      {tab === "Tasks" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ flex: 1 }}><PBar val={progress} h={5} /></div>
            <span style={{ fontSize: 10, color: "#64748b", fontFamily: "'JetBrains Mono',monospace", marginLeft: 14, flexShrink: 0 }}>{progress}%</span>
          </div>
          {p.tasks.length === 0 && <p style={{ color: "#334155", fontSize: 12, textAlign: "center", padding: 28 }}>No tasks yet</p>}
          {p.tasks.map(t => (
            <div
              key={t.id}
              onClick={() => togTask(t.id)}
              style={{
                display: "flex", alignItems: "center", gap: 11, padding: "9px 13px",
                background: "#0d1525", borderRadius: 7,
                cursor: can(currentUser.role, "markTask") ? "pointer" : "default",
                border: `1px solid ${t.done ? "#052e1c" : "#1a2535"}`, marginBottom: 5,
              }}
            >
              <div style={{
                width: 17, height: 17, borderRadius: 4, flexShrink: 0,
                border: `2px solid ${t.done ? "#34d399" : "#334155"}`,
                background: t.done ? "#34d399" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {t.done && <span style={{ color: "#0a1220", fontSize: 9, fontWeight: 900 }}>✓</span>}
              </div>
              <span style={{ fontSize: 12, fontFamily: "'Syne',sans-serif", color: t.done ? "#4b9966" : "#94a3b8", textDecoration: t.done ? "line-through" : "none", flex: 1 }}>
                {t.text}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ── Budget ── */}
      {tab === "Budget" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 9, marginBottom: 16 }}>
            {[
              ["Budget",    fmtM(bN),                    "#e2e8f0"],
              ["Spent",     fmtM(ts),                    ts > bN ? "#f87171" : "#34d399"],
              ["Remaining", fmtM(Math.max(0, bN - ts)),  "#818cf8"],
            ].map(([l, v, c]) => (
              <div key={l} style={{ background: "#0d1525", borderRadius: 9, padding: "12px 14px", border: "1px solid #1a2535" }}>
                <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginBottom: 3 }}>{l.toUpperCase()}</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: c, fontFamily: "'Syne',sans-serif" }}>{v}</div>
              </div>
            ))}
          </div>
          {bN > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>
                <span>UTILIZATION</span><span>{bPct}%</span>
              </div>
              <PBar val={bPct} color={bPct > 90 ? "#f87171" : bPct > 70 ? "#fbbf24" : "#34d399"} h={7} />
            </div>
          )}
          {can(currentUser.role, "addExpense") && (
            <div style={{ display: "flex", gap: 7, marginBottom: 14 }}>
              <Inp value={ef.name} onChange={e => setEf(p => ({ ...p, name: e.target.value }))} placeholder="Expense name" />
              <Inp type="number" value={ef.amount} onChange={e => setEf(p => ({ ...p, amount: e.target.value }))} placeholder="$" style={{ width: 90 }} />
              <Btn ch="Add" onClick={addExp} />
            </div>
          )}
          {p.expenses.length === 0 && <p style={{ color: "#334155", fontSize: 12, textAlign: "center", padding: 18 }}>No expenses logged</p>}
          {p.expenses.map(e => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 13px", background: "#0d1525", borderRadius: 7, border: "1px solid #1a2535", marginBottom: 5 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>{e.name}</div>
                <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>{fmtS(e.date)} · {e.addedBy}</div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#fbbf24", fontFamily: "'Syne',sans-serif" }}>${e.amount.toLocaleString()}</span>
              {can(currentUser.role, "addExpense") && (
                <button onClick={() => delExp(e.id)} style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", fontSize: 13 }}
                  onMouseEnter={e => e.currentTarget.style.color = "#f87171"}
                  onMouseLeave={e => e.currentTarget.style.color = "#334155"}>✕</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Files ── */}
      {tab === "Files" && (
        <div>
          {can(currentUser.role, "attachFile") && (
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 7, marginBottom: 14 }}>
              <Inp value={ff.name} onChange={e => setFf(p => ({ ...p, name: e.target.value }))} placeholder="filename.pdf" />
              <Inp value={ff.size} onChange={e => setFf(p => ({ ...p, size: e.target.value }))} placeholder="2.1 MB" />
              <Sel value={ff.type} onChange={e => setFf(p => ({ ...p, type: e.target.value }))} style={{ width: "auto" }}>
                {["pdf","docx","figma","json","png","zip","other"].map(t => <option key={t}>{t}</option>)}
              </Sel>
              <Btn ch="Attach" onClick={attFile} />
            </div>
          )}
          {p.files.length === 0 && <p style={{ color: "#334155", fontSize: 12, textAlign: "center", padding: 28 }}>No files attached</p>}
          {p.files.map(f => (
            <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 13px", background: "#0d1525", borderRadius: 7, border: "1px solid #1a2535", marginBottom: 5 }}>
              <FIcon type={f.type} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>{f.name}</div>
                <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>{f.size} · {fmtS(f.date)} · {f.uploadedBy}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Comments ── */}
      {tab === "Comments" && (
        <div>
          {can(currentUser.role, "addComment") && (
            <div style={{ display: "flex", alignItems: "flex-start", gap: 9, marginBottom: 18 }}>
              <Av init={currentUser.avatar} size={30} color={TC[members.findIndex(m => m.id === currentUser.id) % TC.length]} />
              <div style={{ flex: 1 }}>
                <Txta value={ct} onChange={e => setCt(e.target.value)} placeholder="Write a comment…" style={{ minHeight: 55 }} />
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 7 }}>
                  <Btn ch="Post" onClick={postComment} />
                </div>
              </div>
            </div>
          )}
          {p.comments.length === 0 && <p style={{ color: "#334155", fontSize: 12, textAlign: "center", padding: 18 }}>No comments yet</p>}
          {[...p.comments].reverse().map(c => {
            const auth = members.find(m => m.id === c.authorId) || { name: "Unknown", avatar: "??" };
            const idx  = members.findIndex(m => m.id === c.authorId);
            return (
              <div key={c.id} style={{ display: "flex", gap: 11, marginBottom: 14 }}>
                <Av init={auth.avatar} size={30} color={TC[idx % TC.length]} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 9, alignItems: "center", marginBottom: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>{auth.name}</span>
                    <span style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>{fmtT(c.date)}</span>
                  </div>
                  <div style={{ padding: "9px 13px", background: "#0d1525", borderRadius: 7, border: "1px solid #1a2535", fontSize: 12, color: "#94a3b8", lineHeight: 1.6, fontFamily: "'Syne',sans-serif" }}>
                    {c.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 9, borderTop: "1px solid #1a2535", paddingTop: 18, marginTop: 18 }}>
        {can(currentUser.role, "editProject")   && <Btn ch="Edit Project" v="secondary" onClick={onEdit} />}
        {can(currentUser.role, "deleteProject") && (
          <Btn ch="Delete" v="danger" style={{ marginLeft: "auto" }}
            onClick={() => { onDelete(p.id); onClose(); }} />
        )}
      </div>
    </Mdl>
  );
};

export default DetailModal;
