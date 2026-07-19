export const ROLES = { ADMIN: "Admin", MANAGER: "Manager", MEMBER: "Member" };

export const CAN = {
  createProject: [ROLES.ADMIN, ROLES.MANAGER],
  editProject:   [ROLES.ADMIN, ROLES.MANAGER],
  deleteProject: [ROLES.ADMIN],
  manageMembers: [ROLES.ADMIN],
  changeRoles:   [ROLES.ADMIN],
  addComment:    [ROLES.ADMIN, ROLES.MANAGER, ROLES.MEMBER],
  attachFile:    [ROLES.ADMIN, ROLES.MANAGER],
  addExpense:    [ROLES.ADMIN, ROLES.MANAGER],
  markTask:      [ROLES.ADMIN, ROLES.MANAGER, ROLES.MEMBER],
};

export const can = (role, action) => CAN[action]?.includes(role);

export const STATUS = {
  "Not Started": { color: "#94a3b8", bg: "#1a2535", border: "#94a3b822" },
  "In Progress": { color: "#34d399", bg: "#052e1c", border: "#34d39922" },
  "On Hold":     { color: "#fbbf24", bg: "#2d1f02", border: "#fbbf2422" },
  "Completed":   { color: "#818cf8", bg: "#1e1b4b", border: "#818cf822" },
  "Overdue":     { color: "#f87171", bg: "#2d0a0a", border: "#f8717122" },
};

export const PRIORITY = {
  Low:      { color: "#64748b", icon: "▽" },
  Medium:   { color: "#fbbf24", icon: "◇" },
  High:     { color: "#fb923c", icon: "△" },
  Critical: { color: "#f43f5e", icon: "★" },
};

// Notification type config (icon / color / label) shared by the bell + toast.
export const NOTIF_TYPES = {
  assigned:      { icon: "◈",  color: "#34d399", label: "Assigned"       },
  removed:       { icon: "✕",  color: "#f87171", label: "Removed"        },
  comment:       { icon: "💬", color: "#f472b6", label: "Comment"        },
  task_done:     { icon: "☑",  color: "#fbbf24", label: "Task Completed" },
  status_change: { icon: "⟳",  color: "#38bdf8", label: "Status Update"  },
  deadline:      { icon: "⚑",  color: "#fb923c", label: "Deadline"       },
  member_added:  { icon: "👤", color: "#818cf8", label: "Team Update"    },
  default:       { icon: "●",  color: "#64748b", label: "Notification"   },
};

// Avatar / team colors
export const TC = ["#34d399","#818cf8","#38bdf8","#fbbf24","#f472b6","#fb923c","#a3e635","#e879f9"];

// Pie chart colors
export const PC = ["#64748b","#34d399","#fbbf24","#818cf8","#f87171"];
