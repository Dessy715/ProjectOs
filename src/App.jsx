import { useState, useEffect, useRef, useCallback } from "react";
import { TC }            from "./constants";
import { uid, now }      from "./utils";
import { initWorkspace } from "./firebase/initWorkspace";
import { createCalendarEvent, deleteCalendarEvent } from "./firebase/googleCalendar";
import useAuth           from "./hooks/useAuth";
import useCollection     from "./hooks/useCollection";
import useNotifications  from "./hooks/useNotifications";

import AuthPage          from "./pages/AuthPage";
import NotificationBell  from "./components/NotificationBell";
import NotifToast        from "./components/NotifToast";
import MeetingForm       from "./components/modals/MeetingForm";
import { Av, RolePill }  from "./components/ui";

import ProjectForm from "./components/modals/ProjectForm";
import DetailModal from "./components/modals/DetailModal";
import MemberForm  from "./components/modals/MemberForm";

import DashboardPage from "./pages/DashboardPage";
import BoardPage     from "./pages/BoardPage";
import TimelinePage  from "./pages/TimelinePage";
import CalendarPage  from "./pages/CalendarPage";
import TeamPage      from "./pages/TeamPage";
import ReportsPage   from "./pages/ReportsPage";
import ActivityPage  from "./pages/ActivityPage";

const WS = "workspaces/main";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "◈" },
  { id: "board",     label: "Board",     icon: "▦" },
  { id: "timeline",  label: "Timeline",  icon: "▬" },
  { id: "calendar",  label: "Calendar",  icon: "▣" },
  { id: "team",      label: "Team",      icon: "◎" },
  { id: "reports",   label: "Reports",   icon: "≡" },
  { id: "activity",  label: "Activity",  icon: "◷" },
];

