import { useState } from "react";
import { STATUS, TC } from "../constants";
import { td } from "../utils";
import { Card, Av } from "../components/ui";

const fmt12 = t => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${((h % 12) || 12)}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-US", {
  weekday: "short", month: "short", day: "numeric",
});

/* ── Single meeting card ─────────────────────────────────────── */
const MeetingCard = ({ meeting, members, onDelete, canDelete }) => {
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(meeting.meetLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const attendees = members.filter(m => (meeting.attendeeIds || []).includes(m.id));
  const isPast    = meeting.date < td();

  return (
    <div style={{
      background: "#0a1220", border: "1px solid #1a2535", borderRadius: 11,
      padding: "14px 16px", marginBottom: 10,
      borderLeft: `3px solid ${isPast ? "#334155" : "#34d399"}`,
      opacity: isPast ? 0.65 : 1,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", marginBottom: 3 }}>
            {meeting.title}
          </div>
          <div style={{ fontSize: 10, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>
            {fmtDate(meeting.date)} · {fmt12(meeting.startTime)} – {fmt12(meeting.endTime)}
          </div>
        </div>
        {canDelete && (
          <button onClick={() => onDelete(meeting.id)}
            style={{ background: "none", border: "none", color: "#1e293b", cursor: "pointer", fontSize: 13 }}
            onMouseEnter={e => e.currentTarget.style.color = "#f87171"}
            onMouseLeave={e => e.currentTarget.style.color = "#1e293b"}>✕</button>
        )}
      </div>

      {meeting.description && (
        <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Syne',sans-serif", lineHeight: 1.5, marginBottom: 10 }}>
          {meeting.description}
        </div>
      )}

      {/* Attendees */}
      {attendees.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <div style={{ display: "flex" }}>
            {attendees.slice(0, 5).map((m, i) => (
              <div key={m.id} style={{ marginLeft: i === 0 ? 0 : -6, zIndex: 5 - i }}>
                <Av init={m.avatar} size={22} color={TC[i % TC.length]} />
              </div>
            ))}
          </div>
          <span style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>
            {attendees.length} attendee{attendees.length !== 1 ? "s" : ""}
            {attendees.length > 5 && ` (+${attendees.length - 5})`}
          </span>
        </div>
      )}

      {/* Meet link */}
      {meeting.meetLink ? (
        <div style={{ display: "flex", gap: 7 }}>
          <a href={meeting.meetLink} target="_blank" rel="noopener noreferrer"
            style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "8px 12px", borderRadius: 7, background: "linear-gradient(135deg,#059669,#34d399)", color: "#060e1a", fontSize: 11, fontWeight: 800, fontFamily: "'JetBrains Mono',monospace", textDecoration: "none", letterSpacing: 0.5 }}>
            🎥 Join Meet
          </a>
          <button onClick={copyLink}
            title="Copy link"
            style={{ padding: "8px 12px", borderRadius: 7, background: "#0d1525", border: "1px solid #1a2535", color: copied ? "#34d399" : "#475569", fontSize: 11, fontFamily: "'JetBrains Mono',monospace", cursor: "pointer", transition: "all .15s" }}>
            {copied ? "✓ Copied" : "Copy link"}
          </button>
        </div>
      ) : (
        <div style={{ padding: "7px 11px", borderRadius: 7, background: "#1a2535", fontSize: 10, color: "#334155", fontFamily: "'JetBrains Mono',monospace", textAlign: "center" }}>
          No Meet link — sign in with Google to generate one
        </div>
      )}

      {meeting.projectName && (
        <div style={{ marginTop: 8, fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>
          📌 {meeting.projectName}
        </div>
      )}
    </div>
  );
};

/* ── Calendar Page ───────────────────────────────────────────── */
const CalendarPage = ({ projects, meetings = [], members, currentUser, onSchedule, onDeleteMeeting }) => {
  const [vd,       setVd]       = useState(new Date());
  const [selDate,  setSelDate]  = useState(null);

  const yr     = vd.getFullYear();
  const mo     = vd.getMonth();
  const fDay   = new Date(yr, mo, 1).getDay();
  const dim    = new Date(yr, mo + 1, 0).getDate();
  const todS   = td();
  const moName = vd.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const ds = d => `${yr}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const getDay = d => {
    const date = ds(d);
    return {
      projects: projects.filter(p => p.endDate === date || p.startDate === date),
      meetings: meetings.filter(m => m.date === date),
    };
  };

  // Upcoming meetings (next 30 days, sorted)
  const upcoming = meetings
    .filter(m => m.date >= todS)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    .slice(0, 10);

  const selectedMeetings = selDate ? meetings.filter(m => m.date === selDate) : [];
  const selectedProjects = selDate ? projects.filter(p => p.endDate === selDate || p.startDate === selDate) : [];

  const cells = [];
  for (let i = 0; i < fDay; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(d);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 18, alignItems: "start" }}>

      {/* ── Left: calendar grid ── */}
      <div>
        <Card>
          {/* Nav */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <button onClick={() => setVd(new Date(yr, mo - 1, 1))}
              style={{ background: "#1a2535", border: "1px solid #1e293b", color: "#64748b", borderRadius: 7, padding: "5px 13px", cursor: "pointer", fontSize: 13 }}>←</button>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 17, fontWeight: 800, color: "#e2e8f0" }}>{moName}</span>
            <button onClick={() => setVd(new Date(yr, mo + 1, 1))}
              style={{ background: "#1a2535", border: "1px solid #1e293b", color: "#64748b", borderRadius: 7, padding: "5px 13px", cursor: "pointer", fontSize: 13 }}>→</button>
          </div>

          {/* Day headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, marginBottom: 3 }}>
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
              <div key={d} style={{ textAlign: "center", fontSize: 8, color: "#334155", fontFamily: "'JetBrains Mono',monospace", padding: "5px 0", letterSpacing: 1 }}>{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;
              const date    = ds(day);
              const { projects: dp, meetings: dm } = getDay(day);
              const isT     = date === todS;
              const isSel   = date === selDate;
              const hasMeet = dm.length > 0;

              return (
                <div key={i}
                  onClick={() => setSelDate(date === selDate ? null : date)}
                  style={{
                    minHeight: 72, padding: "5px 7px", borderRadius: 7, cursor: "pointer",
                    border: `1px solid ${isSel ? "#34d399" : "#1a2535"}`,
                    background: isSel ? "#052e1c" : isT ? "#0d1f14" : "#0d1525",
                    transition: "all .15s",
                  }}
                  onMouseEnter={e => { if (!isSel) e.currentTarget.style.borderColor = "#34d39944"; }}
                  onMouseLeave={e => { if (!isSel) e.currentTarget.style.borderColor = "#1a2535"; }}>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                    <span style={{ fontSize: 10, fontWeight: isT ? 800 : 400, color: isT ? "#34d399" : "#475569", fontFamily: "'JetBrains Mono',monospace" }}>{day}</span>
                    {hasMeet && <span style={{ fontSize: 8 }}>🎥</span>}
                  </div>

                  {/* Project chips */}
                  {dp.slice(0, 1).map(p => {
                    const isDue = p.endDate === date;
                    const col   = STATUS[p.status]?.color || "#64748b";
                    return (
                      <div key={p.id} style={{ fontSize: 7, color: col, fontFamily: "'JetBrains Mono',monospace", background: `${col}15`, borderRadius: 3, padding: "1px 4px", border: `1px solid ${col}22`, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 2 }}>
                        {isDue ? "⚑ " : "▶ "}{p.name}
                      </div>
                    );
                  })}

                  {/* Meeting chips */}
                  {dm.slice(0, 1).map(m => (
                    <div key={m.id} style={{ fontSize: 7, color: "#818cf8", fontFamily: "'JetBrains Mono',monospace", background: "#818cf818", borderRadius: 3, padding: "1px 4px", border: "1px solid #818cf822", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 2 }}>
                      🎥 {m.title}
                    </div>
                  ))}

                  {(dp.length + dm.length) > 2 && (
                    <div style={{ fontSize: 7, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>
                      +{(dp.length + dm.length) - 2} more
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Day detail panel */}
        {selDate && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>{fmtDate(selDate)}</span>
              <button onClick={() => onSchedule(selDate)}
                style={{ padding: "6px 13px", borderRadius: 7, background: "linear-gradient(135deg,#059669,#34d399)", color: "#060e1a", border: "none", cursor: "pointer", fontSize: 9, fontWeight: 800, fontFamily: "'JetBrains Mono',monospace" }}>
                🎥 Schedule Meeting
              </button>
            </div>

            {selectedMeetings.map(m => (
              <MeetingCard key={m.id} meeting={m} members={members}
                onDelete={onDeleteMeeting}
                canDelete={currentUser?.id === m.organizerId} />
            ))}

            {selectedProjects.map(p => {
              const isDue = p.endDate === selDate;
              const col = STATUS[p.status]?.color || "#64748b";
              return (
                <div key={p.id} style={{ background: "#0a1220", border: `1px solid ${col}33`, borderLeft: `3px solid ${col}`, borderRadius: 9, padding: "11px 14px", marginBottom: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>{p.name}</div>
                  <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>
                    {isDue ? "⚑ Due today" : "▶ Starts today"} · {p.status}
                  </div>
                </div>
              );
            })}

            {selectedMeetings.length === 0 && selectedProjects.length === 0 && (
              <div style={{ textAlign: "center", padding: "30px 0", color: "#334155", fontSize: 11, fontFamily: "'JetBrains Mono',monospace" }}>
                Nothing scheduled. Click "Schedule Meeting" to add one.
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Right: upcoming + schedule button ── */}
      <div>
        <button onClick={() => onSchedule(null)}
          style={{ width: "100%", padding: "11px", borderRadius: 9, border: "none", background: "linear-gradient(135deg,#059669,#34d399)", color: "#060e1a", fontSize: 11, fontWeight: 800, fontFamily: "'JetBrains Mono',monospace", cursor: "pointer", marginBottom: 16, letterSpacing: 0.5 }}>
          🎥 Schedule a Meeting
        </button>

        <Card>
          <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1.5, marginBottom: 14 }}>
            UPCOMING MEETINGS
          </div>

          {upcoming.length === 0 ? (
            <div style={{ textAlign: "center", padding: "28px 0", color: "#1e293b" }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>🗓</div>
              <div style={{ fontSize: 10, fontFamily: "'JetBrains Mono',monospace" }}>No upcoming meetings</div>
            </div>
          ) : (
            upcoming.map(m => (
              <MeetingCard key={m.id} meeting={m} members={members}
                onDelete={onDeleteMeeting}
                canDelete={currentUser?.id === m.organizerId} />
            ))
          )}
        </Card>
      </div>
    </div>
  );
};

export default CalendarPage;
