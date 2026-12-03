import { useMemo, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Sun, Moon, ArrowRight, ArrowLeft, AlertCircle, X } from "lucide-react";
import { useAuth } from "../../shared/hooks/useAuth.jsx";
import dostLogo from "../../dost logo.png";
import cestLogo from "../../Cest Logo.png";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validators = {
  email: (v) => {
    if (!v.trim()) return "Type your work email to continue.";
    if (!EMAIL_RE.test(v.trim())) return "That doesn't look like an email, try name@dost.gov.ph";
    return "";
  },
  password: (v) => (v ? "" : "Type your password to continue."),
  first: (v) => (v.trim() ? "" : "Please enter your first name."),
  last: (v) => (v.trim() ? "" : "Please enter your last name."),
};

/** Wobbly closed contour rings, like a topographic map of the valley. */
function buildContours() {
  const rings = [];
  const cx = 600;
  const cy = 420;
  for (let k = 0; k < 15; k += 1) {
    const base = 60 + k * 46;
    const pts = [];
    const steps = 90;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const wob =
        Math.sin(a * 3 + k * 0.55) * (10 + k * 3.2) +
        Math.sin(a * 5 - k * 0.35) * (5 + k * 1.6) +
        Math.cos(a * 2 + k * 0.2) * (8 + k * 2.4);
      const r = base + wob;
      pts.push([cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 0.9]);
    }
    rings.push(pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + "Z");
  }
  return rings;
}

function firstNameFromEmail(email) {
  const local = email.split("@")[0] || "";
  const token = local.split(/[._-]/)[0] || "";
  return token ? token.charAt(0).toUpperCase() + token.slice(1).toLowerCase() : "";
}

