import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  GraduationCap,
  BarChart3,
  Archive,
  Shield,
  Package,
  LogOut,
  ChevronRight,
  Activity,
  FileSpreadsheet,
  HelpCircle,
  MapPin,
} from "lucide-react";
import cestLogo from "../../Cest Logo.png";
import starbooksLogo from "../../starbooks logo.png";
import { TopBar } from "./TopBar";
import { WorkspaceStrip } from "./WorkspaceStrip";
import { ConfirmModal } from "../ui/ConfirmModal";
import { AnnouncementBanner } from "../ui/AnnouncementBanner";
import { KeyboardShortcutsModal } from "../ui/KeyboardShortcutsModal";

const CEST_NAV = [
  {
    group: "Overview",
    items: [{ id: "dashboard", icon: LayoutDashboard, label: "Home", route: "/dashboard" }],
  },
  {
    group: "Insights",
    items: [
      { id: "analytics", icon: BarChart3, label: "Analytics", route: "/analytics" },
      { id: "monitoring", icon: Activity, label: "Monitoring", route: "/monitoring" },
      { id: "reports", icon: FileSpreadsheet, label: "Reports", route: "/reports" },
    ],
  },
  {
    group: "Data",
    items: [
      { id: "dataentry", icon: FileText, label: "Records", route: "/dataentry" },
      { id: "trainings", icon: GraduationCap, label: "Trainings", route: "/trainings" },
      { id: "archive", icon: Archive, label: "Archive", route: "/archive" },
    ],
  },
];

const ADMIN_NAV = {
  group: "Admin",
  items: [
    { id: "admin", icon: Shield, label: "User Access", route: "/admin" },
    { id: "help", icon: HelpCircle, label: "Help", route: "/help" },
  ],
};

const HELP_NAV = {
  group: "Support",
  items: [{ id: "help", icon: HelpCircle, label: "Help & Guide", route: "/help" }],
};

const STARBOOKS_NAV = [
  {
    group: "STARBOOKS",
    items: [
      { id: "starbooks", icon: Package, label: "Inventory", route: "/starbooks" },
      { id: "starbooks-map", icon: MapPin, label: "Map", route: "/starbooks" },
      { id: "starbooks-archive", icon: Archive, label: "Archive", route: "/starbooks" },
      { id: "starbooks-reports", icon: FileSpreadsheet, label: "Reports", route: "/starbooks" },
      { id: "starbooks-docs", icon: FileText, label: "Documentation", route: "/starbooks" },
    ],
  },
];

