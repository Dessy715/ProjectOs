import { useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid
} from "recharts";

const ROLES = { ADMIN: "Admin", MANAGER: "Manager", MEMBER: "Member" };
const CAN = {
  createProject:[ROLES.ADMIN,ROLES.MANAGER], editProject:[ROLES.ADMIN,ROLES.MANAGER],
  deleteProject:[ROLES.ADMIN], manageMembers:[ROLES.ADMIN], changeRoles:[ROLES.ADMIN],
  addComment:[ROLES.ADMIN,ROLES.MANAGER,ROLES.MEMBER], attachFile:[ROLES.ADMIN,ROLES.MANAGER],
  addExpense:[ROLES.ADMIN,ROLES.MANAGER], markTask:[ROLES.ADMIN,ROLES.MANAGER,ROLES.MEMBER],
};
const can = (role, action) => CAN[action]?.includes(role);
const STATUS = {
  "Not Started":{color:"#94a3b8",bg:"#1a2535",border:"#94a3b822"},
  "In Progress":{color:"#34d399",bg:"#052e1c",border:"#34d39922"},
  "On Hold":{color:"#fbbf24",bg:"#2d1f02",border:"#fbbf2422"},
  "Completed":{color:"#818cf8",bg:"#1e1b4b",border:"#818cf822"},
  "Overdue":{color:"#f87171",bg:"#2d0a0a",border:"#f8717122"},
};
const PRIORITY = {
  Low:{color:"#64748b",icon:"▽"}, Medium:{color:"#fbbf24",icon:"◇"},
  High:{color:"#fb923c",icon:"△"}, Critical:{color:"#f43f5e",icon:"★"},
};
const TC = ["#34d399","#818cf8","#38bdf8","#fbbf24","#f472b6","#fb923c","#a3e635","#e879f9"];
const PC = ["#64748b","#34d399","#fbbf24","#818cf8","#f87171"];
const uid = () => Math.random().toString(36).slice(2,9);
const now = () => new Date().toISOString();
const td = () => new Date().toISOString().split("T")[0];
const fmt = d => d?new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"—";
const fmtS = d => d?new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric"}):"—";
const fmtT = d => d?new Date(d).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}):"—";
const dl = end => end?Math.ceil((new Date(end)-new Date())/86400000):null;
const pct = (t=[]) => t.length===0?0:Math.round(t.filter(x=>x.done).length/t.length*100);
const spnt = (e=[]) => e.reduce((s,x)=>s+(Number(x.amount)||0),0);
const fmtM = n => n>=1000?`$${(n/1000).toFixed(1)}k`:`$${n}`;

const SEED = {
  members:[
    {id:"m1",name:"Desmond Asimah",role:ROLES.ADMIN,avatar:"AR",jobTitle:"Lead Designer"},
    {id:"m2",name:"Emmanuel Asante",role:ROLES.MANAGER,avatar:"SC",jobTitle:"Full-Stack Dev"},
    {id:"m3",name:"Ken Kofi Gyasi",role:ROLES.MANAGER,avatar:"JP",jobTitle:"DevOps Engineer"},
    {id:"m4",name:"Daniel David",role:ROLES.MEMBER,avatar:"ML",jobTitle:"Data Analyst"},
    {id:"m5",name:"Emmanuel Rohi Abban",role:ROLES.MEMBER,avatar:"CB",jobTitle:"QA Engineer"},
  ],
  projects:[
    {id:"p1",name:"Website Redesign",description:"Complete overhaul with new brand identity and improved UX.",
     status:"In Progress",priority:"High",startDate:"2026-01-15",endDate:"2026-04-30",
     assignees:["m1","m2"],budget:15000,
     tasks:[{id:"t1",text:"Wireframes & IA",done:true},{id:"t2",text:"Design mockups",done:true},
            {id:"t3",text:"Component library",done:true},{id:"t4",text:"Frontend build",done:false},
            {id:"t5",text:"CMS integration",done:false},{id:"t6",text:"QA & Launch",done:false}],
     tags:["Design","Frontend"],
     expenses:[{id:"e1",name:"Design tools",amount:500,date:"2026-01-20",addedBy:"Desmond Asimah"},
               {id:"e2",name:"Contractor hours",amount:3200,date:"2026-02-10",addedBy:"Sam Chen"},
               {id:"e3",name:"Stock assets",amount:280,date:"2026-02-18",addedBy:"Desmond Asimah"}],
     files:[{id:"f1",name:"brand-guidelines.pdf",size:"2.4 MB",type:"pdf",uploadedBy:"Desmond Asimah",date:"2026-01-22"},
            {id:"f2",name:"wireframes-v3.fig",size:"8.1 MB",type:"figma",uploadedBy:"Desmond Asimah",date:"2026-02-05"}],
     comments:[{id:"c1",authorId:"m1",text:"Wireframes approved. Moving to high-fidelity design.",date:"2026-02-01T10:30:00Z"},
               {id:"c2",authorId:"m2",text:"Component library live. Starting integration next sprint.",date:"2026-02-14T14:15:00Z"}]},
    {id:"p2",name:"Mobile App — Customer Portal",description:"iOS and Android app for customers to manage accounts and orders.",
     status:"In Progress",priority:"Critical",startDate:"2026-02-01",endDate:"2026-05-15",
     assignees:["m2","m3","m5"],budget:32000,
     tasks:[{id:"t7",text:"App architecture",done:true},{id:"t8",text:"Core UI screens",done:true},
            {id:"t9",text:"Auth & security",done:true},{id:"t10",text:"API integration",done:true},
            {id:"t11",text:"Push notifications",done:false},{id:"t12",text:"Beta testing",done:false},
            {id:"t13",text:"App store submission",done:false}],
     tags:["Mobile","Backend","iOS"],
     expenses:[{id:"e4",name:"Apple dev account",amount:99,date:"2026-02-03",addedBy:"Jordan Park"},
               {id:"e5",name:"Testing devices",amount:1800,date:"2026-02-10",addedBy:"Jordan Park"},
               {id:"e6",name:"Backend infra",amount:4200,date:"2026-03-01",addedBy:"Sam Chen"}],
     files:[{id:"f3",name:"mobile-specs.pdf",size:"1.8 MB",type:"pdf",uploadedBy:"Sam Chen",date:"2026-02-06"}],
     comments:[{id:"c3",authorId:"m3",text:"Infra provisioned on AWS. CI/CD pipeline is green.",date:"2026-02-12T09:00:00Z"},
               {id:"c4",authorId:"m5",text:"Beginning regression test suite. Targeting 80%+ coverage.",date:"2026-03-01T11:45:00Z"}]},
    {id:"p3",name:"Analytics Dashboard",description:"Internal BI dashboard for sales and operations teams.",
     status:"Not Started",priority:"Medium",startDate:"2026-04-01",endDate:"2026-07-01",
     assignees:["m1","m4"],budget:9500,
     tasks:[{id:"t14",text:"Requirements gathering",done:false},{id:"t15",text:"Data pipeline",done:false},
            {id:"t16",text:"Dashboard design",done:false},{id:"t17",text:"Charts & widgets",done:false}],
     tags:["Data","Analytics"],expenses:[],files:[],
     comments:[{id:"c5",authorId:"m4",text:"Stakeholder interviews kicked off. Requirements doc by end of month.",date:"2026-03-15T10:00:00Z"}]},
    {id:"p4",name:"Security Audit & Compliance",description:"Annual pen testing, SOC2 gap analysis, and remediation.",
     status:"Completed",priority:"High",startDate:"2025-11-01",endDate:"2026-02-28",
     assignees:["m3","m5"],budget:12000,
     tasks:[{id:"t19",text:"Scope definition",done:true},{id:"t20",text:"External pen test",done:true},
            {id:"t21",text:"Internal audit",done:true},{id:"t22",text:"Gap analysis",done:true},
            {id:"t23",text:"Remediation",done:true}],
     tags:["Security","Compliance"],
     expenses:[{id:"e7",name:"External auditor",amount:8500,date:"2025-11-15",addedBy:"Jordan Park"},
               {id:"e8",name:"Compliance tooling",amount:1200,date:"2025-12-01",addedBy:"Jordan Park"}],
     files:[{id:"f5",name:"pentest-report.pdf",size:"5.2 MB",type:"pdf",uploadedBy:"Jordan Park",date:"2026-01-10"}],
     comments:[{id:"c6",authorId:"m3",text:"Final report delivered. All critical findings remediated.",date:"2026-02-28T16:00:00Z"}]},
    {id:"p5",name:"Customer Onboarding Revamp",description:"Redesign onboarding flow to reduce time-to-value.",
     status:"On Hold",priority:"Medium",startDate:"2026-03-01",endDate:"2026-06-15",
     assignees:["m1","m4","m5"],budget:7000,
     tasks:[{id:"t24",text:"Current flow audit",done:true},{id:"t25",text:"User research",done:true},
            {id:"t26",text:"New flow design",done:false},{id:"t27",text:"A/B test setup",done:false},
            {id:"t28",text:"Rollout",done:false}],
     tags:["UX","Growth"],
     expenses:[{id:"e9",name:"Research incentives",amount:500,date:"2026-03-10",addedBy:"Morgan Liu"}],
     files:[{id:"f7",name:"user-research-report.pdf",size:"3.1 MB",type:"pdf",uploadedBy:"Morgan Liu",date:"2026-03-18"}],
     comments:[{id:"c7",authorId:"m4",text:"On hold pending budget reallocation decision from leadership.",date:"2026-03-20T13:30:00Z"}]},
  ],
  activities:[
    {id:"a1",type:"project_created",message:"Created project Website Redesign",actor:"Desmond Asimah",timestamp:"2026-01-15T08:00:00Z",projectId:"p1"},
    {id:"a2",type:"project_created",message:"Created project Mobile App",actor:"Sam Chen",timestamp:"2026-02-01T09:00:00Z",projectId:"p2"},
    {id:"a3",type:"comment",message:"Commented on Website Redesign",actor:"Sam Chen",timestamp:"2026-02-14T14:15:00Z",projectId:"p1"},
    {id:"a4",type:"file",message:"Uploaded api-contracts.json to Mobile App",actor:"Sam Chen",timestamp:"2026-02-20T10:00:00Z",projectId:"p2"},
    {id:"a5",type:"task",message:"Completed 'Auth & security' in Mobile App",actor:"Jordan Park",timestamp:"2026-02-25T15:30:00Z",projectId:"p2"},
    {id:"a6",type:"project_completed",message:"Marked Security Audit as Completed",actor:"Jordan Park",timestamp:"2026-02-28T16:00:00Z",projectId:"p4"},
  ],
};

