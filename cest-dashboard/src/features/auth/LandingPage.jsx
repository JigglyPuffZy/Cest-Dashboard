import { useEffect, useRef } from "react";
import {
  ArrowRight,
  BarChart3,
  Activity,
  FileSpreadsheet,
  Package,
  WifiOff,
  ShieldCheck,
  Sun,
  Moon,
  MapPin,
  Eye,
} from "lucide-react";
import dostLogo from "../../dost logo.png";
import cestLogo from "../../Cest Logo.png";

const PROVINCES = ["Batanes", "Cagayan", "Isabela", "Nueva Vizcaya", "Quirino"];

const FEATURES = [
  {
    icon: BarChart3,
    title: "Analytics that drill down",
    text: "Move from province to city to barangay and see budgets and projects at every level.",
  },
  {
    icon: Activity,
    title: "Project monitoring",
    text: "Follow every project's status — ongoing, finished or liquidated — in one view.",
  },
  {
    icon: Package,
    title: "STARBOOKS inventory",
    text: "Track units, deployment locations and documentation across Region II.",
  },
  {
    icon: FileSpreadsheet,
    title: "Reports on demand",
    text: "Export PDF summaries and CSV data for DOST reporting in a few clicks.",
  },
  {
    icon: WifiOff,
    title: "Works with weak signal",
    text: "Encode while offline. Changes are saved on the device and uploaded when you reconnect.",
  },
  {
    icon: ShieldCheck,
    title: "Controlled access",
    text: "Staff sign in with their account. Guests get view-only access once an admin approves.",
  },
];

function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const nodes = root.querySelectorAll(".ds-reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-in"));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return ref;
}

