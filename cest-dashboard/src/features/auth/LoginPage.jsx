import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, X, UserPlus, Sun, Moon, Mail, Lock, ArrowRight, AlertCircle, User } from "lucide-react";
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

export const LoginPage = ({ darkMode, setDarkMode, initialGuestStep = false }) => {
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
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const ink = darkMode ? "#f1f5f9" : "#0b1b33";
  const muted = darkMode ? "#94a3b8" : "#5b6b82";

  return (
    <div className={`h-dvh w-full overflow-hidden ds-stage ${darkMode ? "dark" : ""}`}>
      <a href="#login-form" className="ds-skip">
        Skip to sign in form
      </a>

      <div className="h-full overflow-y-auto scrollbar-thin">
        <div className="min-h-full max-w-7xl mx-auto px-5 sm:px-10 py-6 grid lg:grid-cols-[minmax(0,1fr)_440px] gap-10 lg:gap-20 items-center relative content-start lg:content-normal">
          <span
            aria-hidden="true"
            className="hidden lg:block absolute left-10 bottom-4 select-none font-extrabold leading-none"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(8rem, 17vw, 15rem)",
              color: "transparent",
              WebkitTextStroke: "1.5px rgba(255,255,255,0.1)",
              letterSpacing: "-0.05em",
            }}
          >
            CEST
          </span>

          <header className="lg:col-span-2 flex items-center justify-between self-start">
            <div className="flex items-center gap-3 ds-fade">
              <span className="w-11 h-11 rounded-2xl bg-white p-1.5 shadow-lg">
                <img src={dostLogo} alt="DOST" className="w-full h-full object-contain" />
              </span>
              <span className="w-11 h-11 rounded-2xl bg-white p-1.5 shadow-lg -ml-1 rotate-6">
                <img src={cestLogo} alt="CEST" className="w-full h-full object-contain" />
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="w-11 h-11 rounded-full grid place-items-center ds-btn-ghost-light border"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </header>

          <section className="hidden lg:block self-center pb-24">
            <p className="ds-eyebrow ds-rise" style={{ color: "#f2b544" }}>
              DOST Region II · Employee portal
            </p>
            <h2 className="mt-4 text-6xl xl:text-7xl font-extrabold leading-[1.02] ds-rise ds-d1">
              {greeting},
              <br />
              <span style={{ color: "#8cc2ff" }}>let&apos;s get to work.</span>
            </h2>
            <p className="mt-6 max-w-md ds-rise ds-d2" style={{ color: "#c4d7ee", lineHeight: 1.65 }}>
              Sign in with your DOST account to manage CEST 2.0 projects and STARBOOKS units.
            </p>
          </section>

          <main className={`w-full max-w-[440px] mx-auto lg:mx-0 ${isShaking ? "animate-shake" : ""}`}>
            <div
              className="rounded-[1.75rem] p-6 sm:p-8 ds-rise ds-d2"
              style={{
                background: darkMode ? "rgba(10,21,39,0.88)" : "rgba(255,255,255,0.97)",
                border: `1px solid ${darkMode ? "rgba(148,163,184,0.18)" : "rgba(255,255,255,0.6)"}`,
                boxShadow: "0 50px 100px -40px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
              }}
            >
              <p className="lg:hidden ds-eyebrow mb-2" style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}>
                {greeting}
              </p>
              <h1 className="text-3xl font-extrabold" style={{ color: ink }}>
                {showGuestForm ? "Visitor access" : "Sign in"}
              </h1>
              <p className="mt-2 text-sm" style={{ color: muted }}>
                {showGuestForm
                  ? "View-only access to summaries. An admin must approve your request first."
                  : "Use your DOST employee account."}
              </p>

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
                  <Field id="email" label="Work email" icon={Mail} error={errorFor("email")}>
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
                        Sign in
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
                        Request view-only access
                      </>
                    )}
                  </button>
                </form>
              )}

              <p className="mt-6 text-center text-sm" style={{ color: muted }}>
                {showGuestForm ? "Have an employee account?" : "Not an employee?"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode(!showGuestForm)}
                  className="font-semibold underline underline-offset-4"
                  style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}
                >
                  {showGuestForm ? "Sign in" : "Visitor access"}
                </button>
              </p>
            </div>

            <p className="mt-5 text-xs text-center lg:text-left" style={{ color: "#8fb0d8" }}>
              Authorized DOST Region II personnel · Cagayan Valley
            </p>
          </main>
        </div>
      </div>
    </div>
  );
};