const useStorage = (key, fallback) => {
  const [val,setVal] = useState(fallback);
  const [ready,setReady] = useState(false);
  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get(key);setVal(r?JSON.parse(r.value):fallback);}
      catch{setVal(fallback);}
      setReady(true);
    })();
  },[]);
  const save = async v=>{setVal(v);try{await window.storage.set(key,JSON.stringify(v));}catch{}};
  return [val,save,ready];
};

const Av=({init,size=32,color="#1e3a5f"})=>(
  <div style={{width:size,height:size,borderRadius:"50%",background:color,border:"2px solid #0d1525",
    display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.33,
    fontWeight:700,color:"#fff",flexShrink:0,fontFamily:"'JetBrains Mono',monospace"}}>{init}</div>
);
const SBadge=({s})=>{const c=STATUS[s]||STATUS["Not Started"];return(
  <span style={{padding:"3px 10px",borderRadius:20,background:c.bg,color:c.color,
    fontSize:10,fontWeight:600,fontFamily:"'JetBrains Mono',monospace",
    border:`1px solid ${c.border}`,whiteSpace:"nowrap"}}>{s}</span>);};
const PBadge=({p})=>{const c=PRIORITY[p]||PRIORITY.Medium;return(
  <span style={{color:c.color,fontSize:10,fontWeight:700,fontFamily:"'JetBrains Mono',monospace"}}>{c.icon} {p}</span>);};
const Tag=({t})=>(<span style={{padding:"2px 7px",borderRadius:4,background:"#1a2535",color:"#64748b",
  fontSize:9,fontFamily:"'JetBrains Mono',monospace",border:"1px solid #1e293b"}}>{t}</span>);
const PBar=({val,color="#34d399",h=5})=>(<div style={{height:h,background:"#1a2535",borderRadius:h/2,overflow:"hidden"}}>
  <div style={{height:"100%",width:`${val}%`,background:`linear-gradient(90deg,${color},${color}99)`,borderRadius:h/2,transition:"width .5s"}}/></div>);
const RolePill=({role})=>{const c={Admin:"#f43f5e",Manager:"#fbbf24",Member:"#34d399"}[role]||"#64748b";
  return <span style={{padding:"2px 8px",borderRadius:20,background:`${c}18`,color:c,
    fontSize:9,fontFamily:"'JetBrains Mono',monospace",fontWeight:700,border:`1px solid ${c}33`}}>{role}</span>;};
const Card=({children,style:s={}})=>(<div style={{background:"#0a1220",border:"1px solid #1a2535",borderRadius:14,padding:20,...s}}>{children}</div>);
const SL=({t})=>(<div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.5,marginBottom:10,textTransform:"uppercase"}}>{t}</div>);
const FIcon=({type})=>{const i={pdf:"📄",figma:"🎨",json:"{}",docx:"📝",png:"🖼",zip:"📦"};return <span>{i[type]||"📎"}</span>;};

const Btn=({ch,onClick,v="primary",style:s={},disabled=false})=>{
  const st={primary:{background:"linear-gradient(135deg,#059669,#34d399)",color:"#fff"},
    secondary:{background:"#1a2535",color:"#94a3b8",border:"1px solid #1e293b"},
    danger:{background:"#2d0a0a",color:"#f87171",border:"1px solid #f8717133"},
    ghost:{background:"transparent",color:"#64748b"},
    outline:{background:"transparent",color:"#34d399",border:"1px solid #34d39933"}};
  return(<button onClick={onClick} disabled={disabled}
    style={{padding:"7px 14px",borderRadius:7,border:"none",cursor:disabled?"not-allowed":"pointer",
      fontSize:11,fontWeight:700,fontFamily:"'JetBrains Mono',monospace",
      opacity:disabled?0.4:1,transition:"opacity .2s",...st[v],...s}}
    onMouseEnter={e=>{if(!disabled)e.currentTarget.style.opacity="0.8";}}
    onMouseLeave={e=>{e.currentTarget.style.opacity="1";}}>{ch}</button>);};

const Inp=(p)=>(<input {...p} style={{width:"100%",padding:"8px 11px",borderRadius:7,
  background:"#0d1525",border:"1px solid #1e293b",color:"#e2e8f0",fontSize:12,
  fontFamily:"'Syne',sans-serif",outline:"none",boxSizing:"border-box",...p.style}}/>);
const Txta=(p)=>(<textarea {...p} style={{width:"100%",padding:"8px 11px",borderRadius:7,
  background:"#0d1525",border:"1px solid #1e293b",color:"#e2e8f0",fontSize:12,
  fontFamily:"'Syne',sans-serif",outline:"none",resize:"vertical",minHeight:70,
  boxSizing:"border-box",...p.style}}/>);
const Sel=({value,onChange,children,style:s={}})=>(<select value={value} onChange={onChange}
  style={{width:"100%",padding:"8px 11px",borderRadius:7,background:"#0d1525",
    border:"1px solid #1e293b",color:"#e2e8f0",fontSize:12,fontFamily:"'Syne',sans-serif",
    outline:"none",boxSizing:"border-box",...s}}>{children}</select>);
const Fld=({label,children})=>(<div style={{marginBottom:14}}>
  <div style={{fontSize:9,color:"#64748b",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,marginBottom:5,textTransform:"uppercase"}}>{label}</div>
  {children}</div>);
const Tabs=({tabs,active,onChange})=>(<div style={{display:"flex",gap:2,borderBottom:"1px solid #1e293b",marginBottom:18}}>
  {tabs.map(t=>(<button key={t} onClick={()=>onChange(t)} style={{padding:"7px 14px",border:"none",cursor:"pointer",
    fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:600,background:"transparent",
    color:active===t?"#34d399":"#475569",borderBottom:active===t?"2px solid #34d399":"2px solid transparent",
    transition:"all .15s"}}>{t}</button>))}</div>);

const Mdl=({title,onClose,children,wide=false})=>(<div
  style={{position:"fixed",inset:0,background:"rgba(0,0,0,.78)",display:"flex",alignItems:"center",
    justifyContent:"center",zIndex:1000,padding:16}} onClick={onClose}>
  <div onClick={e=>e.stopPropagation()} style={{background:"#0a1220",border:"1px solid #1e293b",
    borderRadius:16,width:"100%",maxWidth:wide?760:540,maxHeight:"92vh",overflow:"auto",
    boxShadow:"0 32px 100px rgba(0,0,0,.6)"}}>
    <div style={{padding:"20px 26px",borderBottom:"1px solid #1e293b",display:"flex",
      justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:"#0a1220",zIndex:10}}>
      <span style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:800,color:"#e2e8f0"}}>{title}</span>
      <button onClick={onClose} style={{background:"none",border:"none",color:"#475569",fontSize:19,cursor:"pointer"}}>✕</button>
    </div>
    <div style={{padding:"22px 26px"}}>{children}</div>
  </div></div>);