export const LoginPage = ({ darkMode, setDarkMode, initialGuestStep = false }) => {
  const navigate = useNavigate();
  const { signIn, submitGuestAccessRequest, loading } = useAuth();

  const [step, setStep] = useState(initialGuestStep ? "visitor" : "email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const glowRef = useRef(null);

  const contours = useMemo(buildContours, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (glowRef.current) glowRef.current.style.transform = `translate3d(${x * -22}px, ${y * -16}px, 0)`;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const go = (next) => {
    setError("");
    setFieldError("");
    setStep(next);
  };

  const fail = (msg) => {
    setFieldError(msg);
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const submitEmail = (e) => {
    e.preventDefault();
    const msg = validators.email(email);
    if (msg) return fail(msg);
    go("password");
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    setError("");
    const msg = validators.password(password);
    if (msg) return fail(msg);
    setFieldError("");
    setBusy(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      console.error("Login error:", err);
      setShake(true);
      setTimeout(() => setShake(false), 600);
      let m = "Failed to sign in";
      if (
        err.message?.includes("Invalid login credentials") ||
        err.message?.includes("invalid_credentials") ||
        err.message?.includes("Invalid email or password")
      ) {
        m = "Invalid email or password. Please check your credentials and try again.";
      } else if (err.message?.includes("Email not confirmed")) {
        m = "Please check your email and confirm your account before signing in.";
      } else if (err.message?.includes("Too many requests")) {
        m = "Too many login attempts. Please wait a moment and try again.";
      } else if (err.message?.includes("User not found") || err.message?.includes("user_not_found")) {
        m = "No account found with this email address.";
      } else if (err.message?.includes("network") || err.message?.includes("fetch")) {
        m = "Network error. Please check your connection and try again.";
      } else if (err.message) {
        m = err.message;
      }
      setError(m);
    } finally {
      setBusy(false);
    }
  };

  const submitVisitor = async (e) => {
    e.preventDefault();
    setError("");
    const msg = validators.first(first) || validators.last(last);
    if (msg) return fail(msg);
    setFieldError("");
    setBusy(true);
    try {
      await submitGuestAccessRequest(first.trim(), last.trim());
      navigate("/dashboard");
    } catch (err) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      setError(err.message || "Could not submit your guest request.");
    } finally {
      setBusy(false);
    }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = firstNameFromEmail(email);
  const isBusy = busy || loading;

  const ink = darkMode ? "#f1f5f9" : "#0b1b33";
  const muted = darkMode ? "#8ea3bf" : "#5b6b82";
  const line = darkMode ? "rgba(120,170,235,0.16)" : "rgba(0,74,152,0.13)";

  const errorLine = (id, text) =>
    text ? (
      <p id={id} role="alert" className="ds-field-error mt-3 text-base">
        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        {text}
      </p>
    ) : null;

  const submitBtn = (label) => (
    <button type="submit" disabled={isBusy} className="ds-orb-btn" aria-label={label}>
      {isBusy ? <span className="ds-spinner" aria-hidden="true" /> : <ArrowRight className="w-6 h-6" aria-hidden="true" />}
    </button>
  );

  return (
    <div
      className={`relative h-dvh w-full overflow-hidden ${darkMode ? "dark" : ""}`}
      style={{ background: darkMode ? "#050d1b" : "#f3f6fb", color: ink }}
    >
      <a href="#login-field" className="ds-skip">
        Skip to sign in
      </a>

      {/* Topographic backdrop */}
      <div ref={glowRef} aria-hidden="true" className="absolute -inset-[8%] pointer-events-none transition-transform duration-500 ease-out">
        <div
          className="absolute rounded-full"
          style={{
            width: "52vmax",
            height: "52vmax",
            right: "-12vmax",
            top: "-14vmax",
            background: darkMode
              ? "radial-gradient(circle, rgba(31,111,209,0.45), transparent 65%)"
              : "radial-gradient(circle, rgba(94,167,255,0.5), rgba(242,181,68,0.12) 55%, transparent 70%)",
            filter: "blur(30px)",
          }}
        />
        <svg viewBox="0 0 1200 840" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full ds-contour">
          {contours.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={i % 5 === 0 ? (darkMode ? "rgba(242,181,68,0.35)" : "rgba(214,150,30,0.5)") : line}
              strokeWidth={i % 5 === 0 ? 1.6 : 1}
            />
          ))}
        </svg>
      </div>

      <div className="relative h-full flex flex-col px-6 sm:px-12 lg:px-20 py-6">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3 ds-fade">
            <span className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-md border border-slate-200/70">
              <img src={dostLogo} alt="DOST" className="w-full h-full object-contain" />
            </span>
            <span className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-md border border-slate-200/70">
              <img src={cestLogo} alt="CEST" className="w-full h-full object-contain" />
            </span>
            <span className="hidden sm:block ds-eyebrow ml-1" style={{ color: muted }}>
              CEST 2.0 · Employee portal
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="w-11 h-11 rounded-full grid place-items-center border"
            style={{ borderColor: line, color: muted, background: darkMode ? "rgba(10,21,39,0.6)" : "rgba(255,255,255,0.7)" }}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Stage */}
        <main className="flex-1 min-h-0 overflow-y-auto scrollbar-thin flex">
          <div className={`w-full max-w-3xl my-auto py-8 ${shake ? "animate-shake" : ""}`}>
            {step !== "visitor" && (
              <div className="flex items-center gap-2 mb-10" role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step === "email" ? 1 : 2} aria-label="Sign-in step">
                {[0, 1].map((i) => (
                  <span
                    key={i}
                    className="h-1 rounded-full transition-all duration-500"
                    style={{
                      width: (step === "email" ? 0 : 1) >= i ? "3.5rem" : "1.5rem",
                      background: (step === "email" ? 0 : 1) >= i ? "#1f6fd1" : line,
                    }}
                  />
                ))}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-6 p-3.5 rounded-xl text-sm flex items-start gap-3 ds-rise max-w-xl"
                style={{
                  background: darkMode ? "rgba(239,68,68,0.12)" : "#fef2f2",
                  color: darkMode ? "#fca5a5" : "#991b1b",
                  border: `1px solid ${darkMode ? "rgba(248,113,113,0.3)" : "#fecaca"}`,
                }}
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="flex-1">{error}</span>
                <button type="button" onClick={() => setError("")} className="shrink-0 p-1 -m-1 rounded-md" aria-label="Dismiss message">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "email" && (
              <form key="email" onSubmit={submitEmail} noValidate className="ds-rise">
                <p className="ds-eyebrow mb-4" style={{ color: "#c98a12" }}>
                  {greeting}
                </p>
                <label htmlFor="login-field" className="block ds-big-label">
                  What&apos;s your work email?
                </label>
                <div className="mt-8 flex items-end gap-4">
                  <input
                    id="login-field"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="username"
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@dost.gov.ph"
                    className="ds-big-input"
                    aria-invalid={fieldError ? "true" : undefined}
                    aria-describedby={fieldError ? "login-err" : undefined}
                  />
                  {submitBtn("Continue")}
                </div>
                {errorLine("login-err", fieldError)}
                <p className="hidden sm:block mt-5 text-sm" style={{ color: muted }}>
                  Press <kbd className="cest-kbd">Enter ↵</kbd> to continue
                </p>
              </form>
            )}

            {step === "password" && (
              <form key="password" onSubmit={submitPassword} noValidate className="ds-rise">
                <button
                  type="button"
                  onClick={() => go("email")}
                  className="inline-flex items-center gap-2 text-sm font-semibold mb-4 -ml-2 px-2 py-1.5 rounded-full"
                  style={{ color: muted }}
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  {email.trim()}
                </button>
                <label htmlFor="login-field" className="block ds-big-label">
                  {name ? `Welcome back, ${name}.` : "Welcome back."} <span style={{ color: "#1f6fd1" }}>Your password?</span>
                </label>
                <div className="mt-8 flex items-end gap-4">
                  <div className="relative flex-1 min-w-0">
                    <input
                      id="login-field"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={(e) => setCapsOn(e.getModifierState?.("CapsLock") ?? false)}
                      onBlur={() => setCapsOn(false)}
                      placeholder="••••••••"
                      className="ds-big-input pr-12"
                      aria-invalid={fieldError ? "true" : undefined}
                      aria-describedby={fieldError ? "login-err" : capsOn ? "login-caps" : undefined}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-0 bottom-3 p-2 rounded-lg"
                      style={{ color: muted }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {submitBtn("Sign in")}
                </div>
                {errorLine("login-err", fieldError)}
                {capsOn && !fieldError && (
                  <p id="login-caps" className="mt-3 text-sm font-medium" style={{ color: "#c98a12" }}>
                    Caps Lock is on.
                  </p>
                )}
              </form>
            )}

            {step === "visitor" && (
              <form key="visitor" onSubmit={submitVisitor} noValidate className="ds-rise">
                <p className="ds-eyebrow mb-4" style={{ color: "#c98a12" }}>
                  Visitor access · view only
                </p>
                <label htmlFor="login-field" className="block ds-big-label">
                  Who&apos;s visiting?
                </label>
                <p className="mt-3 text-base max-w-lg" style={{ color: muted }}>
                  An admin must approve your request before you can see any records.
                </p>
                <div className="mt-8 flex items-end gap-4">
                  <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                    <input
                      id="login-field"
                      name="first"
                      type="text"
                      autoComplete="given-name"
                      autoFocus
                      value={first}
                      onChange={(e) => setFirst(e.target.value)}
                      placeholder="First name"
                      aria-label="First name"
                      className="ds-big-input"
                      aria-invalid={fieldError && !first.trim() ? "true" : undefined}
                      aria-describedby={fieldError ? "login-err" : undefined}
                    />
                    <input
                      name="last"
                      type="text"
                      autoComplete="family-name"
                      value={last}
                      onChange={(e) => setLast(e.target.value)}
                      placeholder="Last name"
                      aria-label="Last name"
                      className="ds-big-input"
                      aria-invalid={fieldError && first.trim() && !last.trim() ? "true" : undefined}
                    />
                  </div>
                  {submitBtn("Request view-only access")}
                </div>
                {errorLine("login-err", fieldError)}
              </form>
            )}
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-sm" style={{ color: muted }}>
          <span>Authorized DOST Region II personnel · Cagayan Valley</span>
          {step === "visitor" ? (
            <button type="button" onClick={() => go("email")} className="font-semibold underline underline-offset-4" style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}>
              I have an employee account
            </button>
          ) : (
            <button type="button" onClick={() => go("visitor")} className="font-semibold underline underline-offset-4" style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}>
              Not an employee? Visitor access
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
