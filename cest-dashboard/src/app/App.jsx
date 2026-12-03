import { useState, useEffect, useRef } from "react";
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth, getUserDisplayName } from "../shared/hooks/useAuth.jsx";
import { AppShell } from "../components/layout/AppShell";
import { Toast } from "../components/ui/Toast";
import { NotificationPanel } from "../components/ui/NotificationPanel";
import { LoadingScreen } from "../components/ui/LoadingScreen";
import { ViewModeBanner } from "../components/ui/ViewModeBanner";
import ErrorBoundary from "../components/ui/ErrorBoundary";
import { Dashboard } from "../features/dashboard/Dashboard";
import { ProvincesPage } from "../features/analytics/ProvincesPage";
import { CitiesPage } from "../features/analytics/CitiesPage";
import { BarangaysPage } from "../features/analytics/BarangaysPage";
import { MonitoringPage } from "../features/monitoring/MonitoringPage";
import { ArchivePage } from "../features/archive/ArchivePage";
import { DataEntryPage } from "../features/data-entry/DataEntryPage";
import { StarbooksPage } from "../features/starbooks/StarbooksPage";
import { LoginPage } from "../features/auth/LoginPage";
import { LandingPage } from "../features/auth/LandingPage";
import TrainingsPage from "../features/trainings/TrainingsPage";
import { AdminRequestsPage } from "../features/admin/AdminRequestsPage";
import { HelpPage } from "../features/help/HelpPage";
import { ReportsPage } from "../features/reports/ReportsPage";
import { GuestAccessBlocked } from "../components/ui/GuestAccessBlocked";
import { GuestWaitingScreen } from "../components/ui/GuestWaitingScreen";
import { useToastNotification } from "../shared/hooks/useToastNotification";
import { useAuditLog } from "../shared/hooks/useAuditLog";
import { useNotifications } from "../shared/hooks/useNotifications";
import { auditService, ENTITY_TYPES } from "../shared/services/auditService";
import { db, supabase } from "../shared/services/supabaseClient";
import { transformProject, transformEquipment } from "../shared/utils/dataTransform";
import { statusHistoryService } from "../shared/services/statusHistoryService";
import { offlineDataCache } from "../shared/services/offlineDataCache";
import { useOfflineStatus, isNetworkError } from "../shared/hooks/useOfflineStatus";
import { OfflineIndicator } from "../components/ui/OfflineIndicator";
import { GuestRequiresOnline } from "../components/ui/GuestRequiresOnline";
import { useOfflineSync, shouldQueueMutation } from "../shared/hooks/useOfflineSync";
import { PendingSyncBanner } from "../components/ui/PendingSyncBanner";

