import { useState } from "react";

/* ─────────────────────────────────────────────────────────────
   PASSWORD STRENGTH
   Returns { score 0-4, label, color, checks[] }
───────────────────────────────────────────────────────────── */
const checkPassword = (pw) => {
  const checks = [
    { label: "At least 8 characters",          pass: pw.length >= 8 },
    { label: "Uppercase letter (A-Z)",          pass: /[A-Z]/.test(pw) },
    { label: "Lowercase letter (a-z)",          pass: /[a-z]/.test(pw) },
    { label: "Number (0-9)",                    pass: /\d/.test(pw) },
    { label: "Special character (!@#$…)",       pass: /[^A-Za-z0-9]/.test(pw) },
  ];
  const score = checks.filter(c => c.pass).length;
  const levels = [
    { label: "Too weak",  color: "#f87171" },
    { label: "Weak",      color: "#f87171" },
    { label: "Fair",      color: "#fbbf24" },
    { label: "Good",      color: "#34d399" },
    { label: "Strong",    color: "#34d399" },
  ];
  return { score, checks, ...levels[score] };
};

/* ─────────────────────────────────────────────────────────────
   SHARED PRIMITIVES
───────────────────────────────────────────────────────────── */
const Field = ({ label, error, hint, children }) => (
  <div style={{ marginBottom: 18 }}>
    <label style={{ display: "block", fontSize: 9, letterSpacing: 1.8, color: "#475569", fontFamily: "'JetBrains Mono',monospace", textTransform: "uppercase", marginBottom: 7 }}>
      {label}
    </label>
    {children}
    {hint  && !error && <div style={{ fontSize: 10, color: "#334155", fontFamily: "'JetBrains Mono',monospace", marginTop: 5 }}>{hint}</div>}
    {error && <div style={{ fontSize: 10, color: "#f87171", fontFamily: "'JetBrains Mono',monospace", marginTop: 5 }}>⚠ {error}</div>}
  </div>
);

/* Plain text / email input */
const Input = ({ type = "text", value, onChange, placeholder, autoComplete, maxLength }) => {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type} value={value} onChange={onChange}
      placeholder={placeholder} autoComplete={autoComplete}
      maxLength={maxLength}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={{
        width: "100%", padding: "11px 14px", borderRadius: 8,
        background: "#060e1a",
        border: `1px solid ${focused ? "#34d399" : "#1a2535"}`,
        color: "#e2e8f0", fontSize: 13, fontFamily: "'Syne',sans-serif",
        outline: "none", boxSizing: "border-box", transition: "border-color .2s",
        boxShadow: focused ? "0 0 0 3px #34d39912" : "none",
      }}
    />
  );
};

/* Password input with show/hide toggle */
const PasswordInput = ({ value, onChange, placeholder, autoComplete, maxLength }) => {
  const [show,    setShow]    = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input
        type={show ? "text" : "password"}
        value={value} onChange={onChange}
        placeholder={placeholder} autoComplete={autoComplete}
        maxLength={maxLength}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          width: "100%", padding: "11px 44px 11px 14px", borderRadius: 8,
          background: "#060e1a",
          border: `1px solid ${focused ? "#34d399" : "#1a2535"}`,
          color: "#e2e8f0", fontSize: 13, fontFamily: "'Syne',sans-serif",
          outline: "none", boxSizing: "border-box", transition: "border-color .2s",
          boxShadow: focused ? "0 0 0 3px #34d39912" : "none",
        }}
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        title={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
          background: "none", border: "none", cursor: "pointer",
          color: show ? "#34d399" : "#334155", fontSize: 14, lineHeight: 1,
          transition: "color .15s", padding: 2,
        }}
        onMouseEnter={e => e.currentTarget.style.color = "#64748b"}
        onMouseLeave={e => e.currentTarget.style.color = show ? "#34d399" : "#334155"}
      >
        {show ? "🙈" : "👁"}
      </button>
    </div>
  );
};