const ProjectForm=({initial,members,onSave,onClose,currentUser})=>{
  const [form,setForm]=useState(initial||{name:"",description:"",status:"Not Started",priority:"Medium",
    startDate:td(),endDate:"",assignees:[],tasks:[],tags:"",budget:"",expenses:[],files:[],comments:[]});
  const [tt,setTt]=useState("");
  const f=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const tog=id=>setForm(p=>({...p,assignees:p.assignees.includes(id)?p.assignees.filter(x=>x!==id):[...p.assignees,id]}));
  const addT=()=>{if(!tt.trim())return;setForm(p=>({...p,tasks:[...p.tasks,{id:uid(),text:tt.trim(),done:false}]}));setTt("");};
  return(<div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
      <Fld label="Project Name *"><Inp value={form.name} onChange={f("name")} placeholder="e.g. Q3 Campaign"/></Fld>
      <Fld label="Budget ($)"><Inp type="number" value={form.budget} onChange={f("budget")} placeholder="15000"/></Fld>
      <div style={{gridColumn:"span 2"}}><Fld label="Description"><Txta value={form.description} onChange={f("description")} placeholder="What is this project about?" style={{minHeight:60}}/></Fld></div>
      <Fld label="Status"><Sel value={form.status} onChange={f("status")}>{Object.keys(STATUS).map(s=><option key={s}>{s}</option>)}</Sel></Fld>
      <Fld label="Priority"><Sel value={form.priority} onChange={f("priority")}>{Object.keys(PRIORITY).map(p=><option key={p}>{p}</option>)}</Sel></Fld>
      <Fld label="Start Date"><Inp type="date" value={form.startDate} onChange={f("startDate")}/></Fld>
      <Fld label="End Date"><Inp type="date" value={form.endDate} onChange={f("endDate")}/></Fld>
      <div style={{gridColumn:"span 2"}}><Fld label="Tags (comma-separated)"><Inp value={form.tags} onChange={f("tags")} placeholder="Design, Frontend, API"/></Fld></div>
    </div>
    <Fld label="Assign Members">
      <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
        {members.map((m,i)=>{const sel=form.assignees.includes(m.id);return(
          <div key={m.id} onClick={()=>tog(m.id)} style={{display:"flex",alignItems:"center",gap:7,
            padding:"5px 11px",borderRadius:7,cursor:"pointer",transition:"all .15s",
            background:sel?"#052e1c":"#1a2535",border:`1px solid ${sel?"#34d399":"#1e293b"}`}}>
            <Av init={m.avatar} size={20} color={TC[i%TC.length]}/>
            <span style={{fontSize:11,color:sel?"#34d399":"#64748b",fontFamily:"'Syne',sans-serif"}}>{m.name}</span>
          </div>);})}
      </div>
    </Fld>
    <Fld label="Tasks">
      <div style={{display:"flex",gap:7,marginBottom:7}}>
        <Inp value={tt} onChange={e=>setTt(e.target.value)} placeholder="Add a task…" onKeyDown={e=>e.key==="Enter"&&addT()}/>
        <Btn ch="Add" onClick={addT}/>
      </div>
      {form.tasks.map(t=>(<div key={t.id} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 11px",
        background:"#0d1525",borderRadius:6,border:"1px solid #1a2535",marginBottom:4}}>
        <span style={{flex:1,fontSize:11,color:"#94a3b8",fontFamily:"'Syne',sans-serif"}}>{t.text}</span>
        <button onClick={()=>setForm(p=>({...p,tasks:p.tasks.filter(x=>x.id!==t.id)}))}
          style={{background:"none",border:"none",color:"#334155",cursor:"pointer",fontSize:13}}>✕</button>
      </div>))}
    </Fld>
    <div style={{display:"flex",gap:9,justifyContent:"flex-end",paddingTop:6}}>
      <Btn ch="Cancel" v="secondary" onClick={onClose}/>
      <Btn ch="Save Project" onClick={()=>{if(!form.name.trim())return;onSave(form);}}/>
    </div>
  </div>);
};

