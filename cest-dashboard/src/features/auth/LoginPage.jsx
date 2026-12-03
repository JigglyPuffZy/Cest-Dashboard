import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, X, UserPlus, Sun, Moon, Mail, Lock, ArrowLeft, ArrowRight, AlertCircle, User, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../shared/hooks/useAuth.jsx";
import dostLogo from "../../dost logo.png";
import cestLogo from "../../Cest Logo.png";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validators = {
  email: (v) => {
    if (!v.trim()) return "Enter your email address.";
    if (!EMAIL_RE.test(v.trim())) return "That doesn't look like an email — try name@dost.gov.ph.";
    return "";
  },
  password: (v) => (v ? "" : "Enter your password."),
  first: (v) => (v.trim() ? "" : "Enter your first name."),
  last: (v) => (v.trim() ? "" : "Enter your last name."),
};

function Field({ id, label, error, hint, icon: Icon, action, children }) {
  return (
    <div className="ds-field">
      <label htmlFor={id} className="ds-label">
        {label}
      </label>
      <div className="ds-input-wrap">
        {Icon && <Icon className="ds-input-icon" aria-hidden="true" />}
        {children}
        {action}
      </div>
      {error ? (
        <p id={`${id}-msg`} className="ds-field-error" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-msg`} className="ds-field-hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export const LoginPage = ({ darkMode, setDarkMode, initialGuestStep = false, onBack }) => {
  const navigate = useNavigate();
  const { signIn, submitGuestAccessRequest, loading } = useAuth();
  const formRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [error, setError] = useState("");
  const [isShaking, setIsShaking] = useState(false);
  const [showGuestForm, setShowGuestForm] = useState(initialGuestStep);
  const [guestFirstName, setGuestFirstName] = useState("");
  const [guestLastName, setGuestLastName] = useState("");
  const [guestSubmitting, setGuestSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [touched, setTouched] = useState({});

  const values = { email, password, first: guestFirstName, last: guestLastName };
  const errorFor = (name) => (touched[name] ? validators[name](values[name]) : "");
  const touch = (name) => setTouched((t) => ({ ...t, [name]: true }));
  const ariaFor = (name, hasHint = false) => ({
    "aria-invalid": errorFor(name) ? "true" : undefined,
    "aria-describedby": errorFor(name) || hasHint ? `${name}-msg` : undefined,
  });

  const switchMode = (guest) => {
    setError("");
    setTouched({});
    setShowGuestForm(guest);
  };

  const failShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 600);
  };

  const focusFirstInvalid = () => {
    requestAnimationFrame(() => {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setTouched({ email: true, password: true });
    if (validators.email(email) || validators.password(password)) {
      failShake();
      focusFirstInvalid();
      return;
    }

    setSigningIn(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      console.error("Login error:", err);
      failShake();

      let errorMessage = "Failed to sign in";
      if (
        err.message?.includes("Invalid login credentials") ||
        err.message?.includes("invalid_credentials") ||
        err.message?.includes("Invalid email or password")
      ) {
        errorMessage = "Invalid email or password. Please check your credentials and try again.";
      } else if (err.message?.includes("Email not confirmed")) {
        errorMessage = "Please check your email and confirm your account before signing in.";
      } else if (err.message?.includes("Too many requests")) {
        errorMessage = "Too many login attempts. Please wait a moment and try again.";
      } else if (err.message?.includes("User not found") || err.message?.includes("user_not_found")) {
        errorMessage = "No account found with this email address.";
      } else if (err.message?.includes("network") || err.message?.includes("fetch")) {
        errorMessage = "Network error. Please check your connection and try again.";
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
    } finally {
      setSigningIn(false);
    }
  };

  const handleGuestSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setTouched({ first: true, last: true });
    if (validators.first(guestFirstName) || validators.last(guestLastName)) {
      failShake();
      focusFirstInvalid();
      return;
    }
    setGuestSubmitting(true);
    try {
      await submitGuestAccessRequest(guestFirstName.trim(), guestLastName.trim());
      navigate("/dashboard");
    } catch (err) {
      failShake();
      setError(err.message || "Could not submit your guest request.");
    } finally {
      setGuestSubmitting(false);
    }
  };

  const busy = loading || signingIn || guestSubmitting;
  const ink = darkMode ? "#f1f5f9" : "#0b1b33";
  const muted = darkMode ? "#94a3b8" : "#5b6b82";

  return (
    <div className={`h-dvh w-full overflow-hidden grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] ${darkMode ? "dark" : ""}`} style={{ background: darkMode ? "#050d1b" : "#f4f7fb" }}>
      <a href="#login-form" className="ds-skip">
        Skip to sign in form
      </a>

      {/* Brand panel */}
      <aside className="ds-stage hidden lg:flex flex-col justify-between p-12 xl:p-16">
        <div className="flex items-center gap-3 ds-fade">
          <div className="flex -space-x-2">
            <span className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-lg">
              <img src={dostLogo} alt="DOST" className="w-full h-full object-contain" />
            </span>
            <span className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-lg">
              <img src={cestLogo} alt="CEST" className="w-full h-full object-contain" />
            </span>
          </div>
          <p className="ds-eyebrow" style={{ color: "#9cc4f5" }}>
            DOST Region II
          </p>
        </div>

        <div className="max-w-md">
          <h2 className="text-4xl xl:text-5xl font-extrabold leading-[1.08] ds-rise ds-d1 text-balance">
            Welcome back to your workspace.
          </h2>
          <p className="mt-5 ds-rise ds-d2" style={{ color: "#c4d7ee", lineHeight: 1.65 }}>
            Projects, budgets and STARBOOKS units for Region II — encoded, monitored and reported in one place.
          </p>
          <ul className="mt-8 space-y-3 ds-rise ds-d3">
            {["Offline-friendly data entry", "Province-to-barangay analytics", "Admin-approved guest access"].map((t) => (
              <li key={t} className="flex items-center gap-3 text-sm" style={{ color: "#dbe8f8" }}>
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "#f2b544" }} aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs" style={{ color: "#8fb0d8" }}>
          Department of Science and Technology · Cagayan Valley
        </p>
      </aside>

      {/* Form panel */}
      <main className="relative h-full overflow-y-auto scrollbar-thin flex flex-col">
        <div className="flex items-center justify-between px-5 sm:px-8 pt-5">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-2 -ml-3 rounded-full"
              style={{ color: muted }}
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="w-11 h-11 rounded-full grid place-items-center border"
            style={{ color: muted, borderColor: darkMode ? "#1f3350" : "#dbe3ee", background: darkMode ? "#0a1527" : "#fff" }}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className={`w-full max-w-[420px] ${isShaking ? "animate-shake" : ""}`}>
            <div className="lg:hidden flex items-center gap-3 mb-8 ds-fade">
              <div className="flex -space-x-2">
                <span className="w-10 h-10 rounded-xl bg-white p-1.5 border border-slate-200 shadow-sm">
                  <img src={dostLogo} alt="DOST" className="w-full h-full object-contain" />
                </span>
                <span className="w-10 h-10 rounded-xl bg-white p-1.5 border border-slate-200 shadow-sm">
                  <img src={cestLogo} alt="CEST" className="w-full h-full object-contain" />
                </span>
              </div>
              <p className="ds-eyebrow" style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}>
                DOST Region II
              </p>
            </div>

            <h1 className="text-3xl font-extrabold ds-rise" style={{ color: ink }}>
              {showGuestForm ? "Request guest access" : "Sign in"}
            </h1>
            <p className="mt-2 text-sm ds-rise ds-d1" style={{ color: muted }}>
              {showGuestForm
                ? "View-only access to CEST summaries. An admin must approve before you can see records."
                : "Use your DOST staff account to open the CEST 2.0 portal."}
            </p>

            <div className="mt-6 ds-rise ds-d2">
              <div className="ds-segment" role="tablist" aria-label="Access type" data-active={showGuestForm ? "1" : "0"}>
                <span className="ds-segment-thumb" aria-hidden="true" />
                <button type="button" role="tab" aria-selected={!showGuestForm} onClick={() => switchMode(false)}>
                  Staff sign in
                </button>
                <button type="button" role="tab" aria-selected={showGuestForm} onClick={() => switchMode(true)}>
                  Guest access
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 p-3.5 rounded-xl text-sm flex items-start gap-3 ds-rise"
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

            {!showGuestForm ? (
              <form id="login-form" ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 space-y-5" key="staff">
                <Field id="email" label="Email address" icon={Mail} error={errorFor("email")}>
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
                    className="ds-input"
                    {...ariaFor("email")}
                  />
                </Field>

                <Field
                  id="password"
                  label="Password"
                  icon={Lock}
                  error={errorFor("password")}
                  hint={capsOn ? "Caps Lock is on." : undefined}
                  action={
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="ds-input-action"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                >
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
                    className="ds-input has-action"
                    {...ariaFor("password", capsOn)}
                  />
                </Field>

                <button type="submit" disabled={busy} className="ds-btn ds-btn-primary w-full">
                  {signingIn ? (
                    <>
                      <span className="ds-spinner" aria-hidden="true" />
                      Signing in…
                    </>
                  ) : (
                    <>
                      Open dashboard
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form id="login-form" ref={formRef} onSubmit={handleGuestSubmit} noValidate className="mt-6 space-y-5" key="guest">
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
                  <Field id="first" label="First name" icon={User} error={errorFor("first")}>
                    <input
                      id="first"
                      name="first"
                      type="text"
                      autoComplete="given-name"
                      value={guestFirstName}
                      onChange={(e) => setGuestFirstName(e.target.value)}
                      onBlur={() => touch("first")}
                      placeholder="Juan"
                      className="ds-input"
                      {...ariaFor("first")}
                    />
                  </Field>
                  <Field id="last" label="Last name" error={errorFor("last")}>
                    <input
                      id="last"
                      name="last"
                      type="text"
                      autoComplete="family-name"
                      value={guestLastName}
                      onChange={(e) => setGuestLastName(e.target.value)}
                      onBlur={() => touch("last")}
                      placeholder="Dela Cruz"
                      className="ds-input no-icon"
                      {...ariaFor("last")}
                    />
                  </Field>
                </div>

                <button type="submit" disabled={busy} className="ds-btn ds-btn-primary w-full">
                  {guestSubmitting ? (
                    <>
                      <span className="ds-spinner" aria-hidden="true" />
                      Submitting…
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      Continue as guest
                    </>
                  )}
                </button>
              </form>
            )}

            <p className="mt-8 text-xs text-center" style={{ color: muted }}>
              Department of Science and Technology · Region II
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
