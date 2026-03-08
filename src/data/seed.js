import { ROLES } from "../constants";

export const SEED = {
  members: [
    { id:"m1", name:"Desmond Asimah",     role:ROLES.ADMIN,   avatar:"DA", jobTitle:"Lead Designer"   },
    { id:"m2", name:"Emmanuel Asante",    role:ROLES.MANAGER, avatar:"EA", jobTitle:"Full-Stack Dev"  },
    { id:"m3", name:"Ken Kofi Gyasi",     role:ROLES.MANAGER, avatar:"KG", jobTitle:"DevOps Engineer" },
    { id:"m4", name:"Daniel David",       role:ROLES.MEMBER,  avatar:"DD", jobTitle:"Data Analyst"    },
    { id:"m5", name:"Emmanuel Rohi Abban",role:ROLES.MEMBER,  avatar:"ER", jobTitle:"QA Engineer"     },
  ],

  projects: [
    {
      id:"p1", name:"Website Redesign",
      description:"Complete overhaul with new brand identity and improved UX.",
      status:"In Progress", priority:"High",
      startDate:"2026-01-15", endDate:"2026-04-30",
      assignees:["m1","m2"], budget:15000,
      tasks:[
        {id:"t1",text:"Wireframes & IA",done:true},
        {id:"t2",text:"Design mockups",done:true},
        {id:"t3",text:"Component library",done:true},
        {id:"t4",text:"Frontend build",done:false},
        {id:"t5",text:"CMS integration",done:false},
        {id:"t6",text:"QA & Launch",done:false},
      ],
      tags:["Design","Frontend"],
      expenses:[
        {id:"e1",name:"Design tools",amount:500,date:"2026-01-20",addedBy:"Desmond Asimah"},
        {id:"e2",name:"Contractor hours",amount:3200,date:"2026-02-10",addedBy:"Emmanuel Asante"},
        {id:"e3",name:"Stock assets",amount:280,date:"2026-02-18",addedBy:"Desmond Asimah"},
      ],
      files:[
        {id:"f1",name:"brand-guidelines.pdf",size:"2.4 MB",type:"pdf",uploadedBy:"Desmond Asimah",date:"2026-01-22"},
        {id:"f2",name:"wireframes-v3.fig",size:"8.1 MB",type:"figma",uploadedBy:"Desmond Asimah",date:"2026-02-05"},
      ],
      comments:[
        {id:"c1",authorId:"m1",text:"Wireframes approved. Moving to high-fidelity design.",date:"2026-02-01T10:30:00Z"},
        {id:"c2",authorId:"m2",text:"Component library live. Starting integration next sprint.",date:"2026-02-14T14:15:00Z"},
      ],
    },
    {
      id:"p2", name:"Mobile App — Customer Portal",
      description:"iOS and Android app for customers to manage accounts and orders.",
      status:"In Progress", priority:"Critical",
      startDate:"2026-02-01", endDate:"2026-05-15",
      assignees:["m2","m3","m5"], budget:32000,
      tasks:[
        {id:"t7",text:"App architecture",done:true},
        {id:"t8",text:"Core UI screens",done:true},
        {id:"t9",text:"Auth & security",done:true},
        {id:"t10",text:"API integration",done:true},
        {id:"t11",text:"Push notifications",done:false},
        {id:"t12",text:"Beta testing",done:false},
        {id:"t13",text:"App store submission",done:false},
      ],
      tags:["Mobile","Backend","iOS"],
      expenses:[
        {id:"e4",name:"Apple dev account",amount:99,date:"2026-02-03",addedBy:"Ken Kofi Gyasi"},
        {id:"e5",name:"Testing devices",amount:1800,date:"2026-02-10",addedBy:"Ken Kofi Gyasi"},
        {id:"e6",name:"Backend infra",amount:4200,date:"2026-03-01",addedBy:"Emmanuel Asante"},
      ],
      files:[
        {id:"f3",name:"mobile-specs.pdf",size:"1.8 MB",type:"pdf",uploadedBy:"Emmanuel Asante",date:"2026-02-06"},
      ],
      comments:[
        {id:"c3",authorId:"m3",text:"Infra provisioned on AWS. CI/CD pipeline is green.",date:"2026-02-12T09:00:00Z"},
        {id:"c4",authorId:"m5",text:"Beginning regression test suite. Targeting 80%+ coverage.",date:"2026-03-01T11:45:00Z"},
      ],
    },
    {
      id:"p3", name:"Card Request, Delivery & Activation",
      description:"Internal BI dashboard for sales and operations teams.",
      status:"Not Started", priority:"Medium",
      startDate:"2026-04-01", endDate:"2026-07-01",
      assignees:["m1","m4"], budget:9500,
      tasks:[
        {id:"t14",text:"Requirements gathering",done:false},
        {id:"t15",text:"Data pipeline",done:false},
        {id:"t16",text:"Dashboard design",done:false},
        {id:"t17",text:"Charts & widgets",done:false},
      ],
      tags:["Data","Analytics"],
      expenses:[], files:[],
      comments:[
        {id:"c5",authorId:"m4",text:"Stakeholder interviews kicked off. Requirements doc by end of month.",date:"2026-03-15T10:00:00Z"},
      ],
    },
    {
      id:"p4", name:"Ezypass Card Loading",
      description:"Annual pen testing, SOC2 gap analysis, and remediation.",
      status:"Completed", priority:"High",
      startDate:"2025-11-01", endDate:"2026-02-28",
      assignees:["m3","m5"], budget:12000,
      tasks:[
        {id:"t19",text:"Scope definition",done:true},
        {id:"t20",text:"External pen test",done:true},
        {id:"t21",text:"Internal audit",done:true},
        {id:"t22",text:"Gap analysis",done:true},
        {id:"t23",text:"Remediation",done:true},
      ],
      tags:["Security","Compliance"],
      expenses:[
        {id:"e7",name:"External auditor",amount:8500,date:"2025-11-15",addedBy:"Ken Kofi Gyasi"},
        {id:"e8",name:"Compliance tooling",amount:1200,date:"2025-12-01",addedBy:"Ken Kofi Gyasi"},
      ],
      files:[
        {id:"f5",name:"pentest-report.pdf",size:"5.2 MB",type:"pdf",uploadedBy:"Ken Kofi Gyasi",date:"2026-01-10"},
      ],
      comments:[
        {id:"c6",authorId:"m3",text:"Final report delivered. All critical findings remediated.",date:"2026-02-28T16:00:00Z"},
      ],
    },
    {
      id:"p5", name:"Automation of fee charging process for customers who issue Dud cheques",
      description:"Redesign onboarding flow to reduce time-to-value.",
      status:"On Hold", priority:"Medium",
      startDate:"2026-03-01", endDate:"2026-06-15",
      assignees:["m1","m4","m5"], budget:7000,
      tasks:[
        {id:"t24",text:"Current flow audit",done:true},
        {id:"t25",text:"User research",done:true},
        {id:"t26",text:"New flow design",done:false},
        {id:"t27",text:"A/B test setup",done:false},
        {id:"t28",text:"Rollout",done:false},
      ],
      tags:["UX","Growth"],
      expenses:[
        {id:"e9",name:"Research incentives",amount:500,date:"2026-03-10",addedBy:"Daniel David"},
      ],
      files:[
        {id:"f7",name:"user-research-report.pdf",size:"3.1 MB",type:"pdf",uploadedBy:"Daniel David",date:"2026-03-18"},
      ],
      comments:[
        {id:"c7",authorId:"m4",text:"On hold pending budget reallocation decision from leadership.",date:"2026-03-20T13:30:00Z"},
      ],
    },
  ],

  activities: [
    {id:"a1",type:"project_created",message:"Created project Website Redesign",actor:"Desmond Asimah",timestamp:"2026-01-15T08:00:00Z",projectId:"p1"},
    {id:"a2",type:"project_created",message:"Created project Mobile App",actor:"Emmanuel Asante",timestamp:"2026-02-01T09:00:00Z",projectId:"p2"},
    {id:"a3",type:"comment",message:"Commented on Website Redesign",actor:"Emmanuel Asante",timestamp:"2026-02-14T14:15:00Z",projectId:"p1"},
    {id:"a4",type:"file",message:"Uploaded api-contracts.json to Mobile App",actor:"Emmanuel Asante",timestamp:"2026-02-20T10:00:00Z",projectId:"p2"},
    {id:"a5",type:"task",message:"Completed 'Auth & security' in Mobile App",actor:"Ken Kofi Gyasi",timestamp:"2026-02-25T15:30:00Z",projectId:"p2"},
    {id:"a6",type:"project_completed",message:"Marked Ezypass Card Loading as Completed",actor:"Ken Kofi Gyasi",timestamp:"2026-02-28T16:00:00Z",projectId:"p4"},
  ],
};
