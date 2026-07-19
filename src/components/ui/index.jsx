import { STATUS, PRIORITY, TC } from "../../constants";

export const Av = ({ init, size = 32, color = "#1e3a5f" }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%", background: color,
    border: "2px solid #0d1525", display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: size * 0.33, fontWeight: 700,
    color: "#fff", flexShrink: 0, fontFamily: "'JetBrains Mono',monospace",
  }}>
    {init}
  </div>
);

// Overlapping row of member avatars (shown on cards/meetings).
export const AvStack = ({ members = [], size = 23, max = 4, gap = -7, color = () => "#1e3a5f" }) => (
  <div style={{ display: "flex" }}>
    {members.slice(0, max).map((m, i) => (
      <div key={m.id} style={{ marginLeft: i === 0 ? 0 : gap, zIndex: max - i }}>
        <Av init={m.avatar} size={size} color={color(m, i)} />
      </div>
    ))}
  </div>
);

export const Empty = ({ icon = "◈", text, size = 44, padding = 70 }) => (
  <div style={{ textAlign: "center", padding, color: "#1e293b" }}>
    <div style={{ fontSize: size, marginBottom: 10 }}>{icon}</div>
    <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11 }}>{text}</div>
  </div>
);

export const SBadge = ({ s }) => {
  const c = STATUS[s] || STATUS["Not Started"];
  return (
    <span style={{
      padding: "3px 10px", borderRadius: 20, background: c.bg, color: c.color,
      fontSize: 10, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace",
      border: `1px solid ${c.border}`, whiteSpace: "nowrap",
    }}>
      {s}
    </span>
  );
};

export const PBadge = ({ p }) => {
  const c = PRIORITY[p] || PRIORITY.Medium;
  return (
    <span style={{ color: c.color, fontSize: 10, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>
      {c.icon} {p}
    </span>
  );
};

export const Tag = ({ t }) => (
  <span style={{
    padding: "2px 7px", borderRadius: 4, background: "#1a2535", color: "#64748b",
    fontSize: 9, fontFamily: "'JetBrains Mono',monospace", border: "1px solid #1e293b",
  }}>
    {t}
  </span>
);

export const PBar = ({ val, color = "#34d399", h = 5 }) => (
  <div style={{ height: h, background: "#1a2535", borderRadius: h / 2, overflow: "hidden" }}>
    <div style={{
      height: "100%", width: `${val}%`,
      background: `linear-gradient(90deg,${color},${color}99)`,
      borderRadius: h / 2, transition: "width .5s",
    }} />
  </div>
);

export const RolePill = ({ role }) => {
  const c = { Admin: "#f43f5e", Manager: "#fbbf24", Member: "#34d399" }[role] || "#64748b";
  return (
    <span style={{
      padding: "2px 8px", borderRadius: 20, background: `${c}18`, color: c,
      fontSize: 9, fontFamily: "'JetBrains Mono',monospace", fontWeight: 700,
      border: `1px solid ${c}33`,
    }}>
      {role}
    </span>
  );
};

export const Card = ({ children, style: s = {} }) => (
  <div style={{ background: "#0a1220", border: "1px solid #1a2535", borderRadius: 14, padding: 20, ...s }}>
    {children}
  </div>
);

export const SL = ({ t }) => (
  <div style={{
    fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace",
    letterSpacing: 1.5, marginBottom: 10, textTransform: "uppercase",
  }}>
    {t}
  </div>
);

export const FIcon = ({ type }) => {
  const icons = { pdf: "📄", figma: "🎨", json: "{}", docx: "📝", png: "🖼", zip: "📦" };
  return <span>{icons[type] || "📎"}</span>;
};

export const Btn = ({ ch, onClick, v = "primary", style: s = {}, disabled = false }) => {
  const styles = {
    primary:   { background: "linear-gradient(135deg,#059669,#34d399)", color: "#fff" },
    secondary: { background: "#1a2535", color: "#94a3b8", border: "1px solid #1e293b" },
    danger:    { background: "#2d0a0a", color: "#f87171", border: "1px solid #f8717133" },
    ghost:     { background: "transparent", color: "#64748b" },
    outline:   { background: "transparent", color: "#34d399", border: "1px solid #34d39933" },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "7px 14px", borderRadius: 7, border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace",
        opacity: disabled ? 0.4 : 1, transition: "opacity .2s",
        ...styles[v], ...s,
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.opacity = "0.8"; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
    >
      {ch}
    </button>
  );
};

export const Inp = (p) => (
  <input
    {...p}
    style={{
      width: "100%", padding: "8px 11px", borderRadius: 7,
      background: "#0d1525", border: "1px solid #1e293b", color: "#e2e8f0",
      fontSize: 12, fontFamily: "'Syne',sans-serif", outline: "none",
      boxSizing: "border-box", ...p.style,
    }}
  />
);

export const Txta = (p) => (
  <textarea
    {...p}
    style={{
      width: "100%", padding: "8px 11px", borderRadius: 7,
      background: "#0d1525", border: "1px solid #1e293b", color: "#e2e8f0",
      fontSize: 12, fontFamily: "'Syne',sans-serif", outline: "none",
      resize: "vertical", minHeight: 70, boxSizing: "border-box", ...p.style,
    }}
  />
);

export const Sel = ({ value, onChange, children, style: s = {} }) => (
  <select
    value={value}
    onChange={onChange}
    style={{
      width: "100%", padding: "8px 11px", borderRadius: 7, background: "#0d1525",
      border: "1px solid #1e293b", color: "#e2e8f0", fontSize: 12,
      fontFamily: "'Syne',sans-serif", outline: "none", boxSizing: "border-box", ...s,
    }}
  >
    {children}
  </select>
);

export const Fld = ({ label, children }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{
      fontSize: 9, color: "#64748b", fontFamily: "'JetBrains Mono',monospace",
      letterSpacing: 1, marginBottom: 5, textTransform: "uppercase",
    }}>
      {label}
    </div>
    {children}
  </div>
);

export const Tabs = ({ tabs, active, onChange }) => (
  <div style={{ display: "flex", gap: 2, borderBottom: "1px solid #1e293b", marginBottom: 18 }}>
    {tabs.map(t => (
      <button
        key={t}
        onClick={() => onChange(t)}
        style={{
          padding: "7px 14px", border: "none", cursor: "pointer",
          fontFamily: "'JetBrains Mono',monospace", fontSize: 10, fontWeight: 600,
          background: "transparent",
          color: active === t ? "#34d399" : "#475569",
          borderBottom: active === t ? "2px solid #34d399" : "2px solid transparent",
          transition: "all .15s",
        }}
      >
        {t}
      </button>
    ))}
  </div>
);

export const Mdl = ({ title, onClose, children, wide = false, width }) => (
  <div
    style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,.78)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16,
    }}
    onClick={onClose}
  >
    <div
      onClick={e => e.stopPropagation()}
      style={{
        background: "#0a1220", border: "1px solid #1e293b", borderRadius: 16,
        width: "100%", maxWidth: width || (wide ? 760 : 540), maxHeight: "92vh", overflow: "auto",
        boxShadow: "0 32px 100px rgba(0,0,0,.6)",
      }}
    >
      <div style={{
        padding: "20px 26px", borderBottom: "1px solid #1e293b",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        position: "sticky", top: 0, background: "#0a1220", zIndex: 10,
      }}>
        <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 17, fontWeight: 800, color: "#e2e8f0" }}>
          {title}
        </span>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#475569", fontSize: 19, cursor: "pointer" }}>
          ✕
        </button>
      </div>
      <div style={{ padding: "22px 26px" }}>{children}</div>
    </div>
  </div>
);