const INACTIVITY_TIMEOUT = 60 * 60 * 1000;
const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    loading: authLoading,
    signOut,
    exitGuestMode,
    isGuestMode,
    isReadOnly,
    canAccessApp,
    isAdmin,
    canManageUsers,
    canViewData,
    displayName,
    guestAccessStatus,
    guestDisconnected,
    guestNeedsProfile,
    refreshGuestProfile,
  } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [starbooksUnits, setStarbooksUnits] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [archivedProjects, setArchivedProjects] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const [activeSystem, setActiveSystem] = useState("cest");
  const [authView, setAuthView] = useState("landing");
  const [showNotifications, setShowNotifications] = useState(false);
  const [auditUpdating, setAuditUpdating] = useState(false);
  const [clearedActivityIds, setClearedActivityIds] = useState(() => {
    try {
      const raw = sessionStorage.getItem('cest_activity_cleared_ids');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const { toasts, success, warning, error, removeToast } = useToastNotification();
  const { logs, refreshLogs, getUnreadCount } = useAuditLog();
  const {
    notifications,
    unreadCount: alertsUnreadCount,
    readCount: alertsReadCount,
    markRead: markNotificationRead,
    markAllRead: markAllNotificationsRead,
    clearNotifications,
  } = useNotifications({
    enabled: canAccessApp && (isAdmin || isGuestMode),
    isAdmin,
    isGuestMode,
    guestAccessStatus,
    guestDisconnected,
  });
  const auditUnreadCount = getUnreadCount();
  const visibleAuditLogs = logs.filter((log) => !clearedActivityIds.includes(String(log.id)));
  const activityReadCount = visibleAuditLogs.filter((log) => log.is_read).length;
  const totalNotificationUnread = alertsUnreadCount + (isAdmin ? auditUnreadCount : 0);
  const dataLoadedRef = useRef(false);
  const prevGuestStatusRef = useRef(null);
  const wasOfflineRef = useRef(false);
  const isOffline = useOfflineStatus();
  const [usingOfflineData, setUsingOfflineData] = useState(false);
  const [offlineCachedAt, setOfflineCachedAt] = useState(null);

  const { pendingItems, pendingCount, isSyncing, syncNow, enqueue } = useOfflineSync({
    enabled: isAdmin,
    onSyncComplete: (result) => {
      if (result.synced > 0) {
        dataLoadedRef.current = true;
        loadSupabaseData({ preferNetwork: true });
        success(
          `${result.synced} pending change${result.synced === 1 ? "" : "s"} uploaded successfully.`
        );
      }
      if (result.failed > 0) {
        warning(`${result.failed} pending change(s) could not upload yet.`);
      }
    },
  });

  const queuePendingChange = (type, payload, label, onQueued) => {
    enqueue({ type, payload, label });
    onQueued?.();
  };

  useEffect(() => {
    const pathToPage = {
      "/dashboard": "dashboard",
      "/analytics": "analytics",
      "/monitoring": "monitoring",
      "/archive": "archive",
      "/dataentry": "dataentry",
      "/trainings": "trainings",
      "/reports": "reports",
      "/help": "help",
      "/starbooks": "starbooks",
      "/admin": "admin",
      "/admin/requests": "admin",
      "/admin/approved": "admin",
      "/admin/declined": "admin",
      "/admin/logs": "admin",
    };
    if (location.pathname === "/starbooks") {
      setActivePage((prev) => (prev?.startsWith("starbooks") ? prev : "starbooks"));
    } else if (pathToPage[location.pathname]) {
      setActivePage(pathToPage[location.pathname]);
    } else if (location.pathname.startsWith("/analytics")) {
      setActivePage("analytics");
    }
  }, [location.pathname]);

  useEffect(() => {
    if (prevGuestStatusRef.current === "pending" && guestAccessStatus === "approved") {
      success("Access approved! Loading your dashboard…");
    }
    prevGuestStatusRef.current = guestAccessStatus;
  }, [guestAccessStatus, success]);

  const guardData = (node) => (canViewData ? node : <GuestAccessBlocked darkMode={darkMode} />);
  const guardAdmin = (node) => (canManageUsers ? node : <Navigate to="/dashboard" replace />);

  const uniqueComm = new Set(projects.map((p) => p.community)).size;

  const dashboardProps = {
    projects,
    equipment,
    uniqueComm,
    darkMode,
    isGuestMode,
    guestAccessStatus,
    guestNeedsProfile,
    canViewData,
    isReadOnly,
    isAdmin,
    canManageUsers,
    displayName,
    onGuestSignIn: exitGuestMode,
    onNavigateAdmin: () => {
      setActivePage("admin");
      navigate("/admin");
    },
    onNavigate: (page) => {
      const routes = {
        dashboard: "/dashboard",
        analytics: "/analytics",
        monitoring: "/monitoring",
        reports: "/reports",
        help: "/help",
        dataentry: "/dataentry",
        trainings: "/trainings",
        archive: "/archive",
        admin: "/admin",
      };
      setActivePage(page);
      navigate(routes[page] || `/${page}`);
    },
  };

  useEffect(() => {
    if (canViewData && !authLoading && !dataLoadedRef.current) {
      dataLoadedRef.current = true;
      loadSupabaseData();
    }
    if (!canViewData && !authLoading) {
      dataLoadedRef.current = false;
      setProjects([]);
      setEquipment([]);
      setStarbooksUnits([]);
      setArchivedProjects([]);
      setLoadingData(false);
    }
  }, [canViewData, authLoading]);

  useEffect(() => {
    const failsafeTimeout = setTimeout(() => {
      if (loadingData) {
        console.warn('Data loading failsafe triggered, forcing completion');
        setLoadingData(false);
      }
    }, 15000);

    return () => clearTimeout(failsafeTimeout);
  }, [loadingData]);

  useEffect(() => {
    if (wasOfflineRef.current && !isOffline && isAdmin && canViewData && !authLoading) {
      dataLoadedRef.current = true;
      loadSupabaseData({ preferNetwork: true });
    }
    wasOfflineRef.current = isOffline;
  }, [isOffline, isAdmin, canViewData, authLoading]);

  const restoreFromOfflineCache = () => {
    if (!isAdmin) return false;

    const cached = offlineDataCache.load();
    if (!cached || !offlineDataCache.hasData()) return false;

    setProjects(cached.projects || []);
    setEquipment(cached.equipment || []);
    setStarbooksUnits(cached.starbooksUnits || []);
    setArchivedProjects(cached.archivedProjects || []);
    setUsingOfflineData(true);
    setOfflineCachedAt(cached.cachedAt || null);
    return true;
  };

  const loadSupabaseData = async ({ preferNetwork = false } = {}) => {
    if (!isAdmin) {
      if (!navigator.onLine) {
        setLoadingData(false);
        return;
      }
    } else if (!navigator.onLine && !preferNetwork) {
      if (restoreFromOfflineCache()) {
        setLoadingData(false);
        return;
      }
    }

    try {
      setLoadingData(true);
      if (preferNetwork) setUsingOfflineData(false);

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Data loading timeout")), 10000)
      );

      const [projectsData, equipmentData, starbooksData] = await Promise.race([
        Promise.allSettled([
          db.getProjects(),
          db.getEquipment(),
          db.getActiveStarbooksUnits(),
        ]),
        timeoutPromise,
      ]);

      let nextProjects = [];
      let nextEquipment = [];
      let nextStarbooks = [];
      let hadNetworkFailure = false;

      if (projectsData.status === "fulfilled") {
        nextProjects = projectsData.value || [];
        setProjects(nextProjects);
      } else {
        console.error("Failed to load projects:", projectsData.reason);
        hadNetworkFailure = true;
      }

      if (equipmentData.status === "fulfilled") {
        nextEquipment = equipmentData.value || [];
        setEquipment(nextEquipment);
      } else {
        console.error("Failed to load equipment:", equipmentData.reason);
        hadNetworkFailure = true;
      }

      if (starbooksData.status === "fulfilled") {
        nextStarbooks = starbooksData.value || [];
        setStarbooksUnits(nextStarbooks);
      } else {
        console.error("Failed to load STARBOOKS units:", starbooksData.reason);
        hadNetworkFailure = true;
      }

      let nextArchived = [];

      try {
        const archivedPromise = Promise.allSettled([
          db.getArchivedProjects(),
          db.getArchivedEquipment(),
          supabase.from("trainings").select("*").eq("is_archived", true).order("archived_at", { ascending: false }),
        ]);

        const [archivedP, archivedE, archivedTRes] = await Promise.race([
          archivedPromise,
          new Promise((_, reject) => setTimeout(() => reject(new Error("Archive loading timeout")), 5000)),
        ]);

        nextArchived = [
          ...(archivedP.status === "fulfilled" ? archivedP.value : [])
            .map((p) => ({ ...transformProject(p), _type: "project" }))
            .filter(Boolean),
          ...(archivedE.status === "fulfilled" ? archivedE.value : [])
            .map((e) => ({ ...transformEquipment(e), _type: "equipment" }))
            .filter(Boolean),
          ...((archivedTRes.status === "fulfilled" ? archivedTRes.value.data : null) || []).map((t) => ({
            ...t,
            _type: "training",
          })),
        ];

        setArchivedProjects(nextArchived);
      } catch (archiveErr) {
        console.warn("Archive loading failed, continuing without archived items:", archiveErr);
        hadNetworkFailure = true;
      }

      const loadedAnyLiveData =
        nextProjects.length > 0 || nextEquipment.length > 0 || nextStarbooks.length > 0;

      const previousCache = isAdmin ? offlineDataCache.load() || {} : {};

      if (isAdmin && (loadedAnyLiveData || nextArchived.length > 0)) {
        offlineDataCache.save({
          projects: nextProjects.length > 0 ? nextProjects : previousCache.projects || [],
          equipment: nextEquipment.length > 0 ? nextEquipment : previousCache.equipment || [],
          starbooksUnits: nextStarbooks.length > 0 ? nextStarbooks : previousCache.starbooksUnits || [],
          archivedProjects:
            nextArchived.length > 0 ? nextArchived : previousCache.archivedProjects || [],
        });
      }

      if (isAdmin && (hadNetworkFailure || !navigator.onLine)) {
        if (restoreFromOfflineCache()) {
          warning("You are offline. Showing last saved data from this device.");
        } else if (!loadedAnyLiveData) {
          setProjects([]);
          setEquipment([]);
          setStarbooksUnits([]);
          setArchivedProjects([]);
        }
      } else if (!isAdmin && (hadNetworkFailure || !navigator.onLine)) {
        setProjects([]);
        setEquipment([]);
        setStarbooksUnits([]);
        setArchivedProjects([]);
      } else {
        setUsingOfflineData(false);
        setOfflineCachedAt(null);
      }
    } catch (err) {
      console.error("Critical error loading data:", err);

      if (isAdmin && isNetworkError(err) && restoreFromOfflineCache()) {
        warning("You are offline. Showing last saved data from this device.");
      } else {
        setProjects([]);
        setEquipment([]);
        setStarbooksUnits([]);
        setArchivedProjects([]);

        if (!isNetworkError(err)) {
          error("Failed to load data: " + err.message);
        } else if (isAdmin) {
          warning("No internet connection and no saved data found on this device.");
        }
      }
    } finally {
      setLoadingData(false);
    }
  };

  const handleSwitchSystem = () => {
    const newSystem = activeSystem === "cest" ? "starbooks" : "cest";
    setActiveSystem(newSystem);
    
    if (newSystem === "starbooks") {
      setActivePage("starbooks");
      navigate("/starbooks");
      auditService.logUpdate(ENTITY_TYPES.SYSTEM, 'System Switch', 'Switched to STARBOOKS system');
      success("Switched to STARBOOKS system");
    } else {
      setActivePage("dashboard");
      navigate("/dashboard");
      auditService.logUpdate(ENTITY_TYPES.SYSTEM, 'System Switch', 'Switched to CEST system');
      success("Switched to CEST system");
    }
  };

  useEffect(() => {
    if (activeSystem === "starbooks" && activePage !== "starbooks" && !activePage.startsWith("starbooks-")) {
      setActivePage("starbooks");
    }
  }, [activeSystem, activePage]);

  useEffect(() => {
    if (!canAccessApp) return;

    let inactivityTimer;

    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(async () => {
        await signOut();
        navigate("/");
        warning(isGuestMode ? 'Guest session ended due to inactivity' : 'You have been logged out due to inactivity');
      }, INACTIVITY_TIMEOUT);
    };

    ACTIVITY_EVENTS.forEach(event => {
      document.addEventListener(event, resetTimer);
    });

    resetTimer();

    return () => {
      clearTimeout(inactivityTimer);
      ACTIVITY_EVENTS.forEach(event => {
        document.removeEventListener(event, resetTimer);
      });
    };
  }, [canAccessApp, isGuestMode, navigate, signOut, warning]);

  useEffect(() => {
    const htmlElement = document.documentElement;
    if (darkMode) {
      htmlElement.classList.add('dark');
    } else {
      htmlElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const handleClick = () => {
      if (showNotifications) setShowNotifications(false);
    };

    if (showNotifications) {
      setTimeout(() => {
        document.addEventListener('click', handleClick);
      }, 0);

      return () => document.removeEventListener('click', handleClick);
    }
  }, [showNotifications]);

  const handleAuditMarkRead = async (logId) => {
    try {
      setAuditUpdating(true);
      await db.markAuditLogAsRead(logId);
      await refreshLogs();
    } catch (err) {
      console.error('Error marking audit log as read:', err);
    } finally {
      setAuditUpdating(false);
    }
  };

  const handleAuditMarkAllRead = async () => {
    try {
      setAuditUpdating(true);
      await db.markAllAuditLogsAsRead();
      await refreshLogs();
    } catch (err) {
      console.error('Error marking all audit logs as read:', err);
    } finally {
      setAuditUpdating(false);
    }
  };

  const handleClearReadAlerts = () => {
    const readIds = notifications.filter((n) => n.read).map((n) => n.id);
    clearNotifications(readIds);
  };

  const handleClearReadActivity = () => {
    const readIds = visibleAuditLogs.filter((log) => log.is_read).map((log) => String(log.id));
    if (!readIds.length) return;
    setClearedActivityIds((prev) => {
      const next = [...new Set([...prev, ...readIds])];
      sessionStorage.setItem('cest_activity_cleared_ids', JSON.stringify(next));
      return next;
    });
  };

  const handleNotificationAction = (notification) => {
    if (!notification.read) markNotificationRead(notification.id);
    if (notification.actionTarget === 'admin') {
      setActivePage('admin');
      navigate('/admin');
      setShowNotifications(false);
    }
  };

  const handleArchiveProject = async (project) => {
    if (isReadOnly) { warning('View-only mode: cannot archive records'); return; }
    try {
      if (archivedProjects.some(p => String(p.id) === String(project.id))) return;
      
      const linkedEquipment = equipment.filter(eq => 
        String(eq.project_id) === String(project.id) || 
        eq.project_title === project.project_title
      );
      
      const applyLocalArchive = () => {
        setProjects(prev => prev.filter(p => p.id !== project.id));
        setEquipment(prev => prev.filter(eq => 
          String(eq.project_id) !== String(project.id) && 
          eq.project_title !== project.project_title
        ));
        setArchivedProjects(prev => [
          { ...project, _type: 'project', archived_at: new Date().toISOString(), _syncPending: true },
          ...linkedEquipment.map(eq => ({ ...eq, _type: 'equipment', archived_at: new Date().toISOString(), _syncPending: true })),
          ...prev
        ]);
      };

      if (!isAdmin || navigator.onLine) {
        try {
          applyLocalArchive();
          await db.deleteProject(project.id);
          auditService.logDelete(
            ENTITY_TYPES.PROJECT, 
            project.project_title || project.project,
            linkedEquipment.length > 0 ? `Also archived ${linkedEquipment.length} equipment item(s)` : undefined
          );
          success(`Project and ${linkedEquipment.length} equipment item(s) moved to archive`);
          return;
        } catch (err) {
          await loadSupabaseData();
          if (!shouldQueueMutation(isAdmin, err)) throw err;
        }
      }

      applyLocalArchive();
      queuePendingChange(
        'archiveProject',
        { id: project.id, project },
        `Archive project: ${project.project_title || project.project}`
      );
      success('Project saved as pending. It will upload when you are back online.');
    } catch (err) {
      await loadSupabaseData();
      error('Failed to archive project: ' + err.message);
    }
  };

  const handleArchiveEquipment = async (item) => {
    if (isReadOnly) { warning('View-only mode: cannot archive records'); return; }
    try {
      if (archivedProjects.some(p => String(p.id) === String(item.id))) return;

      const applyLocalArchive = () => {
        setEquipment(prev => prev.filter(e => e.id !== item.id));
        setArchivedProjects(prev => [...prev, { ...item, _type: 'equipment', archived_at: new Date().toISOString(), _syncPending: true }]);
      };

      if (!isAdmin || navigator.onLine) {
        try {
          applyLocalArchive();
          await db.deleteEquipment(item.id);
          auditService.logDelete(ENTITY_TYPES.EQUIPMENT, item.equipment_name || item.equipmentName);
          success(`Equipment moved to archive`);
          return;
        } catch (err) {
          setEquipment(prev => [...prev, item]);
          if (!shouldQueueMutation(isAdmin, err)) throw err;
        }
      }

      applyLocalArchive();
      queuePendingChange(
        'archiveEquipment',
        { id: item.id, item },
        `Archive equipment: ${item.equipment_name || item.equipmentName}`
      );
      success('Equipment saved as pending. It will upload when you are back online.');
    } catch (err) {
      setEquipment(prev => [...prev, item]);
      error('Failed to archive equipment: ' + err.message);
    }
  };

  const handleRestore = async (itemId) => {
    if (isReadOnly) { warning('View-only mode: cannot restore records'); return; }
    const item = archivedProjects.find(p => String(p.id) === String(itemId));
    if (!item) return;
    try {
      if (item._type === 'equipment') {
        await db.restoreEquipment(item.id);
        setEquipment(prev => [...prev, { ...item, is_archived: false }]);
        auditService.logRestore(ENTITY_TYPES.EQUIPMENT, item.equipment_name || item.equipmentName);
        setArchivedProjects(prev => prev.filter(p => String(p.id) !== String(itemId)));
      } else if (item._type === 'training') {
        await supabase.from('trainings').update({ is_archived: false, archived_at: null }).eq('id', item.id);
        auditService.logRestore(ENTITY_TYPES.PROJECT, item.title);
        setArchivedProjects(prev => prev.filter(p => String(p.id) !== String(itemId)));
      } else {
        await db.restoreProject(item.id);
        
        const linkedEquipment = archivedProjects.filter(p => 
          p._type === 'equipment' && 
          (String(p.project_id) === String(item.id) || p.project_title === item.project_title)
        );
        
        setProjects(prev => [...prev, { ...item, is_archived: false }]);
        
        for (const eq of linkedEquipment) {
          await db.restoreEquipment(eq.id);
          setEquipment(prev => [...prev, { ...eq, is_archived: false }]);
        }
        
        setArchivedProjects(prev => prev.filter(p => 
          String(p.id) !== String(itemId) && 
          !(p._type === 'equipment' && (String(p.project_id) === String(item.id) || p.project_title === item.project_title))
        ));
        
        auditService.logRestore(
          ENTITY_TYPES.PROJECT, 
          item.project_title || item.project,
          linkedEquipment.length > 0 ? `Also restored ${linkedEquipment.length} equipment item(s)` : undefined
        );
      }
      success(`Restored successfully!`);
    } catch (err) {
      error('Failed to restore: ' + err.message);
    }
  };

  const handlePermanentDelete = async (itemId) => {
    if (isReadOnly) { warning('View-only mode: cannot delete records'); return; }
    const item = archivedProjects.find(p => String(p.id) === String(itemId));
    if (!item) return;
    
    setArchivedProjects(prev => prev.filter(p => String(p.id) !== String(itemId)));
    
    try {
      if (item._type === 'equipment') {
        await db.permanentDeleteEquipment(item.id);
      } else if (item._type === 'training') {
        const { error: tErr } = await supabase.from('trainings').delete().eq('id', item.id);
        if (tErr) throw tErr;
      } else {
        const linkedEquipment = archivedProjects.filter(p => 
          p._type === 'equipment' && 
          (String(p.project_id) === String(item.id) || p.project_title === item.project_title)
        );
        
        setArchivedProjects(prev => prev.filter(p => 
          !(p._type === 'equipment' && (String(p.project_id) === String(item.id) || p.project_title === item.project_title))
        ));
        
        await db.permanentDeleteProject(item.id);
        
        success(`Permanently deleted project and ${linkedEquipment.length} equipment item(s)`);
        return;
      }
      success('Permanently deleted');
    } catch (err) {
      setArchivedProjects(prev => [...prev, item]);
      error('Failed to permanently delete: ' + err.message);
    }
  };

  const handleAddProject = async (projectData) => {
    if (isReadOnly) { warning('View-only mode: cannot add records'); return; }
    try {
      const run = async () => {
        const newProject = await db.createProject(projectData);

        if (projectData.components && projectData.components.length > 0) {
          for (const componentCode of projectData.components) {
            await db.addProjectComponent(newProject.id, componentCode);
          }
        }

        if (projectData.communities && projectData.communities.length > 0) {
          for (const communityCode of projectData.communities) {
            await db.addProjectCommunityType(newProject.id, communityCode);
          }
        }

        await loadSupabaseData();

        auditService.logCreate(
          ENTITY_TYPES.PROJECT,
          projectData.project_title,
          `Municipality: ${projectData.municipality_id}, Budget: ₱${projectData.amount_funded?.toLocaleString()}`
        );
        success('Project added successfully!');
        return newProject;
      };

      if (!isAdmin || navigator.onLine) {
        try {
          return await run();
        } catch (err) {
          if (!shouldQueueMutation(isAdmin, err)) throw err;
        }
      }

      queuePendingChange(
        'createProjectBundle',
        { projectData, equipmentList: [] },
        `Add project: ${projectData.project_title}`,
        () => {
          setProjects((prev) => [
            {
              id: `pending-${Date.now()}`,
              ...projectData,
              project_title: projectData.project_title,
              _syncPending: true,
            },
            ...prev,
          ]);
        }
      );
      success('Project saved as pending. It will upload when you are back online.');
      return { id: `pending-${Date.now()}`, _pending: true };
    } catch (err) {
      console.error('Error adding project:', err);
      error('Failed to add project: ' + (err.message || 'Unknown error'));
      throw err;
    }
  };

  const handleSaveProjectBundle = async (projectData, equipmentList = []) => {
    if (isReadOnly) { warning('View-only mode: cannot add records'); return; }
    try {
      const run = async () => {
        const newProject = await db.createProject(projectData);

        if (projectData.components?.length) {
          for (const componentCode of projectData.components) {
            await db.addProjectComponent(newProject.id, componentCode);
          }
        }
        if (projectData.communities?.length) {
          for (const communityCode of projectData.communities) {
            await db.addProjectCommunityType(newProject.id, communityCode);
          }
        }

        for (const equipmentData of equipmentList) {
          await db.createEquipment({
            ...equipmentData,
            project_id: newProject.id,
            project_title: projectData.project_title,
          });
        }

        await loadSupabaseData();
        auditService.logCreate(
          ENTITY_TYPES.PROJECT,
          projectData.project_title,
          equipmentList.length
            ? `With ${equipmentList.length} equipment item(s)`
            : `Municipality: ${projectData.municipality_id}`
        );
        success('Project added successfully!');
        return newProject;
      };

      if (!isAdmin || navigator.onLine) {
        try {
          return await run();
        } catch (err) {
          if (!shouldQueueMutation(isAdmin, err)) throw err;
        }
      }

      const pendingId = `pending-${Date.now()}`;
      queuePendingChange(
        'createProjectBundle',
        { projectData, equipmentList },
        `Add project: ${projectData.project_title}`,
        () => {
          setProjects((prev) => [
            {
              id: pendingId,
              ...projectData,
              project_title: projectData.project_title,
              _syncPending: true,
            },
            ...prev,
          ]);
          if (equipmentList.length) {
            setEquipment((prev) => [
              ...equipmentList.map((eq, index) => ({
                id: `pending-eq-${pendingId}-${index}`,
                ...eq,
                project_id: pendingId,
                _syncPending: true,
              })),
              ...prev,
            ]);
          }
        }
      );
      success('Project saved as pending. It will upload when you are back online.');
      return { id: pendingId, _pending: true };
    } catch (err) {
      console.error('Error saving project bundle:', err);
      error('Failed to save project: ' + (err.message || 'Unknown error'));
      throw err;
    }
  };

  const handleAddEquipment = async (equipmentData) => {
    if (isReadOnly) { warning('View-only mode: cannot add records'); return; }
    try {
      const run = async () => {
        await db.createEquipment(equipmentData);
        await loadSupabaseData();
        auditService.logCreate(
          ENTITY_TYPES.EQUIPMENT,
          equipmentData.equipment_name,
          `Quantity: ${equipmentData.units}, Location: ${equipmentData.municipality}`
        );
        success('Equipment added successfully!');
      };

      if (!isAdmin || navigator.onLine) {
        try {
          await run();
          return;
        } catch (err) {
          if (!shouldQueueMutation(isAdmin, err)) throw err;
        }
      }

      queuePendingChange(
        'createEquipment',
        equipmentData,
        `Add equipment: ${equipmentData.equipment_name}`,
        () => {
          setEquipment((prev) => [
            { id: `pending-eq-${Date.now()}`, ...equipmentData, _syncPending: true },
            ...prev,
          ]);
        }
      );
      success('Equipment saved as pending. It will upload when you are back online.');
    } catch (err) {
      console.error('Error adding equipment:', err);
      error('Failed to add equipment: ' + (err.message || 'Unknown error'));
    }
  };

  const handleUpdateProject = async (id, projectData) => {
    if (isReadOnly) { warning('View-only mode: cannot edit records'); return; }
    const existing = projects.find((p) => String(p.id) === String(id));
    const prevStatus = existing?.status;
    try {
      const run = async () => {
        const { components: _components, communities: _communities, ...rest } = projectData;
        await db.updateProject(id, rest);
        await loadSupabaseData();
        if (projectData.status && prevStatus && projectData.status !== prevStatus) {
          statusHistoryService.recordChange({
            projectId: id,
            projectName: projectData.project_title || projectData.project,
            fromStatus: prevStatus,
            toStatus: projectData.status,
            changedBy: getUserDisplayName(user),
          });
        }
        auditService.logUpdate(
          ENTITY_TYPES.PROJECT,
          projectData.project_title || projectData.project,
          `Updated project details`
        );
        success('Project updated successfully!');
      };

      if (!isAdmin || navigator.onLine) {
        try {
          await run();
          return;
        } catch (err) {
          if (!shouldQueueMutation(isAdmin, err)) throw err;
        }
      }

      queuePendingChange(
        'updateProject',
        { id, projectData },
        `Update project: ${projectData.project_title || projectData.project}`,
        () => {
          setProjects((prev) =>
            prev.map((p) => (String(p.id) === String(id) ? { ...p, ...projectData, _syncPending: true } : p))
          );
        }
      );
      success('Project update saved as pending. It will upload when you are back online.');
    } catch (err) {
      console.error('Error updating project:', err);
      error('Failed to update project: ' + err.message);
    }
  };

  const handleBulkImportProjects = async (rows) => {
    if (isReadOnly) {
      warning("View-only mode: cannot import records");
      throw new Error("View-only mode");
    }
    let imported = 0;
    for (const row of rows) {
      const title = row.project_title || row.project || row.title;
      if (!title) continue;
      const projectData = {
        project_title: title,
        year: parseInt(row.year, 10) || new Date().getFullYear(),
        community: row.community || row.barangay || "",
        status: row.status || "Ongoing",
        amount_funded: parseFloat(String(row.amount_funded || row.budget || "0").replace(/,/g, "")) || 0,
        components: row.components
          ? String(row.components).split(/[;,]/).map((c) => c.trim().toLowerCase()).filter(Boolean)
          : [],
        communities: [],
      };
      await handleAddProject(projectData);
      imported += 1;
    }
    if (!imported) throw new Error("No valid project rows found.");
    success(`Imported ${imported} project${imported === 1 ? "" : "s"}.`);
  };

  const handleUpdateEquipment = async (id, equipmentData) => {
    if (isReadOnly) { warning('View-only mode: cannot edit records'); return; }
    try {
      const updatePayload = {
        year: equipmentData.year,
        municipality_id: equipmentData.municipality_id,
        community: equipmentData.community,
        equipment_name: equipmentData.equipment_name || equipmentData.equipmentName,
        units: parseInt(equipmentData.units) || 0,
        units_per_year: equipmentData.units_per_year ? parseInt(equipmentData.units_per_year) : null,
        component_id: equipmentData.component_id || equipmentData.component,
        project_title: equipmentData.project_title || null
      };

      const run = async () => {
        await db.updateEquipment(id, updatePayload);
        await loadSupabaseData();
        auditService.logUpdate(
          ENTITY_TYPES.EQUIPMENT,
          equipmentData.equipment_name || equipmentData.equipmentName,
          `Updated equipment details`
        );
        success('Equipment updated successfully!');
      };

      if (!isAdmin || navigator.onLine) {
        try {
          await run();
          return;
        } catch (err) {
          if (!shouldQueueMutation(isAdmin, err)) throw err;
        }
      }

      queuePendingChange(
        'updateEquipment',
        { id, equipmentData: updatePayload },
        `Update equipment: ${equipmentData.equipment_name || equipmentData.equipmentName}`,
        () => {
          setEquipment((prev) =>
            prev.map((e) => (String(e.id) === String(id) ? { ...e, ...updatePayload, _syncPending: true } : e))
          );
        }
      );
      success('Equipment update saved as pending. It will upload when you are back online.');
    } catch (err) {
      console.error('Error updating equipment:', err);
      error('Failed to update equipment: ' + err.message);
    }
  };

  if (authLoading || isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} darkMode={darkMode} />;
  }

  if (!canAccessApp) {
    if (authView === "landing") {
      return (
        <LandingPage
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onSignIn={() => setAuthView("login")}
          onGuest={() => setAuthView("guest")}
        />
      );
    }
    return (
      <LoginPage
        key={authView}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        initialGuestStep={authView === "guest"}
        onBack={() => setAuthView("landing")}
      />
    );
  }

  if (isGuestMode && guestAccessStatus !== "approved") {
    return (
      <GuestWaitingScreen
        status={guestAccessStatus || "pending"}
        displayName={displayName}
        darkMode={darkMode}
        disconnected={guestDisconnected}
        onStaffSignIn={exitGuestMode}
        onRefresh={refreshGuestProfile}
      />
    );
  }

  if (isGuestMode && guestAccessStatus === "approved" && isOffline) {
    return (
      <GuestRequiresOnline
        darkMode={darkMode}
        onStaffSignIn={exitGuestMode}
      />
    );
  }

  if (loadingData && canViewData) {
    return <LoadingScreen onComplete={() => {}} darkMode={darkMode} />;
  }

  return (
    <ErrorBoundary darkMode={darkMode}>
      <AppShell
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        activePage={activePage}
        setActivePage={setActivePage}
        activeSystem={activeSystem}
        onSwitchSystem={handleSwitchSystem}
        isAdmin={isAdmin}
        canManageUsers={canManageUsers}
        isGuestMode={isGuestMode}
        canViewData={canViewData}
        displayName={displayName}
        notificationCount={totalNotificationUnread}
        setShowNotifications={setShowNotifications}
        projects={projects}
        starbooksUnits={starbooksUnits}
        onLogout={async () => {
          await signOut();
          navigate("/");
        }}
      >
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            onClose={() => removeToast(toast.id)}
          />
        ))}

            {isAdmin && (isOffline || usingOfflineData) && (
              <OfflineIndicator darkMode={darkMode} cachedAt={offlineCachedAt} />
            )}
            {isAdmin && (
              <PendingSyncBanner
                darkMode={darkMode}
                pendingCount={pendingCount}
                failedCount={pendingItems.filter((item) => item.status === "failed").length}
                isSyncing={isSyncing}
                items={pendingItems}
                onSyncNow={syncNow}
              />
            )}
            {isGuestMode && isReadOnly && activePage !== "dashboard" && (
              <div className="mb-6 w-full">
                <ViewModeBanner
                  darkMode={darkMode}
                  onSignIn={exitGuestMode}
                />
              </div>
            )}
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={
                  activeSystem === "starbooks" ? (
                    <Navigate to="/starbooks" replace />
                  ) : activePage === "dashboard" ? (
                    <Dashboard {...dashboardProps} />
                  ) : activePage === "analytics" ? (
                    guardData(<ProvincesPage projects={projects} darkMode={darkMode} />)
                  ) : activePage === "monitoring" ? (
                    guardData(<MonitoringPage projects={projects} darkMode={darkMode} />)
                  ) : activePage === "reports" ? (
                    guardData(
                      <ReportsPage
                        projects={projects}
                        equipment={equipment}
                        darkMode={darkMode}
                        readOnly={isReadOnly}
                      />
                    )
                  ) : activePage === "help" ? (
                    <HelpPage
                      darkMode={darkMode}
                      onNavigate={(page) => {
                        setActivePage(page);
                        navigate(`/${page}`);
                      }}
                    />
                  ) : activePage === "archive" ? (
                    guardData(
                      <ArchivePage
                        archivedProjects={archivedProjects}
                        onRestore={handleRestore}
                        onPermanentDelete={handlePermanentDelete}
                        darkMode={darkMode}
                        readOnly={isReadOnly}
                      />
                    )
                  ) : activePage === "dataentry" ? (
                    guardData(
                      <DataEntryPage
                        projects={projects}
                        equipment={equipment}
                        onAddProject={handleAddProject}
                        onSaveProjectBundle={handleSaveProjectBundle}
                        onAddEquipment={handleAddEquipment}
                        onDeleteProject={handleArchiveProject}
                        onDeleteEquipment={handleArchiveEquipment}
                        onUpdateProject={handleUpdateProject}
                        onUpdateEquipment={handleUpdateEquipment}
                        darkMode={darkMode}
                        isLoading={loadingData}
                        readOnly={isReadOnly}
                        onBulkImport={handleBulkImportProjects}
                      />
                    )
                  ) : activePage === "trainings" ? (
                    guardData(
                      <TrainingsPage
                        darkMode={darkMode}
                        readOnly={isReadOnly}
                        onArchiveTraining={(item) => setArchivedProjects((prev) => [...prev, item])}
                      />
                    )
                  ) : activePage === "admin" ? (
                    guardAdmin(
                      <AdminRequestsPage
                        darkMode={darkMode}
                        adminName={getUserDisplayName(user)}
                      />
                    )
                  ) : activePage === "starbooks" ? (
                    <StarbooksPage darkMode={darkMode} activePage={activePage} readOnly={isReadOnly} />
                  ) : activePage?.startsWith("starbooks") ? (
                    <StarbooksPage darkMode={darkMode} activePage={activePage} readOnly={isReadOnly} />
                  ) : (
                    <PlaceholderPage activePage={activePage} darkMode={darkMode} />
                  )
                }
              />
              <Route
                path="/analytics"
                element={guardData(<ProvincesPage projects={projects} darkMode={darkMode} />)}
              />
              <Route
                path="/analytics/provinces/:provinceId"
                element={guardData(<CitiesPage projects={projects} darkMode={darkMode} />)}
              />
              <Route
                path="/analytics/provinces/:provinceId/cities/:cityName"
                element={guardData(<BarangaysPage projects={projects} darkMode={darkMode} />)}
              />
              <Route
                path="/monitoring"
                element={guardData(<MonitoringPage projects={projects} darkMode={darkMode} />)}
              />
              <Route
                path="/archive"
                element={guardData(
                  <ArchivePage
                    archivedProjects={archivedProjects}
                    onRestore={handleRestore}
                    onPermanentDelete={handlePermanentDelete}
                    darkMode={darkMode}
                    readOnly={isReadOnly}
                  />
                )}
              />
              <Route
                path="/dataentry"
                element={guardData(
                  <DataEntryPage
                    projects={projects}
                    equipment={equipment}
                    onAddProject={handleAddProject}
                    onSaveProjectBundle={handleSaveProjectBundle}
                    onAddEquipment={handleAddEquipment}
                    onDeleteProject={handleArchiveProject}
                    onDeleteEquipment={handleArchiveEquipment}
                    onUpdateProject={handleUpdateProject}
                    onUpdateEquipment={handleUpdateEquipment}
                    darkMode={darkMode}
                    isLoading={loadingData}
                    readOnly={isReadOnly}
                    onBulkImport={handleBulkImportProjects}
                  />
                )}
              />
              <Route
                path="/admin"
                element={guardAdmin(
                  <AdminRequestsPage darkMode={darkMode} adminName={getUserDisplayName(user)} />
                )}
              />
              <Route path="/admin/requests" element={<Navigate to="/admin" replace />} />
              <Route path="/admin/approved" element={<Navigate to="/admin" replace />} />
              <Route path="/admin/declined" element={<Navigate to="/admin" replace />} />
              <Route path="/admin/logs" element={<Navigate to="/admin" replace />} />
              <Route
                path="/reports"
                element={guardData(
                  <ReportsPage
                    projects={projects}
                    equipment={equipment}
                    darkMode={darkMode}
                    readOnly={isReadOnly}
                  />
                )}
              />
              <Route
                path="/help"
                element={
                  <HelpPage
                    darkMode={darkMode}
                    onNavigate={(page) => {
                      setActivePage(page);
                      navigate(`/${page}`);
                    }}
                  />
                }
              />
              <Route
                path="/starbooks"
                element={guardData(<StarbooksPage darkMode={darkMode} activePage={activePage} readOnly={isReadOnly} />)}
              />
              <Route
                path="/trainings"
                element={guardData(
                  <TrainingsPage
                    darkMode={darkMode}
                    readOnly={isReadOnly}
                    onArchiveTraining={(item) => setArchivedProjects((prev) => [...prev, item])}
                  />
                )}
              />
            </Routes>

          {showNotifications && (
            <NotificationPanel
              notifications={notifications}
              auditLogs={visibleAuditLogs}
              darkMode={darkMode}
              isAdmin={isAdmin}
              alertsUnread={alertsUnreadCount}
              alertsRead={alertsReadCount}
              activityUnread={auditUnreadCount}
              activityRead={activityReadCount}
              isUpdatingAudit={auditUpdating}
              onClose={() => setShowNotifications(false)}
              onMarkRead={markNotificationRead}
              onMarkAllRead={markAllNotificationsRead}
              onClearReadAlerts={handleClearReadAlerts}
              onClearReadActivity={handleClearReadActivity}
              onAuditMarkRead={handleAuditMarkRead}
              onAuditMarkAllRead={handleAuditMarkAllRead}
              onAction={handleNotificationAction}
            />
          )}
      </AppShell>
    </ErrorBoundary>
  );
}