const DetailMdl=({project:initP,members,onClose,onUpdate,onDelete,onEdit,currentUser,addAct})=>{
  const [p,setP]=useState(initP);
  const [tab,setTab]=useState("Overview");
  const [ct,setCt]=useState("");
  const [ef,setEf]=useState({name:"",amount:""});
  const [ff,setFf]=useState({name:"",size:"",type:"pdf"});
  const upd=u=>{setP(u);onUpdate(u);};
  const togTask=id=>{if(!can(currentUser.role,"markTask"))return;
    const u={...p,tasks:p.tasks.map(t=>t.id===id?{...t,done:!t.done}:t)};
    upd(u);addAct({type:"task",message:`Task updated in ${p.name}`,actor:currentUser.name,projectId:p.id});};
  const postComment=()=>{if(!ct.trim()||!can(currentUser.role,"addComment"))return;
    const c={id:uid(),authorId:currentUser.id,text:ct.trim(),date:now()};
    upd({...p,comments:[...p.comments,c]});
    addAct({type:"comment",message:`Commented on ${p.name}`,actor:currentUser.name,projectId:p.id});
    setCt("");};
  const addExp=()=>{if(!ef.name.trim()||!ef.amount||!can(currentUser.role,"addExpense"))return;
    upd({...p,expenses:[...p.expenses,{id:uid(),name:ef.name,amount:Number(ef.amount),date:td(),addedBy:currentUser.name}]});
    setEf({name:"",amount:""});};
  const delExp=id=>{if(!can(currentUser.role,"addExpense"))return;upd({...p,expenses:p.expenses.filter(e=>e.id!==id)});};
  const attFile=()=>{if(!ff.name.trim()||!can(currentUser.role,"attachFile"))return;
    upd({...p,files:[...p.files,{id:uid(),name:ff.name,size:ff.size||"—",type:ff.type,uploadedBy:currentUser.name,date:td()}]});
    addAct({type:"file",message:`Attached ${ff.name} to ${p.name}`,actor:currentUser.name,projectId:p.id});
    setFf({name:"",size:"",type:"pdf"});};
  const daysL=dl(p.endDate);const progress=pct(p.tasks);const ts=spnt(p.expenses);
  const bN=Number(p.budget)||0;const bPct=bN>0?Math.min(100,Math.round(ts/bN*100)):0;
  const am=members.filter(m=>p.assignees.includes(m.id));
  const tags=(typeof p.tags==="string"?p.tags.split(","):p.tags||[]).filter(Boolean);
  return(<Mdl title={p.name} onClose={onClose} wide>
    <Tabs tabs={["Overview","Tasks","Budget","Files","Comments"]} active={tab} onChange={setTab}/>
    {tab==="Overview"&&(<div>
      <div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:12}}><SBadge s={p.status}/><PBadge p={p.priority}/>{tags.map(t=><Tag key={t} t={t.trim()}/>)}</div>
      {p.description&&<p style={{color:"#64748b",fontSize:12,lineHeight:1.6,marginBottom:16,fontFamily:"'Syne',sans-serif"}}>{p.description}</p>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:9,marginBottom:16}}>
        {[["Start",fmt(p.startDate)],["Due",fmt(p.endDate)],
          ["Days Left",daysL===null?"—":daysL<0?`${Math.abs(daysL)}d over`:`${daysL}d`,daysL!==null&&daysL<0?"#f87171":daysL!==null&&daysL<7?"#fbbf24":"#34d399"]
        ].map(([l,v,c])=>(<div key={l} style={{background:"#0d1525",borderRadius:9,padding:"12px 14px",border:"1px solid #1a2535"}}>
          <div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace",marginBottom:3}}>{l.toUpperCase()}</div>
          <div style={{fontSize:14,fontWeight:800,color:c||"#e2e8f0",fontFamily:"'Syne',sans-serif"}}>{v}</div>
        </div>))}
      </div>
      <SL t="Progress"/><PBar val={progress} h={7}/><div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#64748b",fontFamily:"'JetBrains Mono',monospace",marginTop:4,marginBottom:16}}><span>{p.tasks.filter(t=>t.done).length}/{p.tasks.length} tasks</span><span>{progress}%</span></div>
      <SL t="Team"/>{am.map((m,i)=>(<div key={m.id} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 12px",background:"#0d1525",borderRadius:7,border:"1px solid #1a2535",marginBottom:6}}>
        <Av init={m.avatar} size={30} color={TC[i%TC.length]}/><div style={{flex:1}}><div style={{fontSize:12,fontWeight:700,color:"#e2e8f0",fontFamily:"'Syne',sans-serif"}}>{m.name}</div><div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>{m.jobTitle}</div></div><RolePill role={m.role}/>
      </div>))}
    </div>)}
    {tab==="Tasks"&&(<div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><div style={{flex:1}}><PBar val={progress} h={5}/></div><span style={{fontSize:10,color:"#64748b",fontFamily:"'JetBrains Mono',monospace",marginLeft:14,flexShrink:0}}>{progress}%</span></div>
      {p.tasks.length===0&&<p style={{color:"#334155",fontSize:12,textAlign:"center",padding:28}}>No tasks yet</p>}
      {p.tasks.map(t=>(<div key={t.id} onClick={()=>togTask(t.id)} style={{display:"flex",alignItems:"center",gap:11,padding:"9px 13px",background:"#0d1525",borderRadius:7,cursor:can(currentUser.role,"markTask")?"pointer":"default",border:`1px solid ${t.done?"#052e1c":"#1a2535"}`,marginBottom:5}}>
        <div style={{width:17,height:17,borderRadius:4,flexShrink:0,border:`2px solid ${t.done?"#34d399":"#334155"}`,background:t.done?"#34d399":"transparent",display:"flex",alignItems:"center",justifyContent:"center"}}>
          {t.done&&<span style={{color:"#0a1220",fontSize:9,fontWeight:900}}>✓</span>}
        </div>
        <span style={{fontSize:12,fontFamily:"'Syne',sans-serif",color:t.done?"#4b9966":"#94a3b8",textDecoration:t.done?"line-through":"none",flex:1}}>{t.text}</span>
      </div>))}
    </div>)}
    {tab==="Budget"&&(<div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:9,marginBottom:16}}>
        {[["Budget",fmtM(bN),"#e2e8f0"],["Spent",fmtM(ts),ts>bN?"#f87171":"#34d399"],["Remaining",fmtM(Math.max(0,bN-ts)),"#818cf8"]]
          .map(([l,v,c])=>(<div key={l} style={{background:"#0d1525",borderRadius:9,padding:"12px 14px",border:"1px solid #1a2535"}}>
            <div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace",marginBottom:3}}>{l.toUpperCase()}</div>
            <div style={{fontSize:17,fontWeight:800,color:c,fontFamily:"'Syne',sans-serif"}}>{v}</div>
          </div>))}
      </div>
      {bN>0&&<div style={{marginBottom:16}}><div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace",marginBottom:5}}><span>UTILIZATION</span><span>{bPct}%</span></div><PBar val={bPct} color={bPct>90?"#f87171":bPct>70?"#fbbf24":"#34d399"} h={7}/></div>}
      {can(currentUser.role,"addExpense")&&(<div style={{display:"flex",gap:7,marginBottom:14}}><Inp value={ef.name} onChange={e=>setEf(p=>({...p,name:e.target.value}))} placeholder="Expense name"/><Inp type="number" value={ef.amount} onChange={e=>setEf(p=>({...p,amount:e.target.value}))} placeholder="$" style={{width:90}}/><Btn ch="Add" onClick={addExp}/></div>)}
      {p.expenses.length===0&&<p style={{color:"#334155",fontSize:12,textAlign:"center",padding:18}}>No expenses logged</p>}
      {p.expenses.map(e=>(<div key={e.id} style={{display:"flex",alignItems:"center",gap:11,padding:"9px 13px",background:"#0d1525",borderRadius:7,border:"1px solid #1a2535",marginBottom:5}}>
        <div style={{flex:1}}><div style={{fontSize:12,color:"#e2e8f0",fontFamily:"'Syne',sans-serif"}}>{e.name}</div><div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>{fmtS(e.date)} · {e.addedBy}</div></div>
        <span style={{fontSize:13,fontWeight:700,color:"#fbbf24",fontFamily:"'Syne',sans-serif"}}>${e.amount.toLocaleString()}</span>
        {can(currentUser.role,"addExpense")&&<button onClick={()=>delExp(e.id)} style={{background:"none",border:"none",color:"#334155",cursor:"pointer",fontSize:13}} onMouseEnter={e=>e.currentTarget.style.color="#f87171"} onMouseLeave={e=>e.currentTarget.style.color="#334155"}>✕</button>}
      </div>))}
    </div>)}
    {tab==="Files"&&(<div>
      {can(currentUser.role,"attachFile")&&(<div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr auto",gap:7,marginBottom:14}}>
        <Inp value={ff.name} onChange={e=>setFf(p=>({...p,name:e.target.value}))} placeholder="filename.pdf"/>
        <Inp value={ff.size} onChange={e=>setFf(p=>({...p,size:e.target.value}))} placeholder="2.1 MB"/>
        <Sel value={ff.type} onChange={e=>setFf(p=>({...p,type:e.target.value}))} style={{width:"auto"}}>{["pdf","docx","figma","json","png","zip","other"].map(t=><option key={t}>{t}</option>)}</Sel>
        <Btn ch="Attach" onClick={attFile}/>
      </div>)}
      {p.files.length===0&&<p style={{color:"#334155",fontSize:12,textAlign:"center",padding:28}}>No files attached</p>}
      {p.files.map(f=>(<div key={f.id} style={{display:"flex",alignItems:"center",gap:11,padding:"11px 13px",background:"#0d1525",borderRadius:7,border:"1px solid #1a2535",marginBottom:5}}>
        <FIcon type={f.type}/><div style={{flex:1}}><div style={{fontSize:12,color:"#e2e8f0",fontFamily:"'Syne',sans-serif"}}>{f.name}</div><div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>{f.size} · {fmtS(f.date)} · {f.uploadedBy}</div></div>
      </div>))}
    </div>)}
    {tab==="Comments"&&(<div>
      {can(currentUser.role,"addComment")&&(<div style={{display:"flex",alignItems:"flex-start",gap:9,marginBottom:18}}>
        <Av init={currentUser.avatar} size={30} color={TC[members.findIndex(m=>m.id===currentUser.id)%TC.length]}/>
        <div style={{flex:1}}><Txta value={ct} onChange={e=>setCt(e.target.value)} placeholder="Write a comment…" style={{minHeight:55}}/><div style={{display:"flex",justifyContent:"flex-end",marginTop:7}}><Btn ch="Post" onClick={postComment}/></div></div>
      </div>)}
      {p.comments.length===0&&<p style={{color:"#334155",fontSize:12,textAlign:"center",padding:18}}>No comments yet</p>}
      {[...p.comments].reverse().map(c=>{const auth=members.find(m=>m.id===c.authorId)||{name:"Unknown",avatar:"??"};const idx=members.findIndex(m=>m.id===c.authorId);return(
        <div key={c.id} style={{display:"flex",gap:11,marginBottom:14}}>
          <Av init={auth.avatar} size={30} color={TC[idx%TC.length]}/>
          <div style={{flex:1}}><div style={{display:"flex",gap:9,alignItems:"center",marginBottom:5}}><span style={{fontSize:12,fontWeight:700,color:"#e2e8f0",fontFamily:"'Syne',sans-serif"}}>{auth.name}</span><span style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>{fmtT(c.date)}</span></div>
          <div style={{padding:"9px 13px",background:"#0d1525",borderRadius:7,border:"1px solid #1a2535",fontSize:12,color:"#94a3b8",lineHeight:1.6,fontFamily:"'Syne',sans-serif"}}>{c.text}</div></div>
        </div>);})}
    </div>)}
    <div style={{display:"flex",gap:9,borderTop:"1px solid #1a2535",paddingTop:18,marginTop:18}}>
      {can(currentUser.role,"editProject")&&<Btn ch="Edit Project" v="secondary" onClick={onEdit}/>}
      {can(currentUser.role,"deleteProject")&&<Btn ch="Delete" v="danger" style={{marginLeft:"auto"}} onClick={()=>{onDelete(p.id);onClose();}}/>}
    </div>
  </Mdl>);
};

const MemberForm=({onSave,onClose})=>{
  const [form,setForm]=useState({name:"",jobTitle:"",role:ROLES.MEMBER});
  return(<Mdl title="Add Member" onClose={onClose}>
    <Fld label="Full Name *"><Inp value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Taylor Smith"/></Fld>
    <Fld label="Job Title"><Inp value={form.jobTitle} onChange={e=>setForm(p=>({...p,jobTitle:e.target.value}))} placeholder="Frontend Developer"/></Fld>
    <Fld label="Role"><Sel value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))}>{Object.values(ROLES).map(r=><option key={r}>{r}</option>)}</Sel></Fld>
    <div style={{display:"flex",gap:9,justifyContent:"flex-end"}}><Btn ch="Cancel" v="secondary" onClick={onClose}/><Btn ch="Add Member" onClick={()=>{if(!form.name.trim())return;onSave(form);}}/></div>
  </Mdl>);
};

