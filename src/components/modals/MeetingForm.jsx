import { useState } from "react";
import { TC } from "../../constants";
import { td } from "../../utils";
import { Av, Btn, Inp, Txta, Fld } from "../ui";

const fmt12 = t => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${((h % 12) || 12)}:${String(m).padStart(2,"0")} ${ampm}`;
};

const MeetingForm = ({ members, projects, currentUser, onSave, onClose, googleConnected }) => {
  const today = td();
  const [form, setForm] = useState({
    title:       "",
    description: "",
    date:        today,
    startTime:   "09:00",
    endTime:     "10:00",
    projectId:   "",
    attendeeIds: currentUser ? [currentUser.id] : [],
  });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const toggleAttendee = id => {
    setForm(p => ({
      ...p,
      attendeeIds: p.attendeeIds.includes(id)
        ? p.attendeeIds.filter(x => x !== id)
        : [...p.attendeeIds, id],
    }));
  };

  const validate = () => {
    if (!form.title.trim())  return "Meeting title is required.";
    if (!form.date)          return "Please select a date.";
    if (!form.startTime)     return "Please set a start time.";
    if (!form.endTime)       return "Please set an end time.";
    if (form.endTime <= form.startTime) return "End time must be after start time.";
    if (form.attendeeIds.length === 0)  return "Add at least one attendee.";
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true); setError("");
    try {
      await onSave(form);
    } catch (err) {
      setError(err?.message || "Couldn't save the meeting. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectedProject = projects.find(p => p.id === form.projectId);

  // When a project is selected, auto-select its assignees
  const handleProjectChange = e => {
    const pid = e.target.value;
    const proj = projects.find(p => p.id === pid);
    setForm(p => ({
      ...p,
      projectId:   pid,
      attendeeIds: proj
        ? [...new Set([...p.attendeeIds, ...proj.assignees])]
        : p.attendeeIds,
    }));
  };

  return (
    <div style={{ padding: "22px 26px" }}>
      {/* Google not connected warning */}
      {!googleConnected && (
        <div style={{ padding: "12px 14px", borderRadius: 8, background: "#2d1f02", border: "1px solid #fbbf2433", marginBottom: 20, display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span style={{ fontSize: 16 }}>⚠️</span>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fbbf24", fontFamily: "'JetBrains Mono',monospace", marginBottom: 3 }}>GOOGLE NOT CONNECTED</div>
            <div style={{ fontSize: 11, color: "#92400e", fontFamily: "'Syne',sans-serif", lineHeight: 1.5 }}>
              You're not signed in with Google. The meeting will be saved but <strong style={{ color: "#fbbf24" }}>no Meet link will be generated</strong>. Sign out and sign back in with Google to enable Meet links.
            </div>
          </div>
        </div>
      )}

      {/* Title */}
      <Fld label="Meeting Title *">
        <Inp value={form.title} onChange={f("title")} placeholder="Weekly Sync, Design Review…" />
      </Fld>

      {/* Description */}
      <Fld label="Agenda / Description">
        <Txta value={form.description} onChange={f("description")} placeholder="What will be discussed?" style={{ minHeight: 60 }} />
      </Fld>

      {/* Date + Times */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        <Fld label="Date *">
          <Inp type="date" value={form.date} onChange={f("date")} />
        </Fld>
        <Fld label="Start Time *">
          <Inp type="time" value={form.startTime} onChange={f("startTime")} />
        </Fld>
        <Fld label="End Time *">
          <Inp type="time" value={form.endTime} onChange={f("endTime")} />
        </Fld>
      </div>

      {/* Project (optional) */}
      <Fld label="Linked Project (optional)">
        <select
          value={form.projectId}
          onChange={handleProjectChange}
          style={{ width: "100%", padding: "9px 12px", borderRadius: 7, background: "#060e1a", border: "1px solid #1a2535", color: form.projectId ? "#e2e8f0" : "#334155", fontSize: 12, fontFamily: "'Syne',sans-serif", outline: "none" }}
        >
          <option value="">— No project —</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Fld>

      {/* Attendees */}
      <Fld label="Attendees *">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {members.map((m, i) => {
            const sel = form.attendeeIds.includes(m.id);
            const isYou = m.id === currentUser?.id;
            return (
              <div key={m.id} onClick={() => !isYou && toggleAttendee(m.id)}
                style={{ display: "flex", alignItems: "center", gap: 7, padding: "5px 11px", borderRadius: 7, cursor: isYou ? "default" : "pointer", transition: "all .15s", background: sel ? "#052e1c" : "#1a2535", border: `1px solid ${sel ? "#34d399" : "#1e293b"}`, opacity: isYou ? 0.7 : 1 }}>
                <Av init={m.avatar} size={20} color={TC[i % TC.length]} />
                <span style={{ fontSize: 11, color: sel ? "#34d399" : "#64748b", fontFamily: "'Syne',sans-serif" }}>
                  {m.name}{isYou ? " (you)" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </Fld>

      {/* Summary */}
      {form.title && form.date && form.startTime && form.endTime && (
        <div style={{ padding: "12px 14px", borderRadius: 8, background: "#052e1c", border: "1px solid #34d39922", marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: "#34d399", fontFamily: "'JetBrains Mono',monospace", marginBottom: 4 }}>MEETING SUMMARY</div>
          <div style={{ fontSize: 12, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", fontWeight: 700 }}>{form.title}</div>
          <div style={{ fontSize: 10, color: "#64748b", fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>
            {new Date(form.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            {" · "}{fmt12(form.startTime)} – {fmt12(form.endTime)}
            {" · "}{form.attendeeIds.length} attendee{form.attendeeIds.length !== 1 ? "s" : ""}
            {googleConnected && " · 🎥 Meet link will be generated"}
          </div>
        </div>
      )}

      {error && (
        <div style={{ padding: "9px 13px", borderRadius: 7, background: "#2d0a0a", border: "1px solid #f8717133", marginBottom: 14 }}>
          <span style={{ fontSize: 11, color: "#f87171", fontFamily: "'JetBrains Mono',monospace" }}>⚠ {error}</span>
        </div>
      )}

      <div style={{ display: "flex", gap: 9, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="secondary" onClick={onClose} />
        <Btn
          ch={loading ? "Scheduling…" : googleConnected ? "🎥 Schedule + Create Meet Link" : "Schedule Meeting"}
          onClick={handleSave}
        />
      </div>
    </div>
  );
};

export default MeetingForm;
