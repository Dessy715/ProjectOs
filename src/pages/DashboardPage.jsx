import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { STATUS, PRIORITY, TC, PC } from "../constants";
import { dl, pct, spnt, fmtM } from "../utils";
import { Card, SL, SBadge, PBar } from "../components/ui";

const Tooltip_ = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0a1220", border: "1px solid #1a2535", borderRadius: 7, padding: "9px 13px" }}>
      <div style={{ fontSize: 10, color: "#64748b", fontFamily: "'JetBrains Mono',monospace", marginBottom: 3 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: 12, color: p.color || "#34d399", fontFamily: "'Syne',sans-serif", fontWeight: 700 }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
};

const DashboardPage = ({ projects, members }) => {
  const sDat  = Object.keys(STATUS).map(s => ({ name: s, count: projects.filter(p => p.status === s).length, color: STATUS[s].color }));
  const pDat  = Object.keys(PRIORITY).map(p => ({ name: p, value: projects.filter(x => x.priority === p).length }));
  const wDat  = members.map((m, i) => ({ name: m.name.split(" ")[0], projects: projects.filter(p => p.assignees.includes(m.id)).length, color: TC[i % TC.length] }));
  const bDat  = projects.filter(p => Number(p.budget) > 0).map(p => ({ name: p.name.length > 12 ? p.name.slice(0, 10) + "…" : p.name, budget: Number(p.budget), spent: spnt(p.expenses) }));

  const total = projects.length;
  const cN    = projects.filter(p => p.status === "Completed").length;
  const ipN   = projects.filter(p => p.status === "In Progress").length;
  const odN   = projects.filter(p => { const d = dl(p.endDate); return d !== null && d < 0 && p.status !== "Completed"; }).length;
  const avgP  = total === 0 ? 0 : Math.round(projects.reduce((s, p) => s + pct(p.tasks), 0) / total);
  const tB    = projects.reduce((s, p) => s + Number(p.budget || 0), 0);
  const tS    = projects.reduce((s, p) => s + spnt(p.expenses), 0);

  const kpis = [
    { l: "TOTAL PROJECTS", v: total,       c: "#818cf8", s: "All time" },
    { l: "IN PROGRESS",    v: ipN,         c: "#34d399", s: "Active now" },
    { l: "COMPLETED",      v: cN,          c: "#34d399", s: `${total > 0 ? Math.round(cN / total * 100) : 0}% of all` },
    { l: "OVERDUE",        v: odN,         c: odN > 0 ? "#f87171" : "#34d399", s: "Past due" },
    { l: "AVG COMPLETION", v: `${avgP}%`,  c: "#fbbf24", s: "Across projects" },
    { l: "TEAM SIZE",      v: members.length, c: "#38bdf8", s: "Members" },
    { l: "TOTAL BUDGET",   v: fmtM(tB),   c: "#e2e8f0", s: "All projects" },
    { l: "TOTAL SPENT",    v: fmtM(tS),   c: tS > tB ? "#f87171" : "#34d399", s: `${tB > 0 ? Math.round(tS / tB * 100) : 0}% utilized` },
  ];

  return (
    <div>
      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 11, marginBottom: 24 }}>
        {kpis.map(k => (
          <Card key={k.l} style={{ position: "relative", overflow: "hidden" }}>
            <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1.2, marginBottom: 7 }}>{k.l}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: k.c, fontFamily: "'Syne',sans-serif", lineHeight: 1 }}>{k.v}</div>
            <div style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace", marginTop: 5 }}>{k.s}</div>
            <div style={{ position: "absolute", top: -14, right: -14, width: 56, height: 56, borderRadius: "50%", background: k.c, opacity: .06 }} />
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 18 }}>
        <Card>
          <SL t="Projects by Status" />
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={sDat} barSize={22}>
              <CartesianGrid stroke="#1a2535" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 8, fill: "#475569", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 8, fill: "#475569", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} />
              <Tooltip content={<Tooltip_ />} />
              <Bar dataKey="count" name="Projects" radius={[4,4,0,0]}>
                {sDat.map((s, i) => <Cell key={i} fill={s.color} opacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SL t="Priority Breakdown" />
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <ResponsiveContainer width="55%" height={190}>
              <PieChart>
                <Pie data={pDat} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                  {pDat.map((_, i) => <Cell key={i} fill={PC[i % PC.length]} />)}
                </Pie>
                <Tooltip content={<Tooltip_ />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {pDat.map((d, i) => (
                <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: PC[i % PC.length] }} />
                  <span style={{ fontSize: 10, color: "#64748b", fontFamily: "'JetBrains Mono',monospace" }}>{d.name}</span>
                  <span style={{ fontSize: 10, color: "#e2e8f0", fontFamily: "'JetBrains Mono',monospace", marginLeft: "auto" }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <SL t="Team Workload" />
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={wDat} layout="vertical" barSize={14}>
              <CartesianGrid stroke="#1a2535" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 8, fill: "#475569", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 9, fill: "#64748b", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} width={55} />
              <Tooltip content={<Tooltip_ />} />
              <Bar dataKey="projects" name="Projects" radius={[0,4,4,0]}>
                {wDat.map((d, i) => <Cell key={i} fill={d.color} opacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SL t="Budget vs Spent" />
          {bDat.length === 0
            ? <p style={{ color: "#334155", fontSize: 11, textAlign: "center", padding: 55 }}>No budget data</p>
            : (
              <ResponsiveContainer width="100%" height={170}>
                <BarChart data={bDat} barSize={11}>
                  <CartesianGrid stroke="#1a2535" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 8, fill: "#475569", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 8, fill: "#475569", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} tickFormatter={v => `$${v >= 1000 ? (v / 1000).toFixed(0) + "k" : v}`} />
                  <Tooltip content={<Tooltip_ />} formatter={v => `$${v.toLocaleString()}`} />
                  <Bar dataKey="budget" name="Budget" fill="#818cf8" opacity={0.6} radius={[4,4,0,0]} />
                  <Bar dataKey="spent"  name="Spent"  fill="#34d399" opacity={0.9} radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
        </Card>
      </div>

      {/* Project Health */}
      <Card>
        <SL t="Project Health" />
        {projects.map(p => {
          const pc = pct(p.tasks);
          const d  = dl(p.endDate);
          const bN = Number(p.budget || 0);
          const sN = spnt(p.expenses);
          const ov = d !== null && d < 0 && p.status !== "Completed";
          return (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 13px", background: "#0d1525", borderRadius: 7, border: `1px solid ${ov ? "#f8717122" : "#1a2535"}`, marginBottom: 6 }}>
              <div style={{ width: 3, height: 30, borderRadius: 2, background: STATUS[p.status]?.color || "#64748b" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                <div style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono',monospace" }}>
                  {p.assignees.length} members{bN > 0 ? ` · $${sN.toLocaleString()} / $${bN.toLocaleString()}` : ""}
                </div>
              </div>
              <div style={{ width: 110 }}><PBar val={pc} color={STATUS[p.status]?.color || "#34d399"} /></div>
              <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono',monospace", width: 55, textAlign: "right", color: d === null ? "#475569" : ov ? "#f87171" : d < 7 ? "#fbbf24" : "#64748b" }}>
                {d === null ? "—" : ov ? `${Math.abs(d)}d over` : `${d}d`}
              </span>
              <SBadge s={p.status} />
            </div>
          );
        })}
      </Card>
    </div>
  );
};

export default DashboardPage;