const DashPage=({projects,members})=>{
  const sDat=Object.keys(STATUS).map(s=>({name:s,count:projects.filter(p=>p.status===s).length,color:STATUS[s].color}));
  const pDat=Object.keys(PRIORITY).map(p=>({name:p,value:projects.filter(x=>x.priority===p).length}));
  const wDat=members.map((m,i)=>({name:m.name.split(" ")[0],projects:projects.filter(p=>p.assignees.includes(m.id)).length,color:TC[i%TC.length]}));
  const bDat=projects.filter(p=>Number(p.budget)>0).map(p=>({name:p.name.length>12?p.name.slice(0,10)+"…":p.name,budget:Number(p.budget),spent:spnt(p.expenses)}));
  const total=projects.length;const cN=projects.filter(p=>p.status==="Completed").length;
  const ipN=projects.filter(p=>p.status==="In Progress").length;
  const odN=projects.filter(p=>{const d=dl(p.endDate);return d!==null&&d<0&&p.status!=="Completed";}).length;
  const avgP=total===0?0:Math.round(projects.reduce((s,p)=>s+pct(p.tasks),0)/total);
  const tB=projects.reduce((s,p)=>s+Number(p.budget||0),0);
  const tS=projects.reduce((s,p)=>s+spnt(p.expenses),0);
  const TT=({active,payload,label})=>{if(!active||!payload?.length)return null;return(<div style={{background:"#0a1220",border:"1px solid #1a2535",borderRadius:7,padding:"9px 13px"}}><div style={{fontSize:10,color:"#64748b",fontFamily:"'JetBrains Mono',monospace",marginBottom:3}}>{label}</div>{payload.map((p,i)=>(<div key={i} style={{fontSize:12,color:p.color||"#34d399",fontFamily:"'Syne',sans-serif",fontWeight:700}}>{p.name}: {p.value}</div>))}</div>);};
  const kpis=[
    {l:"TOTAL PROJECTS",v:total,c:"#818cf8",s:"All time"},{l:"IN PROGRESS",v:ipN,c:"#34d399",s:"Active now"},
    {l:"COMPLETED",v:cN,c:"#34d399",s:`${total>0?Math.round(cN/total*100):0}% of all`},
    {l:"OVERDUE",v:odN,c:odN>0?"#f87171":"#34d399",s:"Past due"},{l:"AVG COMPLETION",v:`${avgP}%`,c:"#fbbf24",s:"Across projects"},
    {l:"TEAM SIZE",v:members.length,c:"#38bdf8",s:"Members"},{l:"TOTAL BUDGET",v:fmtM(tB),c:"#e2e8f0",s:"All projects"},
    {l:"TOTAL SPENT",v:fmtM(tS),c:tS>tB?"#f87171":"#34d399",s:`${tB>0?Math.round(tS/tB*100):0}% utilized`},
  ];
  return(<div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:11,marginBottom:24}}>
      {kpis.map(k=>(<Card key={k.l} style={{position:"relative",overflow:"hidden"}}>
        <div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.2,marginBottom:7}}>{k.l}</div>
        <div style={{fontSize:24,fontWeight:800,color:k.c,fontFamily:"'Syne',sans-serif",lineHeight:1}}>{k.v}</div>
        <div style={{fontSize:9,color:"#334155",fontFamily:"'JetBrains Mono',monospace",marginTop:5}}>{k.s}</div>
        <div style={{position:"absolute",top:-14,right:-14,width:56,height:56,borderRadius:"50%",background:k.c,opacity:.06}}/>
      </Card>))}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,marginBottom:18}}>
      <Card><SL t="Projects by Status"/>
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={sDat} barSize={22}><CartesianGrid stroke="#1a2535" vertical={false}/>
            <XAxis dataKey="name" tick={{fontSize:8,fill:"#475569",fontFamily:"JetBrains Mono"}} tickLine={false} axisLine={false}/>
            <YAxis tick={{fontSize:8,fill:"#475569",fontFamily:"JetBrains Mono"}} tickLine={false} axisLine={false}/>
            <Tooltip content={<TT/>}/><Bar dataKey="count" name="Projects" radius={[4,4,0,0]}>{sDat.map((s,i)=><Cell key={i} fill={s.color} opacity={0.85}/>)}</Bar>
          </BarChart></ResponsiveContainer>
      </Card>
      <Card><SL t="Priority Breakdown"/>
        <div style={{display:"flex",alignItems:"center",gap:18}}>
          <ResponsiveContainer width="55%" height={190}>
            <PieChart><Pie data={pDat} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
              {pDat.map((_,i)=><Cell key={i} fill={PC[i%PC.length]}/>)}</Pie><Tooltip content={<TT/>}/></PieChart>
          </ResponsiveContainer>
          <div style={{display:"flex",flexDirection:"column",gap:7}}>
            {pDat.map((d,i)=>(<div key={d.name} style={{display:"flex",alignItems:"center",gap:7}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:PC[i%PC.length]}}/>
              <span style={{fontSize:10,color:"#64748b",fontFamily:"'JetBrains Mono',monospace"}}>{d.name}</span>
              <span style={{fontSize:10,color:"#e2e8f0",fontFamily:"'JetBrains Mono',monospace",marginLeft:"auto"}}>{d.value}</span>
            </div>))}
          </div>
        </div>
      </Card>
      <Card><SL t="Team Workload"/>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={wDat} layout="vertical" barSize={14}><CartesianGrid stroke="#1a2535" horizontal={false}/>
            <XAxis type="number" tick={{fontSize:8,fill:"#475569",fontFamily:"JetBrains Mono"}} tickLine={false} axisLine={false}/>
            <YAxis dataKey="name" type="category" tick={{fontSize:9,fill:"#64748b",fontFamily:"JetBrains Mono"}} tickLine={false} axisLine={false} width={55}/>
            <Tooltip content={<TT/>}/><Bar dataKey="projects" name="Projects" radius={[0,4,4,0]}>{wDat.map((d,i)=><Cell key={i} fill={d.color} opacity={0.85}/>)}</Bar>
          </BarChart></ResponsiveContainer>
      </Card>
      <Card><SL t="Budget vs Spent"/>
        {bDat.length===0?<p style={{color:"#334155",fontSize:11,textAlign:"center",padding:55}}>No budget data</p>:
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={bDat} barSize={11}><CartesianGrid stroke="#1a2535" vertical={false}/>
              <XAxis dataKey="name" tick={{fontSize:8,fill:"#475569",fontFamily:"JetBrains Mono"}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fontSize:8,fill:"#475569",fontFamily:"JetBrains Mono"}} tickLine={false} axisLine={false} tickFormatter={v=>`$${v>=1000?(v/1000).toFixed(0)+"k":v}`}/>
              <Tooltip content={<TT/>} formatter={v=>`$${v.toLocaleString()}`}/>
              <Bar dataKey="budget" name="Budget" fill="#818cf8" opacity={0.6} radius={[4,4,0,0]}/>
              <Bar dataKey="spent" name="Spent" fill="#34d399" opacity={0.9} radius={[4,4,0,0]}/>
            </BarChart></ResponsiveContainer>}
      </Card>
    </div>
    <Card><SL t="Project Health"/>
      {projects.map(p=>{const pc=pct(p.tasks);const d=dl(p.endDate);const bN=Number(p.budget||0);const sN=spnt(p.expenses);const ov=d!==null&&d<0&&p.status!=="Completed";return(
        <div key={p.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 13px",background:"#0d1525",borderRadius:7,border:`1px solid ${ov?"#f8717122":"#1a2535"}`,marginBottom:6}}>
          <div style={{width:3,height:30,borderRadius:2,background:STATUS[p.status]?.color||"#64748b"}}/>
          <div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:700,color:"#e2e8f0",fontFamily:"'Syne',sans-serif",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</div>
            <div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>{p.assignees.length} members{bN>0?` · $${sN.toLocaleString()} / $${bN.toLocaleString()}`:""}</div></div>
          <div style={{width:110}}><PBar val={pc} color={STATUS[p.status]?.color||"#34d399"}/></div>
          <span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",width:55,textAlign:"right",color:d===null?"#475569":ov?"#f87171":d<7?"#fbbf24":"#64748b"}}>{d===null?"—":ov?`${Math.abs(d)}d over`:`${d}d`}</span>
          <SBadge s={p.status}/>
        </div>);})}
    </Card>
  </div>);
};

