const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { initializeApp }    = require("firebase-admin/app");
const { getFirestore }     = require("firebase-admin/firestore");
const { getMessaging }     = require("firebase-admin/messaging");
const { Resend }           = require("resend");

initializeApp();

const db        = getFirestore();
const messaging = getMessaging();

// ─────────────────────────────────────────────────────────────────
//  Set these in Firebase environment config:
//  firebase functions:secrets:set RESEND_API_KEY
//  firebase functions:secrets:set APP_URL
// ─────────────────────────────────────────────────────────────────
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const APP_URL        = process.env.APP_URL || "https://projectos-eeb77.web.app";
const FROM_EMAIL     = "ProjectOS <notifications@yourdomain.com>";

// Notification type → human label + icon
const TYPE_META = {
  assigned:      { label: "You've been assigned",    icon: "📋", color: "#34d399" },
  removed:       { label: "Removed from project",    icon: "🚫", color: "#f87171" },
  comment:       { label: "New comment",             icon: "💬", color: "#f472b6" },
  task_done:     { label: "Task completed",          icon: "✅", color: "#fbbf24" },
  status_change: { label: "Status updated",          icon: "🔄", color: "#38bdf8" },
  deadline:      { label: "Deadline approaching",   icon: "⚠️", color: "#fb923c" },
  member_added:  { label: "Team update",             icon: "👤", color: "#818cf8" },
  default:       { label: "Notification",            icon: "🔔", color: "#64748b" },
};

// Escape user-supplied text so it can't inject markup into the email HTML.
const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));

// ── Email HTML template ──────────────────────────────────────────
const buildEmailHtml = ({ title, message, projectName, actor, type, appUrl }) => {
  const meta = TYPE_META[type] || TYPE_META.default;
  const safeTitle       = escapeHtml(title);
  const safeMessage     = escapeHtml(message);
  const safeProjectName = escapeHtml(projectName);
  const safeActor       = escapeHtml(actor);
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width" />
  <style>
    body { margin:0; padding:0; background:#060e1a; font-family:'Helvetica Neue',Arial,sans-serif; }
    .wrap { max-width:560px; margin:0 auto; padding:40px 20px; }
    .card { background:#0a1220; border:1px solid #1a2535; border-radius:16px; overflow:hidden; }
    .header { padding:28px 32px 24px; border-bottom:1px solid #1a2535; }
    .logo { display:flex; align-items:center; gap:10px; margin-bottom:24px; }
    .logo-icon { width:36px; height:36px; background:linear-gradient(135deg,#059669,#34d399); border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:18px; font-weight:900; color:#060e1a; text-align:center; line-height:36px; }
    .logo-text { font-size:18px; font-weight:800; color:#e2e8f0; letter-spacing:-0.5px; }
    .badge { display:inline-block; background:${meta.color}18; border:1px solid ${meta.color}30; color:${meta.color}; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; letter-spacing:0.5px; margin-bottom:14px; }
    .body { padding:28px 32px; }
    .title { font-size:20px; font-weight:800; color:#e2e8f0; margin:0 0 10px; line-height:1.3; }
    .message { font-size:14px; color:#64748b; line-height:1.7; margin:0 0 20px; }
    .meta-box { background:#060e1a; border:1px solid #1a2535; border-radius:8px; padding:14px 16px; margin-bottom:24px; }
    .meta-row { display:flex; justify-content:space-between; font-size:11px; margin-bottom:6px; }
    .meta-row:last-child { margin-bottom:0; }
    .meta-label { color:#475569; font-weight:600; }
    .meta-value { color:#94a3b8; }
    .btn { display:inline-block; background:linear-gradient(135deg,#059669,#34d399); color:#060e1a; text-decoration:none; padding:12px 28px; border-radius:8px; font-size:13px; font-weight:800; letter-spacing:0.5px; }
    .footer { padding:20px 32px; border-top:1px solid #1a2535; font-size:10px; color:#334155; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="header">
        <div class="logo">
          <div class="logo-icon">◈</div>
          <span class="logo-text">ProjectOS</span>
        </div>
        <div class="badge">${meta.icon}&nbsp;&nbsp;${meta.label.toUpperCase()}</div>
        <h1 class="title">${safeTitle}</h1>
        <p class="message">${safeMessage}</p>
      </div>
      <div class="body">
        ${safeProjectName ? `
        <div class="meta-box">
          ${safeProjectName ? `<div class="meta-row"><span class="meta-label">Project</span><span class="meta-value">${safeProjectName}</span></div>` : ""}
          ${safeActor      ? `<div class="meta-row"><span class="meta-label">By</span><span class="meta-value">${safeActor}</span></div>` : ""}
        </div>` : ""}
        <a href="${encodeURI(appUrl)}" class="btn">Open ProjectOS →</a>
      </div>
      <div class="footer">
        You received this because you are a member of a ProjectOS workspace.<br/>
        Log in to manage your notification preferences.
      </div>
    </div>
  </div>
</body>
</html>`;
};

// ── Main Cloud Function ──────────────────────────────────────────
exports.onNotificationCreated = onDocumentCreated(
  "workspaces/main/notifications/{notifId}",
  async (event) => {
    const notif = event.data?.data();
    if (!notif) return;

    const { recipientId, title, message, type, projectName, actor } = notif;
    if (!recipientId) return;

    // Fetch recipient's member doc (has email + fcmToken)
    const memberSnap = await db
      .doc(`workspaces/main/members/${recipientId}`)
      .get();

    if (!memberSnap.exists) return;
    const member = memberSnap.data();

    const results = await Promise.allSettled([
      // ── Send email ─────────────────────────────────────────────
      sendEmail({ member, title, message, type, projectName, actor }),
      // ── Send push ──────────────────────────────────────────────
      sendPush({ member, title, message, type, projectName }),
    ]);

    results.forEach((r, i) => {
      if (r.status === "rejected")
        console.error(`[onNotificationCreated] task ${i} failed:`, r.reason);
    });
  }
);

// ── Email sender ─────────────────────────────────────────────────
async function sendEmail({ member, title, message, type, projectName, actor }) {
  if (!member.email) return;
  if (!RESEND_API_KEY) { console.warn("RESEND_API_KEY not set — skipping email"); return; }

  const resend = new Resend(RESEND_API_KEY);

  await resend.emails.send({
    from:    FROM_EMAIL,
    to:      member.email,
    subject: `${title} — ProjectOS`,
    html:    buildEmailHtml({ title, message, projectName, actor, type, appUrl: APP_URL }),
  });

  console.log(`[email] sent to ${member.email}`);
}

// ── Push sender ───────────────────────────────────────────────────
async function sendPush({ member, title, message, type, projectName }) {
  if (!member.fcmToken) return;

  const meta = TYPE_META[type] || TYPE_META.default;

  await messaging.send({
    token: member.fcmToken,
    notification: {
      title,
      body: message,
    },
    webpush: {
      notification: {
        title,
        body:  message,
        icon:  "/icon-192.png",
        badge: "/icon-192.png",
        data:  { url: APP_URL },
        actions: [
          { action: "open", title: "Open ProjectOS" },
          { action: "dismiss", title: "Dismiss" },
        ],
      },
      fcmOptions: { link: APP_URL },
    },
    data: {
      type:        type || "default",
      projectName: projectName || "",
      url:         APP_URL,
    },
  });

  console.log(`[push] sent to ${member.name} (${member.fcmToken.slice(0, 12)}…)`);
}