function PlaceholderPage({ activePage, darkMode }) {
  return (
    <div className="flex items-center justify-center h-full">
      <div 
        className="text-center p-12 rounded-3xl backdrop-blur-xl shadow-2xl max-w-md animate-fade-in"
        style={{
          backgroundColor: darkMode ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.8)',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: darkMode ? '#1e293b' : '#e2e8f0'
        }}
      >
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-glow">
          <span className="text-5xl">
            {activePage === "dataentry" && "✏️"}
            {activePage === "projects" && "📁"}
            {activePage === "starbooks" && "📚"}
            {activePage === "trainings" && "🎓"}
          </span>
        </div>
        <h2 className="text-3xl font-bold mb-3 gradient-text">
          {activePage === "dataentry" && "Data Entry"}
          {activePage === "projects" && "Projects"}
          {activePage === "starbooks" && "Starbooks"}
          {activePage === "trainings" && "Trainings"}
        </h2>
        <p className="font-medium mb-4" style={{ color: darkMode ? '#94a3b8' : '#475569' }}>
          This feature is coming soon
        </p>
        <div 
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
          style={{
            backgroundColor: darkMode ? 'rgba(59, 130, 246, 0.3)' : '#dbeafe',
            color: darkMode ? '#60a5fa' : '#2563eb'
          }}
        >
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
          In Development
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </HashRouter>
  );
}