function NavButton({ item, active, muted, ink, onGo }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onGo(item)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-all group ${active ? "cest-nav-pill is-active" : ""}`}
      style={{
        background: active ? "linear-gradient(135deg,#004A98,#0066CC)" : "transparent",
        color: active ? "#fff" : muted,
      }}
    >
      <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2.25} />
      <span className="flex-1 truncate">{item.label}</span>
      {!active && (
        <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-opacity shrink-0" />
      )}
    </button>
  );
}

export function AppShell({
  children,
  darkMode,
  setDarkMode,
  activePage,
  setActivePage,
  activeSystem,
  onSwitchSystem,
  isAdmin,
  canManageUsers = false,
  isGuestMode,
  canViewData,
  displayName,
  notificationCount,
  setShowNotifications,
  projects,
  starbooksUnits,
  onLogout,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const showWorkspaceStrip =
    !location.pathname.includes("/analytics/provinces/") && location.pathname !== "/dashboard";
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const isStarbooks = activeSystem === "starbooks";

  const navGroups = isStarbooks
    ? STARBOOKS_NAV
    : [
        ...(isGuestMode && !canViewData
          ? [{ group: "Overview", items: CEST_NAV[0].items }]
          : CEST_NAV),
        ...(canManageUsers ? [ADMIN_NAV] : [HELP_NAV]),
      ];

  const mobileItems = navGroups.flatMap((g) => g.items);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
        setShowShortcuts(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (item) => {
    setActivePage(item.id);
    if (item.id.startsWith("starbooks")) {
      navigate("/starbooks");
      return;
    }
    if (item.route) {
      navigate(item.route);
    }
  };

  const ink = darkMode ? "#f8fafc" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const surface = darkMode ? "#0f172a" : "#ffffff";
  const sidebarBg = darkMode ? "#0b1220" : "#ffffff";
  const line = darkMode ? "#1e293b" : "#e2e8f0";

  return (
    <div className={`h-dvh w-full overflow-hidden flex ${darkMode ? "dark app-canvas" : "app-canvas"}`}>
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col w-[240px] xl:w-[260px] shrink-0 border-r"
        style={{ background: sidebarBg, borderColor: line }}
      >
        <div className="p-5 border-b" style={{ borderColor: line }}>
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center p-1.5 shrink-0"
              style={{ background: "#fff", border: "1px solid rgba(0,74,152,0.12)" }}
            >
              <img src={isStarbooks ? starbooksLogo : cestLogo} alt="" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate" style={{ color: ink }}>
                {isStarbooks ? "STARBOOKS" : "CEST 2.0"}
              </p>
              <p className="text-[10px] truncate" style={{ color: muted }}>
                DOST Region II
              </p>
            </div>
          </div>
          <p className="text-[11px] mt-3 truncate" style={{ color: muted }}>
            Signed in as <span style={{ color: ink }}>{displayName}</span>
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.group}>
              <p
                className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: muted }}
              >
                {group.group}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavButton
                    key={item.id}
                    item={item}
                    active={activePage === item.id}
                    muted={muted}
                    ink={ink}
                    onGo={go}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t space-y-2" style={{ borderColor: line }}>
          <button
            type="button"
            onClick={() => setShowSwitchModal(true)}
            className="w-full rounded-xl p-1 border text-[10px] font-bold uppercase tracking-wide flex"
            style={{
              background: darkMode ? "#1e293b" : "#f8fafc",
              borderColor: line,
            }}
          >
            {["cest", "starbooks"].map((sys) => (
              <span
                key={sys}
                className="flex-1 py-2 rounded-lg text-center transition-all"
                style={{
                  background: activeSystem === sys ? "linear-gradient(135deg,#004A98,#0066CC)" : "transparent",
                  color: activeSystem === sys ? "#fff" : muted,
                }}
              >
                {sys === "cest" ? "CEST" : "STARBOOKS"}
              </span>
            ))}
          </button>
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold"
            style={{
              background: darkMode ? "rgba(239,68,68,0.12)" : "rgba(239,68,68,0.08)",
              color: "#dc2626",
            }}
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col pb-[4.5rem] lg:pb-0">
        <header
          className="shrink-0 flex items-center gap-3 px-4 py-3 lg:px-6 border-b"
          style={{ background: surface, borderColor: line }}
        >
          <div className="lg:hidden flex items-center gap-2 shrink-0 min-w-0">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center p-1 shrink-0"
              style={{ background: "#fff", border: "1px solid rgba(0,74,152,0.12)" }}
            >
              <img src={isStarbooks ? starbooksLogo : cestLogo} alt="" className="w-full h-full object-contain" />
            </div>
            <span className="text-sm font-bold truncate" style={{ color: ink }}>
              {isStarbooks ? "STARBOOKS" : "CEST 2.0"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <TopBar
              variant="island"
              activePage={activePage}
              notificationCount={notificationCount}
              setShowNotifications={setShowNotifications}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              projects={projects}
              onShowShortcuts={() => setShowShortcuts(true)}
              onNavigateToProject={() => {
                setActivePage("dashboard");
                navigate("/dashboard");
              }}
              starbooksUnits={starbooksUnits}
              onNavigateToStarbooksUnit={() => {
                setActivePage("starbooks");
                navigate("/starbooks");
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="lg:hidden p-2.5 rounded-xl shrink-0"
            style={{ background: darkMode ? "rgba(239,68,68,0.12)" : "rgba(239,68,68,0.08)", color: "#dc2626" }}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <main className="flex-1 min-h-0 overflow-auto overflow-x-hidden px-4 py-4 sm:px-6 lg:px-8 lg:py-6 scrollbar-thin">
          {showWorkspaceStrip && (
            <WorkspaceStrip activePage={activePage} darkMode={darkMode} isStarbooks={isStarbooks} />
          )}
          <AnnouncementBanner darkMode={darkMode} />
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t px-1 py-1.5"
        style={{ background: surface, borderColor: line }}
      >
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {mobileItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item)}
                className="flex-1 flex flex-col items-center gap-0.5 py-1 rounded-lg min-w-0"
                style={{ color: active ? "#004A98" : muted }}
              >
                <span
                  className="p-1.5 rounded-lg"
                  style={{
                    background: active ? "linear-gradient(135deg,#004A98,#0066CC)" : "transparent",
                    color: active ? "#fff" : "inherit",
                  }}
                >
                  <Icon className="w-[17px] h-[17px]" strokeWidth={2.25} />
                </span>
                <span className="text-[8px] font-bold truncate w-full text-center">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={onLogout}
        title="Confirm Logout"
        subtitle="Are you sure you want to log out?"
        description="You will be redirected to the login page and will need to sign in again to access the system."
        confirmText="Logout"
        cancelText="Cancel"
        variant="danger"
        darkMode={darkMode}
      />

      <ConfirmModal
        isOpen={showSwitchModal}
        onClose={() => setShowSwitchModal(false)}
        onConfirm={() => {
          setShowSwitchModal(false);
          onSwitchSystem?.();
        }}
        title={isStarbooks ? "Switch to CEST?" : "Switch to STARBOOKS?"}
        subtitle="Change the workspace you are working in"
        description={
          isStarbooks
            ? "You will leave STARBOOKS inventory and return to CEST project records."
            : "You will leave CEST records and open STARBOOKS unit inventory."
        }
        confirmText="Switch"
        cancelText="Stay"
        variant="primary"
        darkMode={darkMode}
      />

      <KeyboardShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
        darkMode={darkMode}
      />
    </div>
  );
}