function PreviewCard() {
  const bars = [46, 72, 58, 88, 64];
  return (
    <div
      className="relative rounded-[1.75rem] p-5 sm:p-6 ds-rise ds-d3"
      style={{
        background: "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.05))",
        border: "1px solid rgba(255,255,255,0.18)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        boxShadow: "0 40px 80px -30px rgba(0,0,0,0.6)",
      }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="ds-eyebrow" style={{ color: "#9cc4f5" }}>
            Region II
          </p>
          <p className="text-lg font-extrabold">Budget by province</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ background: "rgba(52,211,153,0.16)", color: "#6ee7b7" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Live
        </span>
      </div>

      <div className="flex items-end gap-3 h-36 mb-3">
        {bars.map((h, i) => (
          <div key={PROVINCES[i]} className="flex-1 flex flex-col justify-end h-full">
            <div
              className="ds-bar rounded-t-xl"
              style={{
                height: `${h}%`,
                animationDelay: `${0.5 + i * 0.1}s`,
                background: i === 3 ? "linear-gradient(180deg,#f2b544,#e39a1b)" : "linear-gradient(180deg,#5ea7ff,#1f6fd1)",
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-3 mb-5">
        {PROVINCES.map((p) => (
          <span key={p} className="flex-1 text-[10px] text-center truncate" style={{ color: "#9cc4f5" }}>
            {p.split(" ")[0]}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { l: "Projects", i: Activity },
          { l: "Provinces", i: MapPin },
          { l: "Units", i: Package },
        ].map(({ l, i: Icon }) => (
          <div key={l} className="rounded-2xl p-3" style={{ background: "rgba(255,255,255,0.08)" }}>
            <Icon className="w-4 h-4 mb-2" style={{ color: "#9cc4f5" }} />
            <p className="text-[11px]" style={{ color: "#b9d3f3" }}>
              {l}
            </p>
            <div className="h-2 rounded-full mt-1.5 w-2/3" style={{ background: "rgba(255,255,255,0.22)" }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function LandingPage({ darkMode, setDarkMode, onSignIn, onGuest }) {
  const rootRef = useReveal();

  return (
    <div ref={rootRef} className={`h-dvh w-full overflow-y-auto overflow-x-hidden scrollbar-thin ${darkMode ? "dark" : ""}`} style={{ background: darkMode ? "#050d1b" : "#f4f7fb" }}>
      <a href="#landing-main" className="ds-skip">
        Skip to content
      </a>

      {/* Hero */}
      <section className="ds-stage">
        <header className="max-w-6xl mx-auto px-5 sm:px-8 pt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex -space-x-2">
              <span className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-lg">
                <img src={dostLogo} alt="DOST" className="w-full h-full object-contain" />
              </span>
              <span className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-lg">
                <img src={cestLogo} alt="CEST" className="w-full h-full object-contain" />
              </span>
            </div>
            <span className="font-extrabold truncate" style={{ fontFamily: "var(--font-display)" }}>
              CEST 2.0
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="w-11 h-11 rounded-full grid place-items-center ds-btn-ghost-light border"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button type="button" onClick={onSignIn} className="ds-btn ds-btn-light hidden sm:inline-flex">
              Sign in
            </button>
          </div>
        </header>

        <div id="landing-main" className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-20 sm:pt-20 sm:pb-28 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-8 items-center">
          <div>
            <p className="ds-eyebrow ds-rise" style={{ color: "#f2b544" }}>
              DOST Region II · Cagayan Valley
            </p>
            <h1 className="mt-4 text-[2.4rem] leading-[1.05] sm:text-6xl font-extrabold ds-rise ds-d1 text-balance">
              Every community project,{" "}
              <span style={{ color: "#8cc2ff" }}>one clear picture.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg max-w-xl ds-rise ds-d2" style={{ color: "#c4d7ee", lineHeight: 1.65 }}>
              CEST 2.0 brings Community Empowerment through Science and Technology projects, budgets and STARBOOKS units
              together, so teams can encode, monitor and report without juggling spreadsheets.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 ds-rise ds-d3">
              <button type="button" onClick={onSignIn} className="ds-btn ds-btn-light">
                Staff sign in
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={onGuest} className="ds-btn ds-btn-ghost-light">
                <Eye className="w-4 h-4" aria-hidden="true" />
                Request guest access
              </button>
            </div>

            <ul className="mt-10 flex flex-wrap gap-2 ds-fade ds-d5" aria-label="Provinces covered">
              {PROVINCES.map((p) => (
                <li
                  key={p}
                  className="text-xs font-medium px-3 py-1.5 rounded-full"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)", color: "#d5e4f7" }}
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <PreviewCard />
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="max-w-2xl ds-reveal">
          <p className="ds-eyebrow" style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}>
            What you can do
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-balance" style={{ color: darkMode ? "#f1f5f9" : "#0b1b33" }}>
            Built for the way field teams actually work
          </h2>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <article
              key={title}
              className="ds-card ds-card-interactive p-6 ds-reveal"
              style={{ transitionDelay: `${(i % 3) * 70}ms` }}
            >
              <span
                className="w-11 h-11 rounded-2xl grid place-items-center mb-5"
                style={{ background: darkMode ? "rgba(59,140,240,0.16)" : "rgba(0,74,152,0.08)", color: darkMode ? "#7cb2f5" : "#004A98" }}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold" style={{ color: darkMode ? "#f1f5f9" : "#0b1b33" }}>
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: darkMode ? "#94a3b8" : "#5b6b82" }}>
                {text}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 sm:pb-24">
        <div className="ds-stage rounded-[2rem] px-6 py-12 sm:px-14 sm:py-16 text-center ds-reveal">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-balance">Ready to open your workspace?</h2>
          <p className="mt-3 max-w-xl mx-auto" style={{ color: "#c4d7ee" }}>
            Sign in with your DOST account, or request view-only access and wait for an admin to approve.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <button type="button" onClick={onSignIn} className="ds-btn ds-btn-light">
              Staff sign in
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={onGuest} className="ds-btn ds-btn-ghost-light">
              Request guest access
            </button>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-5 sm:px-8 pb-10 text-xs text-center" style={{ color: darkMode ? "#64748b" : "#7b8aa0" }}>
        Department of Science and Technology · Region II · Cagayan Valley
      </footer>
    </div>
  );
}