/* Password strength bar + checklist */
const StrengthMeter = ({ password }) => {
  if (!password) return null;
  const { score, label, color, checks } = checkPassword(password);

  return (
    <div style={{ marginTop: 10 }}>
      {/* Bar */}
      <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} style={{
            flex: 1, height: 3, borderRadius: 3,
            background: i < score ? color : "#1a2535",
            transition: "background .3s",
          }} />
        ))}
      </div>

      {/* Label */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 9, color, fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, letterSpacing: 1 }}>
          {label.toUpperCase()}
        </span>
        <span style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>
          {score}/5
        </span>
      </div>

      {/* Checklist */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3px 10px" }}>
        {checks.map(c => (
          <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ fontSize: 9, color: c.pass ? "#34d399" : "#334155", transition: "color .2s" }}>
              {c.pass ? "✓" : "○"}
            </span>
            <span style={{ fontSize: 9, color: c.pass ? "#64748b" : "#334155", fontFamily: "'JetBrains Mono',monospace", transition: "color .2s" }}>
              {c.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SubmitBtn = ({ label, loading, onClick, disabled }) => (
  <button onClick={onClick} disabled={loading || disabled}
    style={{
      width: "100%", padding: "13px", borderRadius: 8, border: "none",
      background: (loading || disabled) ? "#1a2535" : "linear-gradient(135deg,#059669,#34d399)",
      color: (loading || disabled) ? "#475569" : "#060e1a",
      fontSize: 12, fontWeight: 800, fontFamily: "'JetBrains Mono',monospace",
      letterSpacing: 1.5, cursor: (loading || disabled) ? "not-allowed" : "pointer",
      transition: "all .2s",
    }}
    onMouseEnter={e => { if (!loading && !disabled) e.currentTarget.style.opacity = "0.88"; }}
    onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}>
    {label}
  </button>
);

const ErrorBox = ({ msg }) => !msg ? null : (
  <div style={{ padding: "10px 14px", borderRadius: 8, background: "#2d0a0a", border: "1px solid #f8717133", marginBottom: 18 }}>
    <span style={{ fontSize: 11, color: "#f87171", fontFamily: "'JetBrains Mono',monospace" }}>⚠ {msg}</span>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   LOGIN FORM
───────────────────────────────────────────────────────────── */
const LoginForm = ({ onLogin, onSwitch }) => {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const validate = () => {
    if (!email.trim())  return "Please enter your email.";
    if (!password)      return "Please enter your password.";
    return null;
  };

  const handle = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true); setError("");
    const result = await onLogin(email, password);
    if (!result.ok) { setError(result.error); setLoading(false); }
  };

  const onKey = e => { if (e.key === "Enter") handle(); };

  return (
    <div>
      <Field label="Email">
        <Input
          type="email" value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@company.com"
          autoComplete="email" maxLength={254}
        />
      </Field>
      <Field label="Password">
        <PasswordInput
          value={password}
          onChange={e => { setPassword(e.target.value); if (error) setError(""); }}
          placeholder="••••••••"
          autoComplete="current-password" maxLength={128}
        />
      </Field>
      <ErrorBox msg={error} />
      <SubmitBtn label={loading ? "SIGNING IN…" : "SIGN IN →"} loading={loading} onClick={handle} />
      <div style={{ marginTop: 24, textAlign: "center" }}>
        <span style={{ fontSize: 11, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>No account yet? </span>
        <button onClick={onSwitch} style={{ background: "none", border: "none", color: "#34d399", fontSize: 11, fontFamily: "'JetBrains Mono',monospace", cursor: "pointer", fontWeight: 700 }}>
          Sign up
        </button>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   SIGNUP FORM
   Role field removed — all new users are Members.
   Admins can promote them from the Team page.
───────────────────────────────────────────────────────────── */
const SignupForm = ({ onSignup, onSwitch }) => {
  const [form,    setForm]    = useState({ name: "", email: "", password: "", confirm: "", jobTitle: "" });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const e = {};

    // Name
    if (!form.name.trim())
      e.name = "Full name is required.";
    else if (form.name.trim().length < 2)
      e.name = "Name must be at least 2 characters.";
    else if (form.name.trim().length > 80)
      e.name = "Name must be under 80 characters.";

    // Email
    if (!form.email.trim())
      e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()))
      e.email = "Enter a valid email address.";

    // Password
    const { score } = checkPassword(form.password);
    if (!form.password)
      e.password = "Password is required.";
    else if (form.password.length < 6)
      e.password = "Minimum 6 characters.";
    else if (score < 2)
      e.password = "Password is too weak — add uppercase, numbers or symbols.";

    // Confirm
    if (form.password && form.confirm !== form.password)
      e.confirm = "Passwords don't match.";

    return e;
  };

  const handle = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true); setErrors({});
    // role is intentionally NOT passed — useAuth.js enforces Member server-side
    const result = await onSignup({ name: form.name.trim(), email: form.email.trim(), password: form.password, jobTitle: form.jobTitle.trim() });
    if (!result.ok) { setErrors({ general: result.error }); setLoading(false); }
  };

  const { score: pwScore } = checkPassword(form.password);
  const canSubmit = !loading && form.name && form.email && form.password && form.confirm;

  return (
    <div>
      {/* Name + Job Title */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="Full Name *" error={errors.name}>
          <Input value={form.name} onChange={f("name")} placeholder="Kofi Mensah" maxLength={80} />
        </Field>
        <Field label="Job Title">
          <Input value={form.jobTitle} onChange={f("jobTitle")} placeholder="Software Engineer" maxLength={80} />
        </Field>
      </div>

      {/* Email */}
      <Field label="Email *" error={errors.email}>
        <Input type="email" value={form.email} onChange={f("email")} placeholder="you@company.com" autoComplete="email" maxLength={254} />
      </Field>

      {/* Role notice — replaces the old dropdown */}
      <div style={{ marginBottom: 18, padding: "10px 14px", borderRadius: 8, background: "#0d1525", border: "1px solid #1a2535", display: "flex", alignItems: "flex-start", gap: 9 }}>
        <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>🔒</span>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#64748b", fontFamily: "'JetBrains Mono',monospace", marginBottom: 3 }}>ROLE: MEMBER</div>
          <div style={{ fontSize: 10, color: "#334155", fontFamily: "'Syne',sans-serif", lineHeight: 1.5 }}>
            New accounts start as Members. An Admin can promote you to Manager or Admin from the Team page.
          </div>
        </div>
      </div>

      {/* Password */}
      <Field label="Password *" error={errors.password}>
        <PasswordInput
          value={form.password} onChange={f("password")}
          placeholder="Create a strong password"
          autoComplete="new-password" maxLength={128}
        />
        <StrengthMeter password={form.password} />
      </Field>

      {/* Confirm password */}
      <Field label="Confirm Password *" error={errors.confirm}>
        <PasswordInput
          value={form.confirm} onChange={f("confirm")}
          placeholder="Repeat your password"
          autoComplete="new-password" maxLength={128}
        />
        {/* Match indicator */}
        {form.confirm && form.password && (
          <div style={{ marginTop: 5, fontSize: 10, fontFamily: "'JetBrains Mono',monospace", color: form.confirm === form.password ? "#34d399" : "#f87171" }}>
            {form.confirm === form.password ? "✓ Passwords match" : "✕ Passwords don't match"}
          </div>
        )}
      </Field>

      <ErrorBox msg={errors.general} />

      <SubmitBtn
        label={loading ? "CREATING ACCOUNT…" : "CREATE ACCOUNT →"}
        loading={loading}
        disabled={!canSubmit}
        onClick={handle}
      />

      <div style={{ marginTop: 24, textAlign: "center" }}>
        <span style={{ fontSize: 11, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>Already have an account? </span>
        <button onClick={onSwitch} style={{ background: "none", border: "none", color: "#34d399", fontSize: 11, fontFamily: "'JetBrains Mono',monospace", cursor: "pointer", fontWeight: 700 }}>
          Sign in
        </button>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   DECORATIVE BACKGROUND
───────────────────────────────────────────────────────────── */
const GridBg = () => (
  <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}>
    <defs>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#1a2535" strokeWidth="0.5" />
      </pattern>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%"   stopColor="#34d399" stopOpacity="0.04" />
        <stop offset="100%" stopColor="#060e1a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#grid)" opacity="0.6" />
    <rect width="100%" height="100%" fill="url(#glow)" />
  </svg>
);

const StatPillar = ({ label, value, color, delay }) => (
  <div style={{ padding: "18px 22px", borderRadius: 10, background: "#0a1220", border: "1px solid #1a2535", animation: "fadeUp .6s ease both", animationDelay: delay }}>
    <div style={{ fontSize: 8, color: "#334155", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 2, marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: 26, fontWeight: 800, color, fontFamily: "'Syne',sans-serif", lineHeight: 1 }}>{value}</div>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   GOOGLE SIGN-IN BUTTON
───────────────────────────────────────────────────────────── */
const GoogleSignInBtn = ({ onGoogleLogin }) => {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handle = async () => {
    setLoading(true); setError("");
    const result = await onGoogleLogin();
    if (!result.ok) { setError(result.error); setLoading(false); }
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <button onClick={handle} disabled={loading}
        style={{ width: "100%", padding: "12px", borderRadius: 8, border: "1px solid #1a2535", background: loading ? "#0d1525" : "#0a1220", color: loading ? "#475569" : "#e2e8f0", fontSize: 12, fontWeight: 700, fontFamily: "'Syne',sans-serif", cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "all .2s" }}
        onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor = "#34d39944"; e.currentTarget.style.background = "#0d1525"; }}}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "#1a2535"; e.currentTarget.style.background = loading ? "#0d1525" : "#0a1220"; }}>
        {/* Google G icon */}
        {!loading && (
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
            <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2.01c-.72.48-1.63.77-2.7.77-2.08 0-3.84-1.4-4.47-3.29H1.82v2.07A8 8 0 0 0 8.98 17z"/>
            <path fill="#FBBC05" d="M4.51 10.53c-.16-.48-.25-.98-.25-1.53s.09-1.06.25-1.53V5.4H1.82A8 8 0 0 0 .98 9c0 1.29.31 2.51.84 3.6l2.69-2.07z"/>
            <path fill="#EA4335" d="M8.98 3.58c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 8.98 1a8 8 0 0 0-7.16 4.4l2.69 2.07c.63-1.89 2.38-3.29 4.47-3.29z"/>
          </svg>
        )}
        {loading ? "Signing in…" : "Continue with Google"}
      </button>
      {error && <div style={{ fontSize: 10, color: "#f87171", fontFamily: "'JetBrains Mono',monospace", marginTop: 6, textAlign: "center" }}>⚠ {error}</div>}
      <div style={{ fontSize: 9, color: "#1e293b", fontFamily: "'JetBrains Mono',monospace", textAlign: "center", marginTop: 7 }}>
        Recommended — required for Google Meet integration
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   AUTH PAGE
───────────────────────────────────────────────────────────── */
const AuthPage = ({ onLogin, onSignup, onGoogleLogin }) => {
  const [mode, setMode] = useState("login");

  return (
    <div style={{ minHeight: "100vh", background: "#060e1a", display: "flex", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::placeholder { color: #334155 !important; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #060e1a; }
        ::-webkit-scrollbar-thumb { background: #1a2535; border-radius: 3px; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin   { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
      `}</style>

      <GridBg />

      {/* ── Left branding panel ── */}
      <div style={{ flex: "0 0 460px", padding: "48px 52px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", zIndex: 1, borderRight: "1px solid #0e1e30" }}>
        <div style={{ animation: "fadeUp .5s ease both" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 48 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#059669,#34d399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 900, color: "#060e1a", boxShadow: "0 0 24px #34d39930" }}>◈</div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 800, color: "#e2e8f0", letterSpacing: -0.5 }}>ProjectOS</span>
          </div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 36, fontWeight: 800, color: "#e2e8f0", lineHeight: 1.15, letterSpacing: -1.5, marginBottom: 16 }}>
            Manage projects<br /><span style={{ color: "#34d399" }}>without the chaos.</span>
          </h1>
          <p style={{ fontSize: 13, color: "#475569", fontFamily: "'Syne',sans-serif", lineHeight: 1.7 }}>
            Track budgets, deadlines, and your whole team — all in one dark, focused workspace.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <StatPillar label="ACTIVE PROJECTS" value="5"      color="#34d399" delay=".1s" />
          <StatPillar label="TEAM MEMBERS"    value="5"      color="#818cf8" delay=".2s" />
          <StatPillar label="TASKS TRACKED"   value="28"     color="#38bdf8" delay=".3s" />
          <StatPillar label="TOTAL BUDGET"    value="$75.5k" color="#fbbf24" delay=".4s" />
        </div>

        <div style={{ position: "absolute", bottom: -80, left: -80, width: 300, height: 300, borderRadius: "50%", border: "1px solid #1a2535", animation: "spin 30s linear infinite", opacity: 0.3 }} />
        <div style={{ position: "absolute", bottom: -40, left: -40, width: 200, height: 200, borderRadius: "50%", border: "1px dashed #34d39930", animation: "spin 20s linear infinite reverse" }} />
      </div>

      {/* ── Right form panel ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 32px", position: "relative", zIndex: 1, overflowY: "auto" }}>
        <div style={{ width: "100%", maxWidth: 480, background: "#0a1220", border: "1px solid #1a2535", borderRadius: 18, padding: "40px 44px", boxShadow: "0 40px 120px rgba(0,0,0,.5)", animation: "fadeUp .5s ease .1s both" }}>

          {/* Mode tabs */}
          <div style={{ display: "flex", background: "#060e1a", borderRadius: 9, padding: 4, marginBottom: 36, border: "1px solid #1a2535" }}>
            {[["login","Sign In"],["signup","Sign Up"]].map(([key, label]) => (
              <button key={key} onClick={() => setMode(key)}
                style={{ flex: 1, padding: "9px", border: "none", borderRadius: 7, cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: 10, fontWeight: 700, letterSpacing: 1, transition: "all .2s", background: mode === key ? "#0d1f14" : "transparent", color: mode === key ? "#34d399" : "#334155" }}>
                {label.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Google sign-in */}
          <GoogleSignInBtn onGoogleLogin={onGoogleLogin} />

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <div style={{ flex: 1, height: 1, background: "#1a2535" }} />
            <span style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1 }}>OR</span>
            <div style={{ flex: 1, height: 1, background: "#1a2535" }} />
          </div>

          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, color: "#e2e8f0", letterSpacing: -0.5, marginBottom: 6 }}>
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p style={{ fontSize: 11, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>
              {mode === "login"
                ? "Enter your credentials to access your workspace."
                : "All new accounts start as Members. Admins can promote roles."}
            </p>
          </div>

          {mode === "login"
            ? <LoginForm  onLogin={onLogin}   onSwitch={() => setMode("signup")} />
            : <SignupForm onSignup={onSignup} onSwitch={() => setMode("login")}  />
          }
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
