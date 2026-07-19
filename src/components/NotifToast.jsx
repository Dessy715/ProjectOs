import { useEffect, useState } from "react";

const TYPE_COLOR = {
  assigned:      "#34d399",
  removed:       "#f87171",
  comment:       "#f472b6",
  task_done:     "#fbbf24",
  status_change: "#38bdf8",
  deadline:      "#fb923c",
  member_added:  "#818cf8",
  error:         "#f87171",
  default:       "#64748b",
};

const TYPE_ICON = {
  assigned:      "◈",
  removed:       "✕",
  comment:       "💬",
  task_done:     "☑",
  status_change: "⟳",
  deadline:      "⚑",
  member_added:  "👤",
  error:         "⚠",
  default:       "🔔",
};

/**
 * Animated toast that appears in the bottom-right corner for 5 seconds.
 * props: { toast: { title, message, type }, onClose }
 */
const NotifToast = ({ toast, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Animate in
    requestAnimationFrame(() => setVisible(true));
    const t = setTimeout(() => { setVisible(false); setTimeout(onClose, 300); }, 5000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;

  const color = TYPE_COLOR[toast.type] || TYPE_COLOR.default;
  const icon  = TYPE_ICON[toast.type]  || TYPE_ICON.default;

  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 500,
      width: 320, background: "#0a1220",
      border: `1px solid ${color}40`,
      borderLeft: `3px solid ${color}`,
      borderRadius: 12, padding: "14px 16px",
      boxShadow: `0 16px 60px rgba(0,0,0,.7), 0 0 0 1px ${color}10`,
      display: "flex", gap: 12, alignItems: "flex-start",
      transform: visible ? "translateY(0)" : "translateY(20px)",
      opacity: visible ? 1 : 0,
      transition: "transform .3s ease, opacity .3s ease",
    }}>
      {/* Progress bar */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, height: 2, borderRadius: "0 0 0 12px",
        background: color, width: "100%",
        animation: "shrink 5s linear forwards",
      }} />
      <style>{`@keyframes shrink { from{width:100%} to{width:0%} }`}</style>

      {/* Icon */}
      <div style={{
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        background: `${color}18`, border: `1px solid ${color}30`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
      }}>
        {icon}
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", marginBottom: 3 }}>
          {toast.title}
        </div>
        <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Syne',sans-serif", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
          {toast.message}
        </div>
      </div>

      {/* Close */}
      <button onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
        style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", fontSize: 14, lineHeight: 1, flexShrink: 0 }}
        onMouseEnter={e => e.currentTarget.style.color = "#94a3b8"}
        onMouseLeave={e => e.currentTarget.style.color = "#334155"}>
        ✕
      </button>
    </div>
  );
};

export default NotifToast;
