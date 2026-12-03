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
  Activity,
  FileSpreadsheet,
  HelpCircle,
  MapPin,
  Grid2x2,
  X,
  ArrowLeftRight,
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

function RailItem({ item, active, onGo }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onGo(item)}
      aria-current={active ? "page" : undefined}
      className="ds-rail-item"
    >
      <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
      <span className="flex-1 truncate">{item.label}</span>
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
  const [showMore, setShowMore] = useState(false);
  const isStarbooks = activeSystem === "starbooks";

  const navGroups = isStarbooks
    ? STARBOOKS_NAV
    : [
        ...(isGuestMode && !canViewData
          ? [{ group: "Overview", items: CEST_NAV[0].items }]
          : CEST_NAV),
        ...(canManageUsers ? [ADMIN_NAV] : [HELP_NAV]),
      ];

  const allItems = navGroups.flatMap((g) => g.items);
  const needsMore = allItems.length > 5;
  const dockItems = needsMore ? allItems.slice(0, 4) : allItems;
  const moreActive = needsMore && !dockItems.some((i) => i.id === activePage);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
        setShowShortcuts(true);
      }
      if (e.key === "Escape") setShowMore(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (item) => {
    setShowMore(false);
    setActivePage(item.id);
    if (item.id.startsWith("starbooks")) {
      navigate("/starbooks");
      return;
    }
    if (item.route) {
      navigate(item.route);
    }
  };

  const ink = darkMode ? "#f1f5f9" : "#0b1b33";
  const muted = darkMode ? "#94a3b8" : "#5b6b82";
  const logo = isStarbooks ? starbooksLogo : cestLogo;
  const systemName = isStarbooks ? "STARBOOKS" : "CEST 2.0";

  return (
    <div className={`h-dvh w-full overflow-hidden flex gap-3 p-0 lg:p-4 ds-app-bg ${darkMode ? "dark" : ""}`}>
      <a href="#main-content" className="ds-skip">
        Skip to content
      </a>

      {/* Desktop floating rail */}
      <aside
        className="hidden lg:flex flex-col w-[248px] xl:w-[264px] shrink-0 rounded-[1.5rem] ds-rail text-white"
        aria-label="Primary"
      >
        <div className="p-5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center p-1.5 shrink-0 shadow-lg shadow-black/20">
              <img src={logo} alt="" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-extrabold truncate" style={{ fontFamily: "var(--font-display)" }}>
                {systemName}
              </p>
              <p className="text-[11px] truncate" style={{ color: "#9db3cf" }}>
                DOST Region II
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 pb-3 space-y-5" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div key={group.group}>
              <p className="px-3 mb-1.5 ds-eyebrow" style={{ color: "#6f88aa", fontSize: "0.625rem" }}>
                {group.group}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <RailItem key={item.id} item={item} active={activePage === item.id} onGo={go} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 space-y-2" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button
            type="button"
            onClick={() => setShowSwitchModal(true)}
            className="ds-rail-item justify-between"
            aria-label={`Switch workspace. Current: ${systemName}`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <ArrowLeftRight className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="truncate">{isStarbooks ? "Go to CEST" : "Go to STARBOOKS"}</span>
            </span>
          </button>
          <div className="flex items-center gap-3 px-3 py-2">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
              style={{ background: "rgba(242,181,68,0.18)", color: "#f2b544" }}
              aria-hidden="true"
            >
              {(displayName || "?").trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold truncate">{displayName}</p>
              <p className="text-[10px]" style={{ color: "#9db3cf" }}>
                {isGuestMode ? "Guest" : canManageUsers ? "Administrator" : "Staff"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col gap-3">
        <header className="shrink-0 ds-topbar flex items-center gap-3 px-3 py-2.5 mx-3 mt-3 lg:mx-0 lg:mt-0 rounded-2xl">
          <div className="lg:hidden flex items-center gap-2 shrink-0 min-w-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center p-1 shrink-0 bg-white border border-slate-200">
              <img src={logo} alt="" className="w-full h-full object-contain" />
            </div>
            <span className="text-sm font-extrabold truncate" style={{ color: ink, fontFamily: "var(--font-display)" }}>
              {systemName}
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
            style={{ background: darkMode ? "rgba(239,68,68,0.14)" : "rgba(220,38,38,0.08)", color: darkMode ? "#fca5a5" : "#b91c1c" }}
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 min-h-0 overflow-auto overflow-x-hidden px-3 sm:px-4 lg:px-1 pb-28 lg:pb-2 scrollbar-thin outline-none"
        >
          {showWorkspaceStrip && (
            <WorkspaceStrip activePage={activePage} darkMode={darkMode} isStarbooks={isStarbooks} />
          )}
          <AnnouncementBanner darkMode={darkMode} />
          {children}
        </main>
      </div>

      {/* Mobile floating dock */}
      <nav
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 rounded-[1.5rem] ds-dock px-2 py-1.5"
        aria-label="Primary"
        style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center justify-around max-w-lg mx-auto gap-1">
          {dockItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item)}
                aria-current={activePage === item.id ? "page" : undefined}
                className="ds-dock-item"
              >
                <Icon className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                <span className="truncate w-full text-center">{item.label}</span>
              </button>
            );
          })}
          {needsMore && (
            <button
              type="button"
              onClick={() => setShowMore(true)}
              aria-current={moreActive ? "page" : undefined}
              aria-haspopup="dialog"
              className="ds-dock-item"
            >
              <Grid2x2 className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              <span>More</span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile "More" sheet */}
      {showMore && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label="All sections">
          <button
            type="button"
            className="absolute inset-0 w-full h-full ds-fade"
            style={{ background: "rgba(3,12,28,0.55)" }}
            onClick={() => setShowMore(false)}
            aria-label="Close menu"
          />
          <div
            className="relative w-full rounded-t-[1.75rem] p-5 ds-rise"
            style={{
              background: darkMode ? "#0d1a2e" : "#ffffff",
              paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold" style={{ color: ink }}>
                Navigate
              </h2>
              <button
                type="button"
                onClick={() => setShowMore(false)}
                className="p-2 rounded-xl"
                style={{ color: muted, background: darkMode ? "rgba(148,163,184,0.12)" : "#f1f5f9" }}
                aria-label="Close"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-4 max-h-[60dvh] overflow-y-auto">
              {navGroups.map((group) => (
                <div key={group.group}>
                  <p className="ds-eyebrow mb-2" style={{ color: muted }}>
                    {group.group}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activePage === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => go(item)}
                          aria-current={active ? "page" : undefined}
                          className="flex flex-col items-center gap-2 py-3 px-2 rounded-2xl text-xs font-semibold"
                          style={{
                            background: active ? "linear-gradient(135deg,#004A98,#0a63c4)" : darkMode ? "#12233b" : "#f3f6fb",
                            color: active ? "#fff" : ink,
                          }}
                        >
                          <Icon className="w-5 h-5" aria-hidden="true" />
                          <span className="text-center leading-tight">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowMore(false);
                  setShowSwitchModal(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold"
                style={{ background: darkMode ? "#12233b" : "#f3f6fb", color: ink }}
              >
                <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                {isStarbooks ? "Switch to CEST" : "Switch to STARBOOKS"}
              </button>
            </div>
          </div>
        </div>
      )}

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