export default function App() {
  // ── Auth ──────────────────────────────────────────────────────
  const { session, authReady, login, signup, loginWithGoogle, logout, getGoogleToken, refreshGoogleToken } = useAuth();

  // ── Data-layer error surfacing ────────────────────────────────
  // useCollection is created before useNotifications (which owns the toast),
  // so route errors through a ref that's filled in once the toast is ready.
  const showToastRef = useRef(null);
  const onDataError = useCallback((err) => {
    showToastRef.current?.({
      title:   "Couldn't save your changes",
      message: err?.message || "The change didn't sync. Please try again.",
      type:    "error",
    });
  }, []);

  // ── Firestore collections ─────────────────────────────────────
  const [projects,   projectOps,  pR] = useCollection(`${WS}/projects`,   onDataError);
  const [members,    memberOps,   mR] = useCollection(`${WS}/members`,    onDataError);
  const [activities, activityOps, aR] = useCollection(`${WS}/activities`, onDataError);
  const [meetings,   meetingOps,  mtR] = useCollection(`${WS}/meetings`,  onDataError);

  // ── Notifications ─────────────────────────────────────────────
  const cu       = session ? members.find(m => m.id === session.memberId) || null : null;
  const cuId     = cu?.id || null;
  const { notifications, unread: notifUnread, notify, markRead, markAllRead, pushStatus, requestPush, toast, showToast } = useNotifications(cuId);

  useEffect(() => { showToastRef.current = showToast; }, [showToast]);

  // ── UI state ──────────────────────────────────────────────────
  const [page,       setPage]   = useState("dashboard");
  const [modal,      setModal]  = useState(null);
  const [sel,        setSel]    = useState(null);
  const [actUnread,  setActUnread] = useState(0);

  useEffect(() => { if (authReady) initWorkspace(); }, [authReady]);

  // ── Activity helper ───────────────────────────────────────────
  const addAct = data => {
    activityOps.add({ id: uid(), ...data, timestamp: now() });
    setActUnread(n => n + 1);
  };

  // ── Notify helpers ────────────────────────────────────────────

  /** Notify every assignee of a project except the actor */
  const notifyAssignees = (project, type, title, message, excludeId = cuId) => {
    const recipients = (project.assignees || []).filter(id => id !== excludeId);
    if (recipients.length)
      notify(recipients, { type, title, message, projectId: project.id, projectName: project.name, actor: cu?.name || "" });
  };

  /** Compare old vs new assignees and fire the right notifications */
  const notifyAssignmentChanges = (oldProject, newAssignees, projectName, projectId) => {
    const oldSet = new Set(oldProject?.assignees || []);
    const newSet = new Set(newAssignees || []);

    // Newly added members
    const added = [...newSet].filter(id => !oldSet.has(id) && id !== cuId);
    if (added.length)
      notify(added, {
        type:        "assigned",
        title:       "You've been assigned to a project",
        message:     `${cu?.name || "Someone"} added you to "${projectName}".`,
        projectId,
        projectName,
        actor:       cu?.name || "",
      });

    // Removed members
    const removed = [...oldSet].filter(id => !newSet.has(id) && id !== cuId);
    if (removed.length)
      notify(removed, {
        type:        "removed",
        title:       "Removed from a project",
        message:     `${cu?.name || "Someone"} removed you from "${projectName}".`,
        projectId,
        projectName,
        actor:       cu?.name || "",
      });
  };

  // ── Project CRUD ──────────────────────────────────────────────
  const saveProject = form => {
    const tags = typeof form.tags === "string" ? form.tags : (form.tags || []).join(",");

    if (modal === "addProject") {
      const np = { ...form, id: uid(), tags, expenses: [], files: [], comments: [] };
      projectOps.add(np);
      addAct({ type: "project_created", message: `Created "${form.name}"`, actor: cu?.name || "", projectId: np.id });

      // Notify all assignees
      const recipients = (np.assignees || []).filter(id => id !== cuId);
      if (recipients.length)
        notify(recipients, {
          type:        "assigned",
          title:       "You've been assigned to a new project",
          message:     `${cu?.name || "Someone"} assigned you to "${form.name}".`,
          projectId:   np.id,
          projectName: form.name,
          actor:       cu?.name || "",
        });

    } else {
      const oldProject = projects.find(p => p.id === sel.id);
      const updated = { ...form, id: sel.id, tags, expenses: sel.expenses || [], files: sel.files || [], comments: sel.comments || [] };
      projectOps.add(updated);
      addAct({ type: "status", message: `Updated "${form.name}"`, actor: cu?.name || "", projectId: sel.id });

      // Notify about assignment changes
      notifyAssignmentChanges(oldProject, form.assignees, form.name, sel.id);

      // Notify about status change
      if (oldProject && oldProject.status !== form.status) {
        const recipients = (form.assignees || []).filter(id => id !== cuId);
        if (recipients.length)
          notify(recipients, {
            type:        "status_change",
            title:       "Project status updated",
            message:     `"${form.name}" status changed from ${oldProject.status} → ${form.status}.`,
            projectId:   sel.id,
            projectName: form.name,
            actor:       cu?.name || "",
          });
      }
    }

    setModal(null); setSel(null);
  };

  const deleteProject = id => {
    const p = projects.find(x => x.id === id);
    projectOps.remove(id);
    if (p) {
      addAct({ type: "status", message: `Deleted "${p.name}"`, actor: cu?.name || "", projectId: id });
      // Notify all assignees
      const recipients = (p.assignees || []).filter(x => x !== cuId);
      if (recipients.length)
        notify(recipients, {
          type:        "removed",
          title:       "A project was deleted",
          message:     `"${p.name}" was deleted by ${cu?.name || "an admin"}.`,
          projectId:   id,
          projectName: p.name,
          actor:       cu?.name || "",
        });
    }
  };

  const updateProject = updated => projectOps.add(updated);

  // ── Member CRUD ───────────────────────────────────────────────
  const saveMember = form => {
    const avatar = form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    memberOps.add({ ...form, id: uid(), avatar });
    addAct({ type: "member", message: `Added ${form.name}`, actor: cu?.name || "" });
    setModal(null);
  };

  const updateMember = updated => memberOps.add(updated);

  const removeMember = id => {
    const m = members.find(x => x.id === id);
    memberOps.remove(id);
    if (m) addAct({ type: "member", message: `Removed ${m.name}`, actor: cu?.name || "" });
  };

  // ── Meeting CRUD ──────────────────────────────────────────────
  const [meetingModal, setMeetingModal] = useState(false);
  const [meetingDate,  setMeetingDate]  = useState(null);
  const [meetingError, setMeetingError] = useState("");

  const openSchedule = (date) => {
    setMeetingDate(date);
    setMeetingModal(true);
    setMeetingError("");
  };

  const saveMeeting = async (form) => {
    setMeetingError("");
    let meetLink  = null;
    let eventId   = null;
    let htmlLink  = null;

    // Try to create Google Calendar event if user has Google token
    let token = getGoogleToken();
    if (token) {
      const attendeeEmails = members
        .filter(m => form.attendeeIds.includes(m.id) && m.email)
        .map(m => m.email);

      let result = await createCalendarEvent(token, {
        title:          form.title,
        description:    form.description,
        date:           form.date,
        startTime:      form.startTime,
        endTime:        form.endTime,
        attendeeEmails,
      });

      // Token expired — try refresh once
      if (!result.ok && result.code === 401) {
        token = await refreshGoogleToken();
        if (token) result = await createCalendarEvent(token, { title: form.title, description: form.description, date: form.date, startTime: form.startTime, endTime: form.endTime, attendeeEmails });
      }

      if (result.ok) {
        meetLink = result.meetLink;
        eventId  = result.eventId;
        htmlLink = result.htmlLink;
      } else {
        setMeetingError(result.error);
        // Continue saving to Firestore even if Google failed
      }
    }

    const project = projects.find(p => p.id === form.projectId);
    const meeting = {
      id:          uid(),
      title:       form.title,
      description: form.description || "",
      date:        form.date,
      startTime:   form.startTime,
      endTime:     form.endTime,
      attendeeIds: form.attendeeIds,
      organizerId: cuId,
      organizerName: cu?.name || "",
      projectId:   form.projectId || null,
      projectName: project?.name || null,
      meetLink,
      googleEventId: eventId,
      googleHtmlLink: htmlLink,
      createdAt:   now(),
    };

    await meetingOps.add(meeting);
    addAct({ type: "project_created", message: `Scheduled "${form.title}"`, actor: cu?.name || "" });

    // Notify attendees (except organiser)
    const recipients = form.attendeeIds.filter(id => id !== cuId);
    if (recipients.length) {
      notify(recipients, {
        type:        "assigned",
        title:       "You've been invited to a meeting",
        message:     `${cu?.name || "Someone"} scheduled "${form.title}" on ${form.date} at ${form.startTime}${meetLink ? " — Meet link ready." : "."}`,
        projectId:   form.projectId || null,
        projectName: project?.name || null,
        actor:       cu?.name || "",
      });
    }

    setMeetingModal(false);
  };

  const deleteMeeting = async (id) => {
    const m = meetings.find(x => x.id === id);
    if (!m) return;
    // Delete from Google Calendar too if we have a token and eventId
    const token = getGoogleToken();
    if (token && m.googleEventId) {
      const res = await deleteCalendarEvent(token, m.googleEventId);
      if (!res.ok) {
        // Local cancellation still proceeds, but let the user know the
        // Google Calendar event may linger instead of failing silently.
        console.warn("[App] Google Calendar event not removed:", res.error);
        showToast({
          title:   "Meeting cancelled",
          message: `Couldn't remove the Google Calendar event: ${res.error || "unknown error"}. You may need to delete it manually.`,
          type:    "error",
        });
      }
    }
    meetingOps.remove(id);
    addAct({ type: "status", message: `Cancelled meeting "${m.title}"`, actor: cu?.name || "" });
  };

  // ── Notification wrapper for DetailModal events ───────────────

  /** Called when someone comments; notifies all assignees except commenter */
  const onComment = (project) => {
    notifyAssignees(project, "comment",
      "New comment on a project",
      `${cu?.name || "Someone"} commented on "${project.name}".`
    );
  };

  /** Called when a task is marked done; notifies all assignees except actor */
  const onTaskDone = (project, taskText) => {
    notifyAssignees(project, "task_done",
      "Task completed",
      `${cu?.name || "Someone"} completed "${taskText}" in "${project.name}".`
    );
  };

  // ── Loading screens ───────────────────────────────────────────
  if (!authReady) {
    return (
      <div style={{ minHeight: "100vh", background: "#060e1a", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "#34d399", fontFamily: "'JetBrains Mono',monospace", fontSize: 11, letterSpacing: 4 }}>LOADING…</div>
      </div>
    );
  }

  if (!session) {
    return <AuthPage onLogin={login} onSignup={signup} onGoogleLogin={loginWithGoogle} />;
  }

  if (!pR || !mR || !aR || !mtR) {
    return (
      <div style={{ minHeight: "100vh", background: "#060e1a", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "#34d399", fontFamily: "'JetBrains Mono',monospace", fontSize: 11, letterSpacing: 4 }}>SYNCING…</div>
      </div>
    );
  }

  const cuIdx        = members.findIndex(m => m.id === cu?.id);
  const navWithBadge = NAV.map(n => n.id === "activity" ? { ...n, badge: actUnread } : n);

  return (
    <div style={{ minHeight: "100vh", background: "#060e1a", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #060e1a; }
        ::-webkit-scrollbar-thumb { background: #1a2535; border-radius: 3px; }
        input[type=date]::-webkit-calendar-picker-indicator { filter: invert(1) opacity(.4); }
      `}</style>

      {/* ── Navbar ── */}
      <div style={{ borderBottom: "1px solid #0e1e30", background: "#060e1a", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 22px", display: "flex", alignItems: "center", gap: 4, height: 54 }}>

          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 24, flexShrink: 0 }}>
            <div style={{ width: 28, height: 28, background: "linear-gradient(135deg,#059669,#34d399)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, color: "#060e1a" }}>◈</div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 800, color: "#e2e8f0", letterSpacing: -0.5 }}>ProjectOS</span>
          </div>

          {/* Nav items */}
          <div style={{ display: "flex", gap: 2, flex: 1, overflowX: "auto" }}>
            {navWithBadge.map(n => {
              const act = page === n.id;
              return (
                <button key={n.id}
                  onClick={() => { setPage(n.id); if (n.id === "activity") setActUnread(0); }}
                  style={{ padding: "5px 13px", border: "none", cursor: "pointer", borderRadius: 7, fontFamily: "'JetBrains Mono',monospace", fontSize: 9, fontWeight: 700, background: act ? "#0d1f14" : "transparent", color: act ? "#34d399" : "#334155", transition: "all .15s", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 5, position: "relative" }}>
                  <span style={{ fontSize: 11 }}>{n.icon}</span>{n.label}
                  {n.badge > 0 && (
                    <span style={{ position: "absolute", top: 1, right: 1, width: 13, height: 13, borderRadius: "50%", background: "#f43f5e", color: "#fff", fontSize: 7, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {n.badge > 9 ? "9+" : n.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right side: bell + user + logout */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, marginLeft: 10 }}>

            {/* Notification bell */}
            <NotificationBell
              notifications={notifications}
              unread={notifUnread}
              onMarkRead={markRead}
              onMarkAllRead={markAllRead}
            />

            {/* Avatar + name */}
            <Av init={cu?.avatar || "?"} size={28} color={TC[cuIdx >= 0 ? cuIdx % TC.length : 0]} />
            <div style={{ lineHeight: 1.3 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", whiteSpace: "nowrap" }}>{cu?.name || "—"}</div>
              <RolePill role={cu?.role || "Member"} />
            </div>

            {/* Sign out */}
            <button onClick={logout}
              style={{ background: "#0a1220", border: "1px solid #1a2535", color: "#475569", borderRadius: 7, padding: "6px 11px", cursor: "pointer", fontSize: 10, fontFamily: "'JetBrains Mono',monospace", marginLeft: 4, transition: "all .15s" }}
              onMouseEnter={e => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.borderColor = "#f8717144"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "#475569"; e.currentTarget.style.borderColor = "#1a2535"; }}>
              ⎋ Sign out
            </button>
          </div>
        </div>
      </div>

      {/* ── Page content ── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "24px 22px" }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, color: "#e2e8f0", letterSpacing: -0.5 }}>
            {NAV.find(n => n.id === page)?.label}
          </h1>
          <p style={{ color: "#334155", fontSize: 10, fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>
            Logged in as <span style={{ color: "#34d399" }}>{cu?.name || "—"}</span>
          </p>
        </div>

        {page === "dashboard" && <DashboardPage projects={projects} members={members} />}
        {page === "board"     && <BoardPage projects={projects} members={members} currentUser={cu} onOpen={p => { setSel(p); setModal("detail"); }} onDelete={deleteProject} onAdd={() => setModal("addProject")} />}
        {page === "timeline"  && <TimelinePage projects={projects} />}
        {page === "calendar"  && <CalendarPage projects={projects} meetings={meetings} members={members} currentUser={cu} onSchedule={openSchedule} onDeleteMeeting={deleteMeeting} />}
        {page === "team"      && <TeamPage members={members} projects={projects} currentUser={cu} onAdd={() => setModal("addMember")} onUpdate={updateMember} onRemove={removeMember} />}
        {page === "reports"   && <ReportsPage projects={projects} members={members} />}
        {page === "activity"  && <ActivityPage activities={activities} projects={projects} />}
      </div>

      {/* ── Modals ── */}
      {(modal === "addProject" || modal === "editProject") && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.78)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}
          onClick={() => { setModal(null); setSel(null); }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#0a1220", border: "1px solid #1e293b", borderRadius: 16, width: "100%", maxWidth: 540, maxHeight: "92vh", overflow: "auto", boxShadow: "0 32px 100px rgba(0,0,0,.6)" }}>
            <div style={{ padding: "20px 26px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: "#0a1220", zIndex: 10 }}>
              <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 17, fontWeight: 800, color: "#e2e8f0" }}>{modal === "addProject" ? "New Project" : "Edit Project"}</span>
              <button onClick={() => { setModal(null); setSel(null); }} style={{ background: "none", border: "none", color: "#475569", fontSize: 19, cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ padding: "22px 26px" }}>
              <ProjectForm initial={modal === "editProject" ? sel : null} members={members} currentUser={cu} onSave={saveProject} onClose={() => { setModal(null); setSel(null); }} />
            </div>
          </div>
        </div>
      )}

      {modal === "detail" && sel && (
        <DetailModal
          project={projects.find(p => p.id === sel.id) || sel}
          members={members}
          currentUser={cu}
          onClose={() => { setModal(null); setSel(null); }}
          onUpdate={updateProject}
          onDelete={deleteProject}
          onEdit={() => setModal("editProject")}
          addAct={addAct}
          onComment={onComment}
          onTaskDone={onTaskDone}
        />
      )}

      {modal === "addMember" && <MemberForm onSave={saveMember} onClose={() => setModal(null)} />}

      {/* ── Meeting modal ── */}
      {meetingModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.78)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}
          onClick={() => setMeetingModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#0a1220", border: "1px solid #1e293b", borderRadius: 16, width: "100%", maxWidth: 580, maxHeight: "92vh", overflow: "auto", boxShadow: "0 32px 100px rgba(0,0,0,.6)" }}>
            <div style={{ padding: "20px 26px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: "#0a1220", zIndex: 10 }}>
              <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 17, fontWeight: 800, color: "#e2e8f0" }}>🎥 Schedule Meeting</span>
              <button onClick={() => setMeetingModal(false)} style={{ background: "none", border: "none", color: "#475569", fontSize: 19, cursor: "pointer" }}>✕</button>
            </div>
            {meetingError && (
              <div style={{ margin: "14px 26px 0", padding: "10px 14px", borderRadius: 8, background: "#2d1f02", border: "1px solid #fbbf2433" }}>
                <span style={{ fontSize: 11, color: "#fbbf24", fontFamily: "'JetBrains Mono',monospace" }}>⚠ Google Calendar: {meetingError} — meeting saved without Meet link.</span>
              </div>
            )}
            <MeetingForm
              members={members}
              projects={projects}
              currentUser={cu}
              googleConnected={!!getGoogleToken()}
              onSave={saveMeeting}
              onClose={() => setMeetingModal(false)}
            />
          </div>
        </div>
      )}

      {/* ── Foreground push toast ── */}
      {toast && <NotifToast toast={toast} onClose={() => {}} />}

      {/* ── Push permission prompt (shows once if not yet decided) ── */}
      {pushStatus === "idle" && Notification?.permission === "default" && (
        <div style={{ position: "fixed", bottom: 24, left: 24, zIndex: 300, background: "#0a1220", border: "1px solid #1a2535", borderRadius: 13, padding: "16px 20px", boxShadow: "0 16px 60px rgba(0,0,0,.6)", maxWidth: 340, animation: "slideUp .3s ease" }}>
          <style>{`@keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }`}</style>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#e2e8f0", fontFamily: "'Syne',sans-serif", marginBottom: 5 }}>🔔 Enable push notifications</div>
          <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Syne',sans-serif", lineHeight: 1.5, marginBottom: 14 }}>Get notified when you're assigned to projects, someone comments, or tasks are completed — even when this tab is closed.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={requestPush}
              style={{ flex: 1, padding: "8px", borderRadius: 7, border: "none", background: "linear-gradient(135deg,#059669,#34d399)", color: "#060e1a", fontSize: 11, fontWeight: 800, fontFamily: "'JetBrains Mono',monospace", cursor: "pointer" }}>
              Allow
            </button>
            <button onClick={() => { /* dismiss — will not show again this session */ document.querySelector("[data-push-prompt]")?.remove(); }}
              style={{ padding: "8px 14px", borderRadius: 7, border: "1px solid #1a2535", background: "transparent", color: "#475569", fontSize: 11, fontFamily: "'JetBrains Mono',monospace", cursor: "pointer" }}>
              Later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