const BoardPage=({projects,members,onOpen,onDelete,currentUser,onAdd})=>{
  const [srch,setSrch]=useState("");const [fS,setFS]=useState("All");const [fP,setFP]=useState("All");const [fM,setFM]=useState("All");
  const filtered=useMemo(()=>projects.filter(p=>{
    const q=srch.toLowerCase();
    if(q&&!p.name.toLowerCase().includes(q)&&!(p.description||"").toLowerCase().includes(q))return false;
    if(fS!=="All"&&p.status!==fS)return false;if(fP!=="All"&&p.priority!==fP)return false;
    if(fM!=="All"&&!p.assignees.includes(fM))return false;return true;}),[projects,srch,fS,fP,fM]);
  return(<div>
    <div style={{display:"flex",gap:9,marginBottom:18,flexWrap:"wrap",alignItems:"center"}}>
      <input value={srch} onChange={e=>setSrch(e.target.value)} placeholder="🔍  Search…"
        style={{flex:1,minWidth:160,padding:"7px 13px",borderRadius:7,background:"#0a1220",
          border:"1px solid #1a2535",color:"#e2e8f0",fontSize:11,fontFamily:"'Syne',sans-serif",outline:"none"}}/>
      <Sel value={fS} onChange={e=>setFS(e.target.value)} style={{width:130}}><option>All</option>{Object.keys(STATUS).map(s=><option key={s}>{s}</option>)}</Sel>
      <Sel value={fP} onChange={e=>setFP(e.target.value)} style={{width:110}}><option>All</option>{Object.keys(PRIORITY).map(p=><option key={p}>{p}</option>)}</Sel>
      <Sel value={fM} onChange={e=>setFM(e.target.value)} style={{width:130}}><option>All</option>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</Sel>
      {can(currentUser.role,"createProject")&&<Btn ch="+ Project" onClick={onAdd}/>}
    </div>
    {filtered.length===0?<div style={{textAlign:"center",padding:70,color:"#1e293b"}}><div style={{fontSize:44,marginBottom:10}}>◈</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>No projects found</div></div>:
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:14}}>
      {filtered.map((p)=>{const pc=pct(p.tasks);const d=dl(p.endDate);const am=members.filter(m=>p.assignees.includes(m.id));
        const tags=(typeof p.tags==="string"?p.tags.split(","):p.tags||[]).filter(Boolean);const ov=d!==null&&d<0&&p.status!=="Completed";
        return(<div key={p.id} onClick={()=>onOpen(p)} style={{background:"#0a1220",border:`1px solid ${ov?"#f8717133":"#1a2535"}`,borderRadius:13,padding:"17px 18px",cursor:"pointer",transition:"border-color .2s,transform .2s"}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor=ov?"#f87171":"#34d39944";e.currentTarget.style.transform="translateY(-2px)"}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor=ov?"#f8717133":"#1a2535";e.currentTarget.style.transform="translateY(0)"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
            <h3 style={{margin:0,fontSize:13,fontWeight:800,color:"#e2e8f0",fontFamily:"'Syne',sans-serif",flex:1,marginRight:7,lineHeight:1.3}}>{p.name}</h3>
            {can(currentUser.role,"deleteProject")&&<button onClick={e=>{e.stopPropagation();onDelete(p.id)}} style={{background:"none",border:"none",color:"#1e293b",cursor:"pointer",fontSize:13}}
              onMouseEnter={e=>e.currentTarget.style.color="#f87171"} onMouseLeave={e=>e.currentTarget.style.color="#1e293b"}>✕</button>}
          </div>
          <div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:9}}><SBadge s={p.status}/><PBadge p={p.priority}/></div>
          {p.description&&<p style={{margin:"0 0 10px",color:"#475569",fontSize:10,lineHeight:1.5,fontFamily:"'Syne',sans-serif",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{p.description}</p>}
          <div style={{marginBottom:9}}><PBar val={pc} color={pc===100?"#818cf8":"#34d399"} h={4}/><div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#334155",fontFamily:"'JetBrains Mono',monospace",marginTop:3}}><span>{p.tasks.filter(t=>t.done).length}/{p.tasks.length} tasks</span><span>{pc}%</span></div></div>
          {Number(p.budget)>0&&<div style={{marginBottom:9}}><PBar val={Math.min(100,Math.round(spnt(p.expenses)/Number(p.budget)*100))} color="#fbbf24" h={3}/><div style={{fontSize:9,color:"#334155",fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>{fmtM(spnt(p.expenses))} / {fmtM(Number(p.budget))}</div></div>}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10}}>
            <div style={{display:"flex"}}>{am.slice(0,4).map((m,j)=>(<div key={m.id} style={{marginLeft:j===0?0:-7,zIndex:4-j}}><Av init={m.avatar} size={23} color={TC[members.indexOf(m)%TC.length]}/></div>))}</div>
            <div style={{display:"flex",gap:7,alignItems:"center"}}>
              {p.comments?.length>0&&<span style={{fontSize:9,color:"#334155",fontFamily:"'JetBrains Mono',monospace"}}>💬{p.comments.length}</span>}
              {p.files?.length>0&&<span style={{fontSize:9,color:"#334155",fontFamily:"'JetBrains Mono',monospace"}}>📎{p.files.length}</span>}
              {d!==null&&<span style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:ov?"#f87171":d<7?"#fbbf24":"#334155"}}>{ov?`${Math.abs(d)}d over`:d===0?"today":`${d}d`}</span>}
            </div>
          </div>
          {tags.length>0&&<div style={{display:"flex",gap:4,flexWrap:"wrap",marginTop:9}}>{tags.slice(0,3).map(t=><Tag key={t} t={t.trim()}/>)}{tags.length>3&&<Tag t={`+${tags.length-3}`}/>}</div>}
        </div>);})}
    </div>}
  </div>);
};

const TimelinePage=({projects})=>{
  const sorted=[...projects].filter(p=>p.startDate&&p.endDate).sort((a,b)=>a.startDate.localeCompare(b.startDate));
  if(sorted.length===0)return <Card><p style={{color:"#334155",textAlign:"center",padding:55,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>No projects with date ranges.</p></Card>;
  const minD=new Date(sorted[0].startDate);const maxD=sorted.reduce((mx,p)=>new Date(p.endDate)>mx?new Date(p.endDate):mx,new Date(sorted[0].endDate));
  const tMs=Math.max(1,(maxD-minD))+86400000*14;const toP=d=>((new Date(d)-minD)/tMs)*100;const todP=toP(td());
  const months=[];const c=new Date(minD);c.setDate(1);while(c<=maxD){months.push({l:c.toLocaleDateString("en-US",{month:"short",year:"2-digit"}),p:Math.max(0,toP(c.toISOString().split("T")[0]))});c.setMonth(c.getMonth()+1);}
  return(<Card><div style={{overflowX:"auto"}}><div style={{minWidth:680}}>
    <div style={{position:"relative",height:26,marginLeft:175,marginBottom:4}}>
      {months.map((m,i)=>(<div key={i} style={{position:"absolute",left:`${m.p}%`,fontSize:8,color:"#334155",fontFamily:"'JetBrains Mono',monospace",transform:"translateX(-50%)",whiteSpace:"nowrap"}}>{m.l}</div>))}
    </div>
    <div style={{position:"relative"}}>
      {months.map((m,i)=>(<div key={i} style={{position:"absolute",left:`calc(175px + ${m.p}% * (100% - 175px) / 100)`,top:0,bottom:0,width:1,background:"#1a2535",zIndex:0}}/>))}
      {todP>=0&&todP<=100&&(<div style={{position:"absolute",left:`calc(175px + ${todP}% * (100% - 175px) / 100)`,top:0,bottom:0,width:1,background:"#34d399",zIndex:5,opacity:0.5}}>
        <div style={{position:"absolute",top:-14,left:4,fontSize:7,color:"#34d399",fontFamily:"'JetBrains Mono',monospace",whiteSpace:"nowrap",background:"#0a1220",padding:"1px 4px",borderRadius:3}}>TODAY</div>
      </div>)}
      {sorted.map(p=>{const left=toP(p.startDate);const width=Math.max(0.5,toP(p.endDate)-left);const col=STATUS[p.status]?.color||"#64748b";const pc=pct(p.tasks);return(
        <div key={p.id} style={{display:"flex",alignItems:"center",marginBottom:9,position:"relative",zIndex:2}}>
          <div style={{width:167,flexShrink:0,marginRight:8}}>
            <div style={{fontSize:11,color:"#e2e8f0",fontFamily:"'Syne',sans-serif",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",fontWeight:700}}>{p.name}</div>
            <SBadge s={p.status}/>
          </div>
          <div style={{flex:1,position:"relative",height:26}}>
            <div style={{position:"absolute",left:`${left}%`,width:`${width}%`,height:"100%",borderRadius:5,background:`${col}20`,border:`1px solid ${col}40`,display:"flex",alignItems:"center",overflow:"hidden",minWidth:5}}>
              <div style={{height:"100%",width:`${pc}%`,background:`${col}50`,transition:"width .5s",minWidth:pc>0?3:0}}/>
              {width>4&&<span style={{position:"absolute",left:6,fontSize:8,color:col,fontFamily:"'JetBrains Mono',monospace",whiteSpace:"nowrap"}}>{pc}%</span>}
            </div>
          </div>
        </div>);})}
    </div>
  </div></div></Card>);
};

const CalendarPage=({projects})=>{
  const [vd,setVd]=useState(new Date());
  const yr=vd.getFullYear();const mo=vd.getMonth();
  const fDay=new Date(yr,mo,1).getDay();const dim=new Date(yr,mo+1,0).getDate();
  const todS=td();const moName=vd.toLocaleDateString("en-US",{month:"long",year:"numeric"});
  const getDayP=day=>{const ds=`${yr}-${String(mo+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;return projects.filter(p=>p.endDate===ds||p.startDate===ds);};
  const cells=[];for(let i=0;i<fDay;i++)cells.push(null);for(let d=1;d<=dim;d++)cells.push(d);
  return(<Card>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
      <button onClick={()=>setVd(new Date(yr,mo-1,1))} style={{background:"#1a2535",border:"1px solid #1e293b",color:"#64748b",borderRadius:7,padding:"5px 13px",cursor:"pointer",fontSize:13}}>←</button>
      <span style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:800,color:"#e2e8f0"}}>{moName}</span>
      <button onClick={()=>setVd(new Date(yr,mo+1,1))} style={{background:"#1a2535",border:"1px solid #1e293b",color:"#64748b",borderRadius:7,padding:"5px 13px",cursor:"pointer",fontSize:13}}>→</button>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,marginBottom:3}}>
      {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>(<div key={d} style={{textAlign:"center",fontSize:8,color:"#334155",fontFamily:"'JetBrains Mono',monospace",padding:"5px 0",letterSpacing:1}}>{d}</div>))}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
      {cells.map((day,i)=>{if(!day)return <div key={i}/>;
        const ds=`${yr}-${String(mo+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
        const dp=getDayP(day);const isT=ds===todS;
        return(<div key={i} style={{minHeight:68,padding:"5px 7px",borderRadius:7,border:"1px solid #1a2535",background:isT?"#052e1c":"#0d1525"}}>
          <div style={{fontSize:10,fontWeight:isT?800:400,color:isT?"#34d399":"#475569",fontFamily:"'JetBrains Mono',monospace",marginBottom:3}}>{day}</div>
          {dp.slice(0,2).map(p=>{const isDue=p.endDate===ds;const col=STATUS[p.status]?.color||"#64748b";return(
            <div key={p.id} style={{fontSize:8,color:col,fontFamily:"'JetBrains Mono',monospace",background:`${col}15`,borderRadius:3,padding:"1px 5px",border:`1px solid ${col}22`,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginBottom:2}}>
              {isDue?"⚑ ":"▶ "}{p.name}</div>);})}
          {dp.length>2&&<div style={{fontSize:8,color:"#334155",fontFamily:"'JetBrains Mono',monospace"}}>+{dp.length-2}</div>}
        </div>);})}
    </div>
  </Card>);
};

const TeamPage=({members,projects,currentUser,onAdd,onUpdate,onRemove})=>{
  const [editR,setEditR]=useState(null);
  return(<div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
      <span style={{fontSize:11,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>{members.length} MEMBERS</span>
      {can(currentUser.role,"manageMembers")&&<Btn ch="+ Add Member" onClick={onAdd}/>}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:14}}>
      {members.map((m,i)=>{const asgn=projects.filter(p=>p.assignees.includes(m.id));const done=asgn.filter(p=>p.status==="Completed").length;return(
        <Card key={m.id}>
          <div style={{display:"flex",alignItems:"center",gap:13,marginBottom:14}}>
            <Av init={m.avatar} size={50} color={TC[i%TC.length]}/>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:14,color:"#e2e8f0",fontFamily:"'Syne',sans-serif"}}>{m.name}</div>
              <div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace",marginTop:2}}>{m.jobTitle}</div>
              <div style={{marginTop:5}}>
                {editR===m.id&&can(currentUser.role,"changeRoles")
                  ?<Sel value={m.role} style={{width:"auto",padding:"3px 7px",fontSize:10}} onChange={e=>{onUpdate({...m,role:e.target.value});setEditR(null);}}>{Object.values(ROLES).map(r=><option key={r}>{r}</option>)}</Sel>
                  :<div onClick={()=>can(currentUser.role,"changeRoles")&&setEditR(m.id)} style={{cursor:can(currentUser.role,"changeRoles")?"pointer":"default"}}><RolePill role={m.role}/></div>}
              </div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:13}}>
            {[["Projects",asgn.length,"#34d399"],["Done",done,"#818cf8"]].map(([l,v,c])=>(<div key={l} style={{background:"#0d1525",borderRadius:7,padding:"9px 11px",border:"1px solid #1a2535"}}>
              <div style={{fontSize:8,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>{l.toUpperCase()}</div>
              <div style={{fontSize:19,fontWeight:800,color:c,fontFamily:"'Syne',sans-serif"}}>{v}</div>
            </div>))}
          </div>
          <SL t="Assigned"/>{asgn.length===0?<p style={{fontSize:10,color:"#1e293b",fontFamily:"'JetBrains Mono',monospace"}}>None assigned</p>:
            asgn.map(p=>(<div key={p.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"5px 9px",background:"#0d1525",borderRadius:5,border:"1px solid #1a2535",marginBottom:4}}>
              <span style={{fontSize:10,color:"#64748b",fontFamily:"'Syne',sans-serif",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1,marginRight:7}}>{p.name}</span>
              <SBadge s={p.status}/>
            </div>))}
          {can(currentUser.role,"manageMembers")&&currentUser.id!==m.id&&(
            <button onClick={()=>onRemove(m.id)} style={{marginTop:13,width:"100%",padding:"6px",borderRadius:5,border:"1px solid #2d0a0a",background:"transparent",color:"#4a1515",cursor:"pointer",fontSize:9,fontFamily:"'JetBrains Mono',monospace",transition:"all .15s"}}
              onMouseEnter={e=>{e.currentTarget.style.background="#2d0a0a";e.currentTarget.style.color="#f87171"}}
              onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="#4a1515"}}>REMOVE MEMBER</button>)}
        </Card>);})}
    </div>
  </div>);
};

