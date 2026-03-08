import { useState, useRef, useEffect } from "react";

/* ── Notification type config ───────────────────────────────── */
const TYPE = {
  assigned:      { icon: "◈", color: "#34d399", label: "Assigned"        },
  removed:       { icon: "✕", color: "#f87171", label: "Removed"         },
  comment:       { icon: "💬", color: "#f472b6", label: "Comment"         },
  task_done:     { icon: "☑", color: "#fbbf24", label: "Task Completed"  },
  status_change: { icon: "⟳", color: "#38bdf8", label: "Status Update"   },
  deadline:      { icon: "⚑", color: "#fb923c", label: "Deadline"        },
  member_added:  { icon: "👤", color: "#818cf8", label: "Team Update"     },
  default:       { icon: "●", color: "#64748b", label: "Notification"    },
};

const fmtAge = ts => {
  if (!ts) return "";
  const diff = (Date.now() - new Date(ts)) / 1000;
  if (diff < 60)   return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

/* ── Single notification row ────────────────────────────────── */
const NotifRow = ({ n, onRead }) => {
  const cfg = TYPE[n.type] || TYPE.default;
  return (
    <div
      onClick={() => !n.read && onRead(n.id)}
      style={{
        display: "flex", gap: 11, padding: "12px 16px",
        background: n.read ? "transparent" : "#060e1a",
        borderLeft: `2px solid ${n.read ? "transparent" : cfg.color}`,
        cursor: n.read ? "default" : "pointer",
        transition: "background .15s",
      }}
      onMouseEnter={e => { e.currentTarget.style.background = "#0d1525"; }}
      onMouseLeave={e => { e.currentTarget.style.background = n.read ? "transparent" : "#060e1a"; }}
    >
      {/* Icon */}
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        background: `${cfg.color}18`, border: `1px solid ${cfg.color}30`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
      }}>
        {cfg.icon}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: n.read ? "#475569" : "#e2e8f0", fontFamily: "'Syne',sans-serif", marginBottom: 2 }}>
          {n.title}
        </div>
        <div style={{ fontSize: 10, color: "#475569", fontFamily: "'Syne',sans-serif", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
          {n.message}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 4, alignItems: "center" }}>
          <span style={{ fontSize: 8, color: cfg.color, fontFamily: "'JetBrains Mono',monospace", background: `${cfg.color}15`, padding: "1px 6px", borderRadius: 3 }}>
            {cfg.label}
          </span>
          <span style={{ fontSize: 8, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>
            {fmtAge(n.timestamp)}
          </span>
          {n.projectName && (
            <span style={{ fontSize: 8, color: "#334155", fontFamily: "'JetBrains Mono',monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              · {n.projectName}
            </span>
          )}
        </div>
      </div>

      {/* Unread dot */}
      {!n.read && (
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: cfg.color, flexShrink: 0, marginTop: 4, boxShadow: `0 0 6px ${cfg.color}` }} />
      )}
    </div>
  );
};

/* ── Bell button ────────────────────────────────────────────── */
const NotificationBell = ({ notifications, unread, onMarkRead, onMarkAllRead }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const shown = notifications.slice(0, 30);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      {/* Bell button */}
      <button
        onClick={() => setOpen(o => !o)}
        title="Notifications"
        style={{
          position: "relative", width: 34, height: 34, borderRadius: 8,
          background: open ? "#0d1f14" : "transparent",
          border: `1px solid ${open ? "#34d39944" : "#1a2535"}`,
          color: open ? "#34d399" : "#475569",
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 15, transition: "all .15s",
        }}
        onMouseEnter={e => { if (!open) { e.currentTarget.style.background = "#0d1525"; e.currentTarget.style.color = "#94a3b8"; } }}
        onMouseLeave={e => { if (!open) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#475569"; } }}
      >
        🔔
        {unread > 0 && (
          <span style={{
            position: "absolute", top: -4, right: -4,
            minWidth: 16, height: 16, borderRadius: 8,
            background: "#f43f5e", color: "#fff",
            fontSize: 8, fontWeight: 900, fontFamily: "'JetBrains Mono',monospace",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "0 4px", border: "2px solid #060e1a",
            animation: "pulse 2s ease infinite",
          }}>
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 10px)", right: 0,
          width: 360, maxHeight: 500,
          background: "#0a1220", border: "1px solid #1a2535",
          borderRadius: 14, boxShadow: "0 24px 80px rgba(0,0,0,.6)",
          zIndex: 200, overflow: "hidden",
          animation: "dropIn .15s ease",
        }}>
          <style>{`
            @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:.6} }
            @keyframes dropIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
          `}</style>

          {/* Header */}
          <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid #1a2535", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <span style={{ fontSize: 13, fontWeight: 800, color: "#e2e8f0", fontFamily: "'Syne',sans-serif" }}>Notifications</span>
              {unread > 0 && (
                <span style={{ marginLeft: 8, fontSize: 9, color: "#34d399", fontFamily: "'JetBrains Mono',monospace", background: "#34d39918", padding: "2px 7px", borderRadius: 10 }}>
                  {unread} new
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                onClick={onMarkAllRead}
                style={{ background: "none", border: "none", color: "#475569", fontSize: 9, fontFamily: "'JetBrains Mono',monospace", cursor: "pointer", letterSpacing: 0.5 }}
                onMouseEnter={e => e.currentTarget.style.color = "#34d399"}
                onMouseLeave={e => e.currentTarget.style.color = "#475569"}
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div style={{ overflowY: "auto", maxHeight: 400 }}>
            {shown.length === 0 ? (
              <div style={{ padding: "48px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>🔔</div>
                <div style={{ fontSize: 11, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>No notifications yet</div>
              </div>
            ) : (
              shown.map((n, i) => (
                <div key={n.id}>
                  <NotifRow n={n} onRead={onMarkRead} />
                  {i < shown.length - 1 && <div style={{ borderBottom: "1px solid #0e1e30" }} />}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 30 && (
            <div style={{ padding: "10px 16px", borderTop: "1px solid #1a2535", textAlign: "center" }}>
              <span style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>
                Showing 30 of {notifications.length} — older notifications not shown
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
