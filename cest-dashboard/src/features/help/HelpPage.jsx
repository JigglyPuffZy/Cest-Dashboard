import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Activity,
  GraduationCap,
  Archive,
  Shield,
  FileSpreadsheet,
  HelpCircle,
  Users,
  Package,
  BookOpen,
  Search,
  Upload,
  Printer,
  ChevronRight,
  Info,
  LogIn,
  Filter,
} from "lucide-react";
import { STAFF_ROLE_LABELS } from "../../shared/constants/roles";

const QUICK_LINKS = [
  { icon: LayoutDashboard, label: "Home", id: "dashboard" },
  { icon: FileText, label: "Records", id: "dataentry" },
  { icon: Activity, label: "Monitoring", id: "monitoring" },
  { icon: BarChart3, label: "Analytics", id: "analytics" },
  { icon: FileSpreadsheet, label: "Reports", id: "reports" },
  { icon: GraduationCap, label: "Trainings", id: "trainings" },
  { icon: Archive, label: "Archive", id: "archive" },
  { icon: Shield, label: "User Access", id: "admin" },
];

const SYSTEM_PURPOSE = {
  title: "What is the CEST 2.0 Dashboard for?",
  summary:
    "This is the official DOST Region II workspace for Community Empowerment through Science and Technology (CEST). It centralizes project records, equipment, trainings, monitoring, analytics, and controlled guest viewing — instead of scattered Excel files and manual reports.",
  points: [
    "Encode and update CEST projects and equipment across all of Region II (5 provinces).",
    "View budget, status, and geographic coverage at a glance — province, city/municipality, and barangay.",
    "Monitor which projects are Ongoing, Finished, or Liquidated.",
    "Export reports (PDF/CSV) for meetings and internal DOST updates.",
    "Manage STARBOOKS unit inventory, archive, and field documentation.",
    "Approve guest viewers who need read-only access to regional data.",
  ],
};

const FEATURES = [
  {
    icon: LayoutDashboard,
    name: "Home (Dashboard)",
    where: "Sidebar → Home",
    what: "Region II overview: total budget, project count, municipalities, barangays, equipment, charts, and quick actions.",
    how: "Open after sign-in. Use quick action cards to jump to Records, Analytics, Monitoring, or Reports. Copy a briefing or export CSV from the dashboard tools.",
  },
  {
    icon: FileText,
    name: "Records (Data Entry)",
    where: "Sidebar → Records",
    what: "Add, edit, search, and archive CEST projects and equipment.",
    how: "Click Add Record to encode new data. Use search and filters at the top. For many records, use Bulk import (CSV template). Save filter presets for repeat searches.",
  },
  {
    icon: Activity,
    name: "Monitoring",
    where: "Sidebar → Monitoring",
    what: "Track project status — Ongoing, Finished, Liquidated — with filters by province, component, and search.",
    how: "Select a status filter. Save a preset if you often use the same criteria. Click a project row to view details.",
  },
  {
    icon: BarChart3,
    name: "Analytics",
    where: "Sidebar → Analytics",
    what: "Charts and drill-down navigation: Region II → Province → City/Municipality → Barangay.",
    how: "Select a province from the list or chart. Click through to city and barangay levels for area-specific analysis.",
  },
  {
    icon: FileSpreadsheet,
    name: "Reports",
    where: "Sidebar → Reports",
    what: "Export PDF summary, all-projects CSV, by-province CSV, and view recent status changes.",
    how: "Click Print/PDF summary for a meeting handout. Download CSV files for Excel. Exports are also available to approved guests (view-only).",
  },
  {
    icon: GraduationCap,
    name: "Trainings",
    where: "Sidebar → Trainings",
    what: "Log training activities, beneficiaries (male/female/total), budget, component, and optional linked CEST project.",
    how: "Click Add Training, complete the form, and save. Use the search bar to find past training records.",
  },
  {
    icon: Archive,
    name: "Archive",
    where: "Sidebar → Archive",
    what: "View deleted projects, equipment, and trainings. Restore or permanently delete items.",
    how: "Find the record, click Restore if it was deleted by mistake, or Permanent delete when removal should be final.",
  },
  {
    icon: Shield,
    name: "User Access (Admin only)",
    where: "Sidebar → User Access",
    what: "Approve or decline guest requests, disconnect active guests, and review activity logs.",
    how: "Open the Pending tab. Approve or decline each request. Use the Logs tab to see who accessed the system and when.",
  },
  {
    icon: Package,
    name: "STARBOOKS Inventory",
    where: "Sidebar switch → STARBOOKS → Inventory",
    what: "Manage STARBOOKS units — search, view, and update records across Region II.",
    how: "Switch to STARBOOKS at the bottom of the sidebar. Use the Inventory page for active units.",
  },
  {
    icon: Archive,
    name: "STARBOOKS Archive & Reports",
    where: "STARBOOKS → Archive / Reports",
    what: "Archived units, units by province, and CSV export.",
    how: "Use Archive to restore or delete units. Use Reports for summary counts and export.",
  },
  {
    icon: BookOpen,
    name: "STARBOOKS Documentation",
    where: "STARBOOKS → Documentation",
    what: "Installation photos and field documentation linked to each unit.",
    how: "Browse and upload documentation images for STARBOOKS units.",
  },
];