const ReportsPage=({projects,members})=>{
  const expCSV=()=>{
    const h=["Name","Status","Priority","Start","End","Assignees","% Complete","Budget","Spent","Remaining","Tasks","Done","Tags"];
    const rows=projects.map(p=>{
      const an=members.filter(m=>p.assignees.includes(m.id)).map(m=>m.name).join("; ");
      const tg=typeof p.tags==="string"?p.tags:(p.tags||[]).join("; ");
      const b=Number(p.budget||0);const s=spnt(p.expenses);
      return[`"${p.name}"`,p.status,p.priority,p.startDate||"",p.endDate||"",`"${an}"`,pct(p.tasks)+"%",b,s,Math.max(0,b-s),p.tasks.length,p.tasks.filter(t=>t.done).length,`"${tg}"`].join(",");
    });
    const csv=[h.join(","),...rows].join("\n");
    const blob=new Blob([csv],{type:"text/csv"});const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download="report.csv";a.click();URL.revokeObjectURL(url);
  };
  const tB=projects.reduce((s,p)=>s+Number(p.budget||0),0);const tS=projects.reduce((s,p)=>s+spnt(p.expenses),0);
  const tT=projects.reduce((s,p)=>s+p.tasks.length,0);const dT=projects.reduce((s,p)=>s+p.tasks.filter(t=>t.done).length,0);
  return(<div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
      <span style={{fontSize:11,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>PROJECT SUMMARY</span>
      <Btn ch="⬇ Export CSV" onClick={expCSV} v="outline"/>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))",gap:11,marginBottom:22}}>
      {[["Total Budget",fmtM(tB),"#e2e8f0"],["Total Spent",fmtM(tS),tS>tB?"#f87171":"#34d399"],["Remaining",fmtM(Math.max(0,tB-tS)),"#818cf8"],
        ["Total Tasks",tT,"#e2e8f0"],["Tasks Done",dT,"#34d399"],["Completion",tT>0?`${Math.round(dT/tT*100)}%`:"0%","#fbbf24"]
      ].map(([l,v,c])=>(<Card key={l}><div style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace",marginBottom:5}}>{l.toUpperCase()}</div><div style={{fontSize:21,fontWeight:800,color:c,fontFamily:"'Syne',sans-serif"}}>{v}</div></Card>))}
    </div>
    <Card><div style={{overflowX:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse",minWidth:680}}>
        <thead><tr style={{borderBottom:"1px solid #1a2535"}}>
          {["Project","Status","Priority","Due","Team","Progress","Budget","Spent"].map(h=>(<th key={h} style={{textAlign:"left",padding:"7px 11px",fontSize:8,color:"#475569",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,fontWeight:700}}>{h.toUpperCase()}</th>))}
        </tr></thead>
        <tbody>{projects.map(p=>{const an=members.filter(m=>p.assignees.includes(m.id)).map(m=>m.name.split(" ")[0]).join(", ");const b=Number(p.budget||0);const s=spnt(p.expenses);const pc=pct(p.tasks);const d=dl(p.endDate);return(
          <tr key={p.id} style={{borderBottom:"1px solid #1a2535"}} onMouseEnter={e=>e.currentTarget.style.background="#0d1525"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <td style={{padding:"9px 11px"}}><div style={{fontSize:12,color:"#e2e8f0",fontFamily:"'Syne',sans-serif",fontWeight:700}}>{p.name}</div><div style={{fontSize:9,color:"#334155",fontFamily:"'JetBrains Mono',monospace"}}>{p.tasks.filter(t=>t.done).length}/{p.tasks.length} tasks</div></td>
            <td style={{padding:"9px 11px"}}><SBadge s={p.status}/></td><td style={{padding:"9px 11px"}}><PBadge p={p.priority}/></td>
            <td style={{padding:"9px 11px"}}><span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:d!==null&&d<0&&p.status!=="Completed"?"#f87171":d!==null&&d<7?"#fbbf24":"#64748b"}}>{fmt(p.endDate)}</span></td>
            <td style={{padding:"9px 11px",fontSize:10,color:"#64748b",fontFamily:"'Syne',sans-serif"}}>{an||"—"}</td>
            <td style={{padding:"9px 11px",minWidth:95}}><PBar val={pc} color={pc===100?"#818cf8":"#34d399"} h={4}/><span style={{fontSize:8,color:"#334155",fontFamily:"'JetBrains Mono',monospace"}}>{pc}%</span></td>
            <td style={{padding:"9px 11px",fontSize:10,color:"#64748b",fontFamily:"'JetBrains Mono',monospace"}}>{b>0?fmtM(b):"—"}</td>
            <td style={{padding:"9px 11px",fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:b>0&&s>b?"#f87171":"#34d399"}}>{b>0?fmtM(s):"—"}</td>
          </tr>);})}
        </tbody>
      </table>
    </div></Card>
  </div>);
};

const ActivityPage=({activities,projects})=>{
  const AI={project_created:"◈",project_completed:"✓",status:"⟳",task:"☑",comment:"💬",file:"📎",member:"👤"};
  const AC={project_created:"#34d399",project_completed:"#818cf8",status:"#38bdf8",task:"#fbbf24",comment:"#f472b6",file:"#fb923c",member:"#e879f9"};
  const sorted=[...activities].sort((a,b)=>b.timestamp.localeCompare(a.timestamp));
  const groups={};sorted.forEach(a=>{const d=a.timestamp.split("T")[0];if(!groups[d])groups[d]=[];groups[d].push(a);});
  return(<div>
    <div style={{fontSize:11,color:"#475569",fontFamily:"'JetBrains Mono',monospace",marginBottom:18}}>{activities.length} EVENTS</div>
    {Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(date=>(<div key={date} style={{marginBottom:22}}>
      <div style={{fontSize:9,color:"#334155",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.5,marginBottom:9,paddingBottom:5,borderBottom:"1px solid #1a2535"}}>
        {new Date(date+"T12:00:00Z").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}
      </div>
      {groups[date].map(a=>{const icon=AI[a.type]||"●";const color=AC[a.type]||"#64748b";const proj=projects.find(p=>p.id===a.projectId);return(
        <div key={a.id} style={{display:"flex",gap:13,padding:"9px 13px",background:"#0a1220",borderRadius:7,border:"1px solid #1a2535",alignItems:"flex-start",marginBottom:5}}>
          <div style={{width:26,height:26,borderRadius:7,background:`${color}18`,border:`1px solid ${color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,flexShrink:0}}>{icon}</div>
          <div style={{flex:1}}><div style={{fontSize:12,color:"#e2e8f0",fontFamily:"'Syne',sans-serif",lineHeight:1.4}}>{a.message}</div>
            <div style={{display:"flex",gap:9,marginTop:3,flexWrap:"wrap"}}>
              <span style={{fontSize:9,color:"#475569",fontFamily:"'JetBrains Mono',monospace"}}>by {a.actor}</span>
              {proj&&<span style={{fontSize:9,color:`${color}aa`,fontFamily:"'JetBrains Mono',monospace"}}>· {proj.name}</span>}
              <span style={{fontSize:9,color:"#1e293b",fontFamily:"'JetBrains Mono',monospace"}}>{fmtT(a.timestamp)}</span>
            </div>
          </div>
        </div>);})}
    </div>))}
    {activities.length===0&&<div style={{textAlign:"center",padding:70,color:"#1e293b"}}><div style={{fontSize:40,marginBottom:10}}>◈</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>No activity yet</div></div>}
  </div>);
};

export default function App() {
  const [projects,setProjects,pR]=useStorage("pm3_projects",SEED.projects);
  const [members,setMembers,mR]=useStorage("pm3_members",SEED.members);
  const [activities,setActivities,aR]=useStorage("pm3_activities",SEED.activities);
  const [cuId,setCuId,cR]=useStorage("pm3_cu","m1");
  const [page,setPage]=useState("dashboard");
  const [modal,setModal]=useState(null);
  const [sel,setSel]=useState(null);
  const [unread,setUnread]=useState(0);
  const ready=pR&&mR&&aR&&cR;
  const cu=members.find(m=>m.id===cuId)||members[0]||{id:"m1",name:"Admin",role:ROLES.ADMIN,avatar:"?",jobTitle:""};
  const addAct=data=>{const a={id:uid(),...data,timestamp:now()};setActivities(prev=>[a,...prev.slice(0,199)]);setUnread(n=>n+1);};
  const savePrj=form=>{const tags=typeof form.tags==="string"?form.tags:(form.tags||[]).join(",");
    if(modal==="addProject"){const np={...form,id:uid(),tags,expenses:[],files:[],comments:[]};setProjects([...projects,np]);addAct({type:"project_created",message:`Created "${form.name}"`,actor:cu.name,projectId:np.id});}
    else{setProjects(projects.map(p=>p.id===sel.id?{...form,id:p.id,tags,expenses:p.expenses||[],files:p.files||[],comments:p.comments||[]}:p));addAct({type:"status",message:`Updated "${form.name}"`,actor:cu.name,projectId:sel.id});}
    setModal(null);setSel(null);};
  const delPrj=id=>{const p=projects.find(x=>x.id===id);setProjects(projects.filter(x=>x.id!==id));if(p)addAct({type:"status",message:`Deleted "${p.name}"`,actor:cu.name,projectId:id});};
  const updPrj=u=>setProjects(projects.map(p=>p.id===u.id?u:p));
  const saveM=form=>{const init=form.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);const nm={...form,id:uid(),avatar:init};setMembers([...members,nm]);addAct({type:"member",message:`Added ${form.name}`,actor:cu.name});setModal(null);};
  const updM=u=>setMembers(members.map(m=>m.id===u.id?u:m));
  const rmvM=id=>{const m=members.find(x=>x.id===id);setMembers(members.filter(x=>x.id!==id));if(m)addAct({type:"member",message:`Removed ${m.name}`,actor:cu.name});};
  const NAV=[{id:"dashboard",label:"Dashboard",icon:"◈"},{id:"board",label:"Board",icon:"▦"},
    {id:"timeline",label:"Timeline",icon:"▬"},{id:"calendar",label:"Calendar",icon:"▣"},
    {id:"team",label:"Team",icon:"◎"},{id:"reports",label:"Reports",icon:"≡"},
    {id:"activity",label:"Activity",icon:"◷",badge:unread}];
  if(!ready)return(<div style={{minHeight:"100vh",background:"#060e1a",display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{color:"#34d399",fontFamily:"'JetBrains Mono',monospace",fontSize:11,letterSpacing:4}}>LOADING…</div></div>);
  const cuIdx=members.findIndex(m=>m.id===cuId);
  return(<div style={{minHeight:"100vh",background:"#060e1a",color:"#e2e8f0"}}>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');*{box-sizing:border-box;margin:0;padding:0;}::-webkit-scrollbar{width:4px;height:4px;}::-webkit-scrollbar-track{background:#060e1a;}::-webkit-scrollbar-thumb{background:#1a2535;border-radius:3px;}input[type=date]::-webkit-calendar-picker-indicator{filter:invert(1) opacity(.4);}`}</style>
    <div style={{borderBottom:"1px solid #0e1e30",background:"#060e1a",position:"sticky",top:0,zIndex:50}}>
      <div style={{maxWidth:1280,margin:"0 auto",padding:"0 22px",display:"flex",alignItems:"center",gap:4,height:54}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginRight:24,flexShrink:0}}>
          <div style={{width:28,height:28,background:"linear-gradient(135deg,#059669,#34d399)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,color:"#060e1a"}}>◈</div>
          <span style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:800,color:"#e2e8f0",letterSpacing:-0.5}}>ProjectOS</span>
        </div>
        <div style={{display:"flex",gap:2,flex:1,overflowX:"auto"}}>
          {NAV.map(n=>{const act=page===n.id;return(<button key={n.id} onClick={()=>{setPage(n.id);if(n.id==="activity")setUnread(0);}} style={{padding:"5px 13px",border:"none",cursor:"pointer",borderRadius:7,fontFamily:"'JetBrains Mono',monospace",fontSize:9,fontWeight:700,background:act?"#0d1f14":"transparent",color:act?"#34d399":"#334155",transition:"all .15s",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:5,position:"relative"}}>
            <span style={{fontSize:11}}>{n.icon}</span>{n.label}
            {n.badge>0&&<span style={{position:"absolute",top:1,right:1,width:13,height:13,borderRadius:"50%",background:"#f43f5e",color:"#fff",fontSize:7,fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center"}}>{n.badge>9?"9+":n.badge}</span>}
          </button>);})}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:7,flexShrink:0,marginLeft:10}}>
          <Av init={cu.avatar} size={26} color={TC[cuIdx%TC.length]}/>
          <Sel value={cuId} onChange={e=>setCuId(e.target.value)} style={{background:"transparent",border:"none",color:"#64748b",fontSize:10,padding:"3px 5px",width:"auto",fontFamily:"'JetBrains Mono',monospace"}}>
            {members.map(m=><option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
          </Sel>
        </div>
      </div>
    </div>
    <div style={{maxWidth:1280,margin:"0 auto",padding:"24px 22px"}}>
      <div style={{marginBottom:22}}>
        <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,color:"#e2e8f0",letterSpacing:-0.5}}>{NAV.find(n=>n.id===page)?.label}</h1>
        <p style={{color:"#334155",fontSize:10,fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>Logged in as <span style={{color:"#34d399"}}>{cu.name}</span> · <RolePill role={cu.role}/></p>
      </div>
      {page==="dashboard"&&<DashPage projects={projects} members={members}/>}
      {page==="board"&&<BoardPage projects={projects} members={members} currentUser={cu} onOpen={p=>{setSel(p);setModal("detail");}} onDelete={delPrj} onAdd={()=>setModal("addProject")}/>}
      {page==="timeline"&&<TimelinePage projects={projects}/>}
      {page==="calendar"&&<CalendarPage projects={projects}/>}
      {page==="team"&&<TeamPage members={members} projects={projects} currentUser={cu} onAdd={()=>setModal("addMember")} onUpdate={updM} onRemove={rmvM}/>}
      {page==="reports"&&<ReportsPage projects={projects} members={members}/>}
      {page==="activity"&&<ActivityPage activities={activities} projects={projects}/>}
    </div>
    {(modal==="addProject"||modal==="editProject")&&<Mdl title={modal==="addProject"?"New Project":"Edit Project"} onClose={()=>{setModal(null);setSel(null);}}>
      <ProjectForm initial={modal==="editProject"?sel:null} members={members} currentUser={cu} onSave={savePrj} onClose={()=>{setModal(null);setSel(null);}}/></Mdl>}
    {modal==="detail"&&sel&&<DetailMdl project={projects.find(p=>p.id===sel.id)||sel} members={members} currentUser={cu} onClose={()=>{setModal(null);setSel(null);}} onUpdate={updPrj} onDelete={delPrj} onEdit={()=>setModal("editProject")} addAct={addAct}/>}
    {modal==="addMember"&&<MemberForm onSave={saveM} onClose={()=>setModal(null)}/>}
  </div>);
}