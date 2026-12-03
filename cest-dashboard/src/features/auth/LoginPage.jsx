import { useMemo, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Sun, Moon, ArrowUpRight, AlertCircle, X, Lock } from "lucide-react";
import { useAuth } from "../../shared/hooks/useAuth.jsx";
import dostLogo from "../../dost logo.png";
import cestLogo from "../../Cest Logo.png";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validators = {
  email: (v) => {
    if (!v.trim()) return "Enter your work email.";
    if (!EMAIL_RE.test(v.trim())) return "Use a valid email, e.g. name@dost.gov.ph";
    return "";
  },
  password: (v) => (v ? "" : "Enter your password."),
  first: (v) => (v.trim() ? "" : "Enter your first name."),
  last: (v) => (v.trim() ? "" : "Enter your last name."),
};

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic barcode widths so the badge reacts as you type. */
function barcodeFor(seed) {
  let s = hashString(seed || "cest") || 1;
  const bars = [];
  for (let i = 0; i < 44; i += 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    bars.push(1 + (s >>> 28) % 4);
  }
  return bars;
}

function displayName(email) {
  const local = (email.split("@")[0] || "").trim();
  const parts = local.split(/[._-]+/).filter(Boolean).slice(0, 2);
  return parts.join(" ").toUpperCase();
}

const mapAuthError = (err) => {
  const m = err.message || "";
  if (m.includes("Invalid login credentials") || m.includes("invalid_credentials") || m.includes("Invalid email or password")) {
    return "Invalid email or password. Please check your credentials and try again.";
  }
  if (m.includes("Email not confirmed")) return "Please check your email and confirm your account before signing in.";
  if (m.includes("Too many requests")) return "Too many login attempts. Please wait a moment and try again.";
  if (m.includes("User not found") || m.includes("user_not_found")) return "No account found with this email address.";
  if (m.includes("network") || m.includes("fetch")) return "Network error. Please check your connection and try again.";
  return m || "Failed to sign in";
};

function Badge({ role, name, idCode, bars, today }) {
  return (
    <div className="id-badge" aria-hidden="true">
      <div className="id-band">
        <span className="id-slot" />
        <div className="flex items-center gap-2">
          <span className="id-logo">
            <img src={dostLogo} alt="" />
          </span>
          <span className="id-logo">
            <img src={cestLogo} alt="" />
          </span>
        </div>
        <span className="id-tag">{role}</span>
      </div>

      <div className="id-body">
        <div className="id-avatar">{(name || "?").charAt(0)}</div>

        <div>
          <p className="id-cap">Name</p>
          <p className={`id-name ${name ? "" : "is-empty"}`}>{name || "Your name"}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="id-cap">Agency</p>
            <p className="id-val">DOST · Region II</p>
          </div>
          <div>
            <p className="id-cap">Issued</p>
            <p className="id-val">{today}</p>
          </div>
        </div>

        <div>
          <div className="id-bars">
            {bars.map((w, i) => (
              <span key={i} style={{ width: `${w * 2}px`, marginRight: `${(i % 3) + 1}px` }} />
            ))}
          </div>
          <p className="id-code">{idCode}</p>
        </div>
      </div>
    </div>
  );
}

export const LoginPage = ({ darkMode, setDarkMode, initialGuestStep = false }) => {
  const navigate = useNavigate();
  const { signIn, submitGuestAccessRequest, loading } = useAuth();
  const formRef = useRef(null);
  const tiltRef = useRef(null);

  const [mode, setMode] = useState(initialGuestStep ? "visitor" : "employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);

  const values = { email, password, first, last };
  const errorFor = (n) => (touched[n] ? validators[n](values[n]) : "");
  const touch = (n) => setTouched((t) => ({ ...t, [n]: true }));
  const aria = (n, extra) => ({
    "aria-invalid": errorFor(n) ? "true" : undefined,
    "aria-describedby": errorFor(n) ? `${n}-msg` : extra,
  });

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const onMove = (e) => {
      const el = tiltRef.current;
      if (!el) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      el.style.setProperty("--ry", `${x * 7}deg`);
      el.style.setProperty("--rx", `${y * -5}deg`);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const switchMode = (m) => {
    setMode(m);
    setError("");
    setTouched({});
  };

  const failShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const focusFirstInvalid = () =>
    requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setTouched({ email: true, password: true });
    if (validators.email(email) || validators.password(password)) {
      failShake();
      focusFirstInvalid();
      return;
    }
    setBusy(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      console.error("Login error:", err);
      failShake();
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleVisitor = async (e) => {
    e.preventDefault();
    setError("");
    setTouched({ first: true, last: true });
    if (validators.first(first) || validators.last(last)) {
      failShake();
      focusFirstInvalid();
      return;
    }
    setBusy(true);
    try {
      await submitGuestAccessRequest(first.trim(), last.trim());
      navigate("/dashboard");
    } catch (err) {
      failShake();
      setError(err.message || "Could not submit your guest request.");
    } finally {
      setBusy(false);
    }
  };

  const isVisitor = mode === "visitor";
  const badgeName = isVisitor ? `${first} ${last}`.trim().toUpperCase() : displayName(email);
  const seed = isVisitor ? `${first}${last}` : email;
  const idCode = seed ? `CEST-${hashString(seed).toString(16).toUpperCase().padStart(8, "0").slice(0, 8)}` : "CEST-••••••••";
  const bars = useMemo(() => barcodeFor(seed), [seed]);
  const today = useMemo(
    () => new Date().toLocaleDateString("en-PH", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase(),
    []
  );
  const isBusy = busy || loading;

  const fieldError = (n) =>
    errorFor(n) ? (
      <p id={`${n}-msg`} role="alert" className="id-err">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {errorFor(n)}
      </p>
    ) : null;

  return (
    <div className={`id-login ${darkMode ? "id-dark" : ""}`}>
      <a href="#login-form" className="ds-skip">
        Skip to sign in form
      </a>

      <div className="id-grid">
        {/* Badge side */}
        <aside className="id-left">
          <div className="id-brand">
            <span className="id-brand-logo">
              <img src={dostLogo} alt="DOST logo" />
            </span>
            <span className="id-brand-logo">
              <img src={cestLogo} alt="CEST logo" />
            </span>
            <span className="id-brand-text">
              <strong>DOST Region II</strong>
              <span>CEST 2.0</span>
            </span>
          </div>
          <div className="id-statement">
            <h2>Projects, budgets and STARBOOKS units, in one workspace.</h2>
            <p>Encode records, monitor progress and prepare reports for Region II, even with a weak connection.</p>
          </div>
          <div className="id-hang" ref={tiltRef}>
            <span className="id-lanyard" />
            <div className="id-swing">
              <Badge role={isVisitor ? "VISITOR" : "EMPLOYEE"} name={badgeName} idCode={idCode} bars={bars} today={today} />
            </div>
          </div>
        </aside>

        {/* Form side */}
        <main className="id-right">
          <div className="flex items-center justify-between">
            <div className="id-toggle" role="tablist" aria-label="Access type">
              <button type="button" role="tab" aria-selected={!isVisitor} onClick={() => switchMode("employee")}>
                Employee
              </button>
              <button type="button" role="tab" aria-selected={isVisitor} onClick={() => switchMode("visitor")}>
                Visitor
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="id-icon-btn"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className={`id-form-wrap ${shake ? "animate-shake" : ""}`}>
            <p className="id-eyebrow ds-rise">{isVisitor ? "Visitor access" : "Employee portal"}</p>
            <h1 className="id-title ds-rise">{isVisitor ? "Request view-only access." : "Sign in to your workspace."}</h1>
            <p className="id-sub ds-rise ds-d1">
              {isVisitor
                ? "An admin must approve your request before you can see any records."
                : "Use your DOST employee account. Your badge fills in as you type."}
            </p>

            {error && (
              <div role="alert" className="id-alert ds-rise">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="flex-1">{error}</span>
                <button type="button" onClick={() => setError("")} aria-label="Dismiss message" className="shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {!isVisitor ? (
              <form id="login-form" ref={formRef} onSubmit={handleSubmit} noValidate key="employee" className="id-form ds-rise ds-d2">
                <div>
                  <label htmlFor="email" className="id-label">
                    Work email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => touch("email")}
                    placeholder="name@dost.gov.ph"
                    className="id-input"
                    {...aria("email")}
                  />
                  {fieldError("email")}
                </div>

                <div>
                  <label htmlFor="password" className="id-label">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => {
                        touch("password");
                        setCapsOn(false);
                      }}
                      onKeyUp={(e) => setCapsOn(e.getModifierState?.("CapsLock") ?? false)}
                      placeholder="Enter your password"
                      className="id-input"
                      style={{ paddingRight: "3rem" }}
                      {...aria("password", capsOn ? "caps-msg" : undefined)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="id-eye"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldError("password")}
                  {capsOn && !errorFor("password") && (
                    <p id="caps-msg" className="id-hint">
                      Caps Lock is on.
                    </p>
                  )}
                </div>

                <button type="submit" disabled={isBusy} className="id-btn">
                  {busy ? (
                    <>
                      <span className="id-spin" aria-hidden="true" />
                      Signing in
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form id="login-form" ref={formRef} onSubmit={handleVisitor} noValidate key="visitor" className="id-form ds-rise ds-d2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="first" className="id-label">
                      First name
                    </label>
                    <input
                      id="first"
                      name="first"
                      type="text"
                      autoComplete="given-name"
                      value={first}
                      onChange={(e) => setFirst(e.target.value)}
                      onBlur={() => touch("first")}
                      placeholder="Juan"
                      className="id-input"
                      {...aria("first")}
                    />
                    {fieldError("first")}
                  </div>
                  <div>
                    <label htmlFor="last" className="id-label">
                      Last name
                    </label>
                    <input
                      id="last"
                      name="last"
                      type="text"
                      autoComplete="family-name"
                      value={last}
                      onChange={(e) => setLast(e.target.value)}
                      onBlur={() => touch("last")}
                      placeholder="Dela Cruz"
                      className="id-input"
                      {...aria("last")}
                    />
                    {fieldError("last")}
                  </div>
                </div>

                <button type="submit" disabled={isBusy} className="id-btn">
                  {busy ? (
                    <>
                      <span className="id-spin" aria-hidden="true" />
                      Submitting
                    </>
                  ) : (
                    <>
                      Request access
                      <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <p className="id-foot">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Authorized DOST Region II personnel only
          </p>
        </main>
      </div>
    </div>
  );
};