const HOW_TO_GUIDES = [
  {
    title: "How to sign in (Staff)",
    steps: [
      "Open the CEST 2.0 portal in your browser.",
      "On the login page, select the Staff sign in tab.",
      "Enter your DOST email and password, then click Open dashboard.",
      "You will land on the Home dashboard with the sidebar navigation.",
    ],
  },
  {
    title: "How to add a new project",
    steps: [
      "Go to Records (sidebar or Home quick action Add Record).",
      "Click Add Record.",
      "Fill in project title, year, location (province/municipality/barangay), budget, status, and components.",
      "Save. The record appears in the Records list and updates Dashboard totals.",
    ],
  },
  {
    title: "How to bulk import projects",
    steps: [
      "Go to Records.",
      "Click Bulk import.",
      "Download the CSV template first to match the required columns.",
      "Fill in the CSV in Excel, save it, then upload it in the Bulk import modal.",
      "Confirm import — each valid row is added as a new project.",
    ],
  },
  {
    title: "How to export a report for a meeting",
    steps: [
      "Option A — Home: click Copy briefing or Export CSV in the dashboard tools.",
      "Option B — Reports: click Print/PDF summary for a printable regional report.",
      "Option C — Reports: download All projects CSV or By province CSV.",
    ],
  },
  {
    title: "How to approve a guest",
    steps: [
      "The guest selects Guest access on login and enters first and last name.",
      "Admin opens User Access → Pending tab.",
      "Review the name and click Approve or Decline.",
      "Approved guests can access the dashboard and analytics in view-only mode.",
    ],
  },
  {
    title: "How to switch to STARBOOKS",
    steps: [
      "At the bottom of the sidebar, click STARBOOKS (switch from CEST).",
      "Use the STARBOOKS menu: Inventory, Archive, Reports, Documentation.",
      "Click CEST to return to the CEST workspace.",
    ],
  },
];

const ROLES = [
  {
    role: STAFF_ROLE_LABELS.admin,
    access: "Full access — encode, edit, archive, approve guests, run reports, and manage User Access.",
    note: "Default role when no role is set on the account.",
  },
  {
    role: STAFF_ROLE_LABELS.encoder,
    access: "Add and edit records, trainings, and monitoring data — no User Access admin panel.",
    note: "For encoders and field staff who enter data.",
  },
  {
    role: STAFF_ROLE_LABELS.viewer,
    access: "View only — dashboard, analytics, monitoring, and records. Cannot edit or delete.",
    note: "For staff who only need to review data.",
  },
];

const SHORTCUTS = [
  { keys: "Ctrl + K", action: "Global search — find a project or STARBOOKS unit" },
  { keys: "?", action: "Open the keyboard shortcuts guide" },
  { keys: "Esc", action: "Close modals or search" },
];

