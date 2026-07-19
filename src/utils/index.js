export const uid  = () => Math.random().toString(36).slice(2, 9);
export const now  = () => new Date().toISOString();
export const td   = () => new Date().toISOString().split("T")[0];

export const fmt  = d => d ? new Date(d).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }) : "—";
export const fmtS = d => d ? new Date(d).toLocaleDateString("en-US", { month:"short", day:"numeric" }) : "—";
export const fmtT = d => d ? new Date(d).toLocaleString("en-US",    { month:"short", day:"numeric", hour:"numeric", minute:"2-digit" }) : "—";

// Format a "HH:mm" time string as a 12-hour clock (e.g. "9:00 AM").
export const fmt12 = t => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${((h % 12) || 12)}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

export const dl   = end => end ? Math.ceil((new Date(end) - new Date()) / 86400000) : null;
export const pct  = (t = []) => t.length === 0 ? 0 : Math.round(t.filter(x => x.done).length / t.length * 100);
export const spnt = (e = []) => e.reduce((s, x) => s + (Number(x.amount) || 0), 0);
export const fmtM = n => n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n}`;

export const isOverdue = p => {
  const d = dl(p.endDate);
  return d !== null && d < 0 && p.status !== "Completed";
};

export const parseTags = tags =>
  (typeof tags === "string" ? tags.split(",") : tags || []).filter(Boolean);

export const toggleInArray = (arr = [], value) =>
  arr.includes(value) ? arr.filter(x => x !== value) : [...arr, value];
