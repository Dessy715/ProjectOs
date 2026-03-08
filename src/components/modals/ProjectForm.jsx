import { useState } from "react";
import { STATUS, PRIORITY, TC } from "../../constants";
import { uid, td } from "../../utils";
import { Av, Btn, Inp, Txta, Sel, Fld } from "../ui";

const ProjectForm = ({ initial, members, onSave, onClose }) => {
  const [form, setForm] = useState(initial || {
    name: "", description: "", status: "Not Started", priority: "Medium",
    startDate: td(), endDate: "", assignees: [], tasks: [],
    tags: "", budget: "", expenses: [], files: [], comments: [],
  });
  const [tt, setTt] = useState("");

  const f   = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const tog = id => setForm(p => ({
    ...p,
    assignees: p.assignees.includes(id)
      ? p.assignees.filter(x => x !== id)
      : [...p.assignees, id],
  }));
  const addT = () => {
    if (!tt.trim()) return;
    setForm(p => ({ ...p, tasks: [...p.tasks, { id: uid(), text: tt.trim(), done: false }] }));
    setTt("");
  };

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Fld label="Project Name *">
          <Inp value={form.name} onChange={f("name")} placeholder="e.g. Q3 Campaign" />
        </Fld>
        <Fld label="Budget ($)">
          <Inp type="number" value={form.budget} onChange={f("budget")} placeholder="15000" />
        </Fld>
        <div style={{ gridColumn: "span 2" }}>
          <Fld label="Description">
            <Txta value={form.description} onChange={f("description")}
              placeholder="What is this project about?" style={{ minHeight: 60 }} />
          </Fld>
        </div>
        <Fld label="Status">
          <Sel value={form.status} onChange={f("status")}>
            {Object.keys(STATUS).map(s => <option key={s}>{s}</option>)}
          </Sel>
        </Fld>
        <Fld label="Priority">
          <Sel value={form.priority} onChange={f("priority")}>
            {Object.keys(PRIORITY).map(p => <option key={p}>{p}</option>)}
          </Sel>
        </Fld>
        <Fld label="Start Date">
          <Inp type="date" value={form.startDate} onChange={f("startDate")} />
        </Fld>
        <Fld label="End Date">
          <Inp type="date" value={form.endDate} onChange={f("endDate")} />
        </Fld>
        <div style={{ gridColumn: "span 2" }}>
          <Fld label="Tags (comma-separated)">
            <Inp value={form.tags} onChange={f("tags")} placeholder="Design, Frontend, API" />
          </Fld>
        </div>
      </div>

      <Fld label="Assign Members">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {members.map((m, i) => {
            const sel = form.assignees.includes(m.id);
            return (
              <div
                key={m.id}
                onClick={() => tog(m.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  padding: "5px 11px", borderRadius: 7, cursor: "pointer", transition: "all .15s",
                  background: sel ? "#052e1c" : "#1a2535",
                  border: `1px solid ${sel ? "#34d399" : "#1e293b"}`,
                }}
              >
                <Av init={m.avatar} size={20} color={TC[i % TC.length]} />
                <span style={{ fontSize: 11, color: sel ? "#34d399" : "#64748b", fontFamily: "'Syne',sans-serif" }}>
                  {m.name}
                </span>
              </div>
            );
          })}
        </div>
      </Fld>

      <Fld label="Tasks">
        <div style={{ display: "flex", gap: 7, marginBottom: 7 }}>
          <Inp
            value={tt}
            onChange={e => setTt(e.target.value)}
            placeholder="Add a task…"
            onKeyDown={e => e.key === "Enter" && addT()}
          />
          <Btn ch="Add" onClick={addT} />
        </div>
        {form.tasks.map(t => (
          <div key={t.id} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "7px 11px", background: "#0d1525", borderRadius: 6,
            border: "1px solid #1a2535", marginBottom: 4,
          }}>
            <span style={{ flex: 1, fontSize: 11, color: "#94a3b8", fontFamily: "'Syne',sans-serif" }}>{t.text}</span>
            <button
              onClick={() => setForm(p => ({ ...p, tasks: p.tasks.filter(x => x.id !== t.id) }))}
              style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", fontSize: 13 }}
            >✕</button>
          </div>
        ))}
      </Fld>

      <div style={{ display: "flex", gap: 9, justifyContent: "flex-end", paddingTop: 6 }}>
        <Btn ch="Cancel" v="secondary" onClick={onClose} />
        <Btn ch="Save Project" onClick={() => { if (!form.name.trim()) return; onSave(form); }} />
      </div>
    </div>
  );
};

export default ProjectForm;