function SectionCard({ title, icon: Icon, children, darkMode, ink, line, card, className = "" }) {
  return (
    <div className={`rounded-3xl border p-5 sm:p-6 ${className}`} style={{ background: card, borderColor: line }}>
      <div className="flex items-center gap-2 mb-4">
        {Icon && <Icon className="w-5 h-5 shrink-0" style={{ color: "#004A98" }} />}
        <h2 className="text-base font-bold" style={{ color: ink }}>{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function HelpPage({ darkMode, onNavigate }) {
  const ink = darkMode ? "#f8fafc" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const card = darkMode ? "rgba(30, 41, 59, 0.55)" : "#ffffff";
  const line = darkMode ? "#334155" : "#e2e8f0";

  return (
    <div className="w-full min-w-0 space-y-6">
      <SectionCard title={SYSTEM_PURPOSE.title} icon={Info} darkMode={darkMode} ink={ink} line={line} card={card} className="cest-mesh-bg">
        <p className="text-sm leading-relaxed mb-4" style={{ color: muted }}>{SYSTEM_PURPOSE.summary}</p>
        <ul className="space-y-2">
          {SYSTEM_PURPOSE.points.map((point) => (
            <li key={point} className="text-sm leading-relaxed flex gap-2" style={{ color: ink }}>
              <ChevronRight className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "#004A98" }} />
              {point}
            </li>
          ))}
        </ul>
      </SectionCard>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] mb-3" style={{ color: muted }}>
          Quick jump — go to a page
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate?.(link.id)}
                className="rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 hover:border-[#004A98]/40"
                style={{ background: card, borderColor: line }}
              >
                <Icon className="w-4 h-4 mb-2" style={{ color: "#004A98" }} />
                <span className="text-xs font-bold block" style={{ color: ink }}>{link.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <SectionCard title="System features — what each module does and where to find it" icon={FileText} darkMode={darkMode} ink={ink} line={line} card={card}>
        <div className="space-y-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.name}
                className="rounded-2xl border p-4"
                style={{ borderColor: line, background: darkMode ? "rgba(15,23,42,0.4)" : "#f8fafc" }}
              >
                <div className="flex items-start gap-3 mb-2">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "rgba(0,74,152,0.1)" }}
                  >
                    <Icon className="w-4 h-4" style={{ color: "#004A98" }} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold" style={{ color: ink }}>{feature.name}</h3>
                    <p className="text-[11px] font-semibold mt-0.5" style={{ color: "#004A98" }}>{feature.where}</p>
                  </div>
                </div>
                <p className="text-sm mb-2" style={{ color: muted }}>
                  <span className="font-semibold" style={{ color: ink }}>What: </span>
                  {feature.what}
                </p>
                <p className="text-sm" style={{ color: muted }}>
                  <span className="font-semibold" style={{ color: ink }}>How: </span>
                  {feature.how}
                </p>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="How to use the system — step-by-step guides" icon={LogIn} darkMode={darkMode} ink={ink} line={line} card={card}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HOW_TO_GUIDES.map((guide) => (
            <div
              key={guide.title}
              className="rounded-2xl border p-4"
              style={{ borderColor: line, background: darkMode ? "rgba(15,23,42,0.4)" : "#f8fafc" }}
            >
              <h3 className="text-sm font-bold mb-3" style={{ color: ink }}>{guide.title}</h3>
              <ol className="space-y-2">
                {guide.steps.map((step, i) => (
                  <li key={step} className="text-sm leading-relaxed flex gap-2" style={{ color: muted }}>
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{ background: "#004A98", color: "#fff" }}
                    >
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Staff roles — who can do what" icon={Users} darkMode={darkMode} ink={ink} line={line} card={card}>
          <div className="space-y-3">
            {ROLES.map((r) => (
              <div key={r.role} className="rounded-xl border p-3" style={{ borderColor: line }}>
                <p className="text-sm font-bold" style={{ color: "#004A98" }}>{r.role}</p>
                <p className="text-sm mt-1" style={{ color: ink }}>{r.access}</p>
                <p className="text-xs mt-1" style={{ color: muted }}>{r.note}</p>
              </div>
            ))}
            <p className="text-xs leading-relaxed pt-1" style={{ color: muted }}>
              Set the role in Supabase Auth → User → Metadata →{" "}
              <code className="text-[11px] px-1 py-0.5 rounded" style={{ background: darkMode ? "#1e293b" : "#f1f5f9" }}>
                role
              </code>
              : admin, encoder, or viewer.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Shortcuts and useful tools" icon={Search} darkMode={darkMode} ink={ink} line={line} card={card}>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: muted }}>Keyboard</p>
              <ul className="space-y-2">
                {SHORTCUTS.map((s) => (
                  <li key={s.action} className="flex items-center justify-between gap-2 text-sm" style={{ color: ink }}>
                    <span style={{ color: muted }}>{s.action}</span>
                    <kbd className="px-2 py-0.5 rounded text-[10px] font-bold border shrink-0" style={{ borderColor: line, background: darkMode ? "#1e293b" : "#f1f5f9" }}>
                      {s.keys}
                    </kbd>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2 pt-2 border-t" style={{ borderColor: line }}>
              {[
                { icon: Filter, text: "Saved filters — on Records and Monitoring; save search and filter presets." },
                { icon: Upload, text: "Bulk import — on Records; upload a CSV to add many projects at once." },
                { icon: Printer, text: "PDF reports — on Reports or via Home briefing tools." },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex gap-2 text-sm" style={{ color: muted }}>
                  <Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "#004A98" }} />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Guest access — for non-staff viewers" icon={Shield} darkMode={darkMode} ink={ink} line={line} card={card}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { step: "1", title: "Request", desc: "Guest selects Guest access on login and enters first and last name." },
            { step: "2", title: "Wait", desc: "Pending screen while waiting for admin approval." },
            { step: "3", title: "View", desc: "Once approved — view-only access to dashboard, analytics, and reports." },
          ].map((item) => (
            <div key={item.step} className="rounded-xl border p-4 text-center" style={{ borderColor: line }}>
              <span className="inline-flex w-8 h-8 rounded-full items-center justify-center text-sm font-bold text-white mb-2" style={{ background: "#004A98" }}>
                {item.step}
              </span>
              <p className="text-sm font-bold" style={{ color: ink }}>{item.title}</p>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: muted }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="rounded-3xl border p-5 flex items-start gap-3" style={{ background: card, borderColor: line }}>
        <HelpCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#004A98" }} />
        <div>
          <p className="text-sm font-bold" style={{ color: ink }}>Need help?</p>
          <p className="text-sm mt-1 leading-relaxed" style={{ color: muted }}>
            Contact your DOST Region II system administrator for account issues, role changes, data corrections, or feature requests.
            For encoding errors, screenshot the message and send it to your admin.
          </p>
        </div>
      </div>
    </div>
  );
}
