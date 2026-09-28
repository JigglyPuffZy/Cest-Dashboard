import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, X, UserPlus, Sun, Moon, Mail, Lock } from "lucide-react";
import { useAuth } from "../../shared/hooks/useAuth.jsx";
import dostLogo from "../../dost logo.png";
import cestLogo from "../../Cest Logo.png";

export const LoginPage = ({ darkMode, setDarkMode, initialGuestStep = false }) => {
  const navigate = useNavigate();
  const { signIn, submitGuestAccessRequest, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isShaking, setIsShaking] = useState(false);
  const [showGuestForm, setShowGuestForm] = useState(initialGuestStep);
  const [guestFirstName, setGuestFirstName] = useState("");
  const [guestLastName, setGuestLastName] = useState("");
  const [guestSubmitting, setGuestSubmitting] = useState(false);

  const ink = darkMode ? "#f8fafc" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const line = darkMode ? "#1e293b" : "#e2e8f0";
  const panelBg = darkMode ? "rgba(30, 41, 59, 0.55)" : "rgba(241, 245, 249, 0.95)";

  const inputClass = "w-full py-3 px-4 rounded-xl text-sm outline-none transition-all border";
  const inputWithIconClass = `${inputClass} pl-11`;
  const inputStyle = {
    background: darkMode ? "#1e293b" : "#f8fafc",
    borderColor: darkMode ? "#334155" : "#e2e8f0",
    color: ink,
  };

  const switchMode = (guest) => {
    setError("");
    setShowGuestForm(guest);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await signIn(email, password);
    } catch (err) {
      console.error("Login error:", err);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);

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
    }
  };

  const handleGuestSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const first = guestFirstName.trim();
    const last = guestLastName.trim();
    if (!first || !last) {
      setError("Please enter your first and last name.");
      return;
    }
    setGuestSubmitting(true);
    try {
      await submitGuestAccessRequest(first, last);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Could not submit your guest request.");
    } finally {
      setGuestSubmitting(false);
    }
  };

  return (
    <div className={`h-dvh w-full overflow-hidden relative cest-login-stage ${darkMode ? "dark" : ""}`}>
      <button
        type="button"
        onClick={() => setDarkMode(!darkMode)}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold border backdrop-blur-md"
        style={{
          background: darkMode ? "rgba(15, 23, 42, 0.75)" : "rgba(255, 255, 255, 0.85)",
          borderColor: line,
          color: muted,
        }}
      >
        {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        {darkMode ? "Light" : "Dark"}
      </button>

      <div className="relative z-10 h-full overflow-y-auto scrollbar-thin flex flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[420px] animate-fade-in">
          <div className="cest-login-orbit">
            <div className="cest-login-orbit-logo">
              <img src={dostLogo} alt="DOST" className="w-full h-full object-contain" />
            </div>
            <div className="cest-login-orbit-logo">
              <img src={cestLogo} alt="CEST" className="w-full h-full object-contain" />
            </div>
          </div>

          <div className="text-center mb-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-2" style={{ color: "#004A98" }}>
              DOST Region II
            </p>
            <h1 className="text-2xl sm:text-[1.65rem] font-bold tracking-tight" style={{ color: ink }}>
              CEST 2.0 Portal
            </h1>
            <p className="text-sm mt-1.5" style={{ color: muted }}>
              Sign in to your workspace
            </p>
          </div>

          <div className={`cest-login-portal ${isShaking ? "animate-shake" : ""}`}>
            <div className="cest-login-corner" />
            <div className="cest-login-portal-inner">
              <div className="cest-login-mode" style={{ background: panelBg, border: `1px solid ${line}` }}>
                <button
                  type="button"
                  onClick={() => switchMode(false)}
                  className={`cest-login-mode-btn ${!showGuestForm ? "is-active" : ""}`}
                  style={{ color: !showGuestForm ? "#fff" : muted }}
                >
                  Staff sign in
                </button>
                <button
                  type="button"
                  onClick={() => switchMode(true)}
                  className={`cest-login-mode-btn ${showGuestForm ? "is-active" : ""}`}
                  style={{ color: showGuestForm ? "#fff" : muted }}
                >
                  Guest access
                </button>
              </div>

              <p className="text-sm font-medium mb-4" style={{ color: ink }}>
                {showGuestForm ? "Request view-only access" : "Enter your credentials"}
              </p>

              {error && (
                <div
                  className="mb-4 p-3 rounded-xl text-xs font-medium flex items-start justify-between gap-2"
                  style={{
                    background: "rgba(239,68,68,0.1)",
                    color: "#ef4444",
                    border: "1px solid rgba(239,68,68,0.25)",
                  }}
                >
                  <span>{error}</span>
                  <button type="button" onClick={() => setError("")} className="shrink-0 p-0.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {!showGuestForm ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-2" style={{ color: muted }}>
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: muted }} />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@dost.gov.ph"
                        className={inputWithIconClass}
                        style={inputStyle}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-2" style={{ color: muted }}>
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: muted }} />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputWithIconClass} pr-12`}
                        style={inputStyle}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg"
                        style={{ color: muted }}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl font-bold text-sm text-white cest-btn-primary disabled:opacity-50"
                  >
                    {loading ? "Signing in…" : "Open dashboard"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleGuestSubmit} className="space-y-4">
                  <p className="text-xs leading-relaxed -mt-1 mb-1" style={{ color: muted }}>
                    An admin must approve before you can view records.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-2" style={{ color: muted }}>
                        First name
                      </label>
                      <input
                        type="text"
                        value={guestFirstName}
                        onChange={(e) => setGuestFirstName(e.target.value)}
                        placeholder="Juan"
                        className={inputClass}
                        style={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2" style={{ color: muted }}>
                        Last name
                      </label>
                      <input
                        type="text"
                        value={guestLastName}
                        onChange={(e) => setGuestLastName(e.target.value)}
                        placeholder="Dela Cruz"
                        className={inputClass}
                        style={inputStyle}
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || guestSubmitting}
                    className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 cest-btn-primary disabled:opacity-50"
                  >
                    <UserPlus className="w-4 h-4" />
                    {guestSubmitting ? "Submitting…" : "Continue as guest"}
                  </button>
                </form>
              )}
            </div>
          </div>

          <p className="text-center text-[10px] leading-relaxed mt-6" style={{ color: muted }}>
            Department of Science and Technology · Region II · Cagayan Valley
          </p>
        </div>
      </div>
    </div>
  );
};
