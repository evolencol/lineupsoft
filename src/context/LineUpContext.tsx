"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ActivityLogItem,
  AppNotification,
  AppRole,
  AutomationRule,
  BudgetLine,
  CustomFieldDefinition,
  CustomFieldType,
  DocVerificationStatus,
  EventLifecycleStatus,
  EventPhase,
  EventProject,
  EventTemplate,
  EventVendor,
  EventWorkspaceTab,
  ExpenseRecord,
  FolderCategory,
  MainNavigationSection,
  PaymentOrder,
  PriorityLevel,
  RequiredVendorDocType,
  ROLE_MATRIX,
  RolePermissions,
  SpaceDepartment,
  SpaceSlug,
  TaskComment,
  TaskItem,
  TaskStatus,
  TimeEntry,
  UserProfile,
  WikiDocument,
} from "@/types/lineup";
import {
  SEED_ACTIVITY_LOGS,
  SEED_AUTOMATIONS,
  SEED_BUDGET_LINES,
  SEED_COMMENTS,
  SEED_CUSTOM_FIELDS,
  SEED_DOCS,
  SEED_EVENTS,
  SEED_EXPENSES,
  SEED_NOTIFICATIONS,
  SEED_PAYMENTS,
  SEED_PHASES,
  SEED_SPACES,
  SEED_TASKS,
  SEED_TEMPLATES,
  SEED_TIME_ENTRIES,
  SEED_USERS,
  SEED_VENDORS,
} from "@/data/seedData";
import {
  getTodayIso,
  getVendorCompliance,
  validatePaymentReadiness,
} from "@/lib/formatters";
import { createClient, getSupabaseConfig } from "@/lib/supabase/client";

const STORAGE_KEY = "lineup_os_workspace_v1";
const SESSION_KEY = "lineup_os_session_user_v1";
const THEME_KEY = "lineup_os_theme_v1";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  detail?: string;
}

export interface ActiveTimerState {
  taskId: string;
  startedAtMs: number;
}

interface PersistedWorkspaceState {
  users: UserProfile[];
  events: EventProject[];
  phases: EventPhase[];
  tasks: TaskItem[];
  customFields: CustomFieldDefinition[];
  timeEntries: TimeEntry[];
  comments: TaskComment[];
  budgetLines: BudgetLine[];
  expenses: ExpenseRecord[];
  vendors: EventVendor[];
  payments: PaymentOrder[];
  docs: WikiDocument[];
  automations: AutomationRule[];
  activityLogs: ActivityLogItem[];
  notifications: AppNotification[];
}

interface LineUpContextValue {
  // Auth & Tema
  isHydrated: boolean;
  isOnline: boolean;
  supabaseReady: boolean;
  theme: "light" | "dark";
  toggleTheme: (origin?: { x: number; y: number }) => void;
  setThemeMode: (mode: "light" | "dark", origin?: { x: number; y: number }) => void;
  palette: "slate" | "tide" | "harbour" | "fern" | "ember";
  setPalette: (p: "slate" | "tide" | "harbour" | "fern" | "ember") => void;
  ground: "seafoam" | "stone" | "sand" | "sage" | "sky" | "clay";
  setGround: (g: "seafoam" | "stone" | "sand" | "sage" | "sky" | "clay") => void;
  surface: "solid" | "glass";
  setSurface: (s: "solid" | "glass") => void;
  motion: "full" | "calm";
  setMotion: (m: "full" | "calm") => void;
  currentUser: UserProfile | null;
  permissions: RolePermissions;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  registerAccount: (payload: {
    fullName: string;
    email: string;
    password: string;
    jobTitle: string;
    department: SpaceSlug;
    role: AppRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginAsDemoUser: (userId: string) => void;
  logout: () => Promise<void>;

  // Navegación
  activeSection: MainNavigationSection;
  setActiveSection: (sec: MainNavigationSection) => void;
  selectedSpaceSlug: SpaceSlug | "all";
  setSelectedSpaceSlug: (slug: SpaceSlug | "all") => void;
  selectedEventId: string;
  setSelectedEventId: (eventId: string) => void;
  activeEventTab: EventWorkspaceTab;
  setActiveEventTab: (tab: EventWorkspaceTab) => void;
  selectedFolderFilter: FolderCategory | "Todas";
  setSelectedFolderFilter: (folder: FolderCategory | "Todas") => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (taskId: string | null) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  // Modales globales
  isNewEventModalOpen: boolean;
  setIsNewEventModalOpen: (v: boolean) => void;
  isIntakeModalOpen: boolean;
  setIsIntakeModalOpen: (v: boolean) => void;
  isCopilotOpen: boolean;
  setIsCopilotOpen: (v: boolean) => void;

  // Datos filtrados por permisos RBAC (Matriz 2.2 y Regla 5.3.9)
  spaces: SpaceDepartment[];
  users: UserProfile[];
  events: EventProject[];
  visibleEvents: EventProject[];
  selectedEvent: EventProject | undefined;
  phases: EventPhase[];
  tasks: TaskItem[];
  visibleTasks: TaskItem[];
  customFields: CustomFieldDefinition[];
  timeEntries: TimeEntry[];
  comments: TaskComment[];
  budgetLines: BudgetLine[];
  expenses: ExpenseRecord[];
  vendors: EventVendor[];
  payments: PaymentOrder[];
  docs: WikiDocument[];
  templates: EventTemplate[];
  automations: AutomationRule[];
  activityLogs: ActivityLogItem[];
  notifications: AppNotification[];

  // Toasts
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;

  // Acciones de Eventos
  createEvent: (payload: {
    name: string;
    description: string;
    spaceSlug: SpaceSlug;
    clientName: string;
    cityVenue: string;
    attendeesEstimate: number;
    leaderId: string;
    teamIds: string[];
    startDate: string;
    endDate: string;
    priority: PriorityLevel;
    contractValueCop: number;
    approvedBudgetCop: number;
    templateId?: string;
    generatedTasks?: Array<{
      phaseName: string;
      folderCategory: FolderCategory;
      title: string;
      priority: PriorityLevel;
      estimatedHours: number;
    }>;
  }) => EventProject | null;
  updateEventStatus: (
    eventId: string,
    nextStatus: EventLifecycleStatus,
    closureExceptionNote?: string
  ) => boolean;
  deleteEvent: (eventId: string) => void;

  // Acciones de Tareas, Subtareas, Campos Dinámicos, Comentarios y Tiempo
  createTask: (payload: {
    eventId: string;
    phaseId: string;
    folderCategory: FolderCategory;
    title: string;
    description: string;
    status?: TaskStatus;
    priority: PriorityLevel;
    assigneeIds: string[];
    startDate?: string;
    dueDate: string;
    estimatedHours?: number;
    recurrence?: TaskItem["recurrence"];
    requiresApproval?: boolean;
  }) => TaskItem | null;
  updateTask: (
    taskId: string,
    patch: Partial<TaskItem>,
    auditLabel?: string
  ) => boolean;
  deleteTask: (taskId: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string, assigneeId?: string) => void;
  approveTaskDeliverable: (taskId: string) => void;
  addTaskAttachment: (taskId: string, fileName: string, fileSize: string) => void;
  addComment: (eventId: string, body: string, taskId?: string) => void;
  addCustomField: (payload: {
    name: string;
    type: CustomFieldType;
    options?: string[];
  }) => void;
  updateTaskCustomValue: (
    taskId: string,
    fieldKey: string,
    value: string | number | boolean
  ) => void;

  // Cronómetro en vivo y horas
  activeTimer: ActiveTimerState | null;
  timerElapsedSeconds: number;
  startTimer: (taskId: string) => void;
  stopTimerAndLog: (note?: string) => void;
  addManualTimeEntry: (
    taskId: string,
    hours: number,
    note: string,
    billable?: boolean
  ) => void;

  // Finanzas, Presupuesto y Sobrecostos
  addBudgetLine: (payload: {
    eventId: string;
    category: string;
    concept: string;
    plannedCop: number;
  }) => void;
  addExpense: (payload: {
    eventId: string;
    budgetLineId: string;
    description: string;
    amountCop: number;
    date: string;
    alegraCode?: string;
  }) => void;
  decideOverBudgetExpense: (
    expenseId: string,
    decision: "Aprobado" | "Rechazado"
  ) => void;

  // Proveedores, Artistas, 5 Soportes y Pagos
  addVendor: (payload: {
    eventId: string;
    type: "Proveedor" | "Artista";
    name: string;
    nitOrId: string;
    taxRegime: EventVendor["taxRegime"];
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    serviceDescription: string;
    agreedAmountCop: number;
    hasQuotation: boolean;
    hasContract: boolean;
    requiresSocialSecurity: boolean;
  }) => void;
  confirmVendorHiring: (vendorId: string) => void;
  uploadVendorDocument: (
    vendorId: string,
    docType: RequiredVendorDocType,
    fileName: string
  ) => void;
  verifyVendorDocument: (
    vendorId: string,
    docType: RequiredVendorDocType,
    status: DocVerificationStatus
  ) => void;
  createPaymentOrder: (payload: {
    eventId: string;
    vendorId: string;
    concept: string;
    grossAmountCop: number;
    scheduledDate: string;
  }) => void;
  reviewPaymentTaxes: (
    paymentId: string,
    payload: {
      ivaCop: number;
      reteFuenteCop: number;
      reteIcaCop: number;
      taxNotes: string;
    }
  ) => void;
  approvePaymentOrder: (paymentId: string) => void;
  advancePaymentExecution: (
    paymentId: string,
    nextStatus: "Listo para programar" | "Programado" | "Pagado"
  ) => void;

  // Wiki / Documentos, Intake, Automatizaciones y Notificaciones
  saveWikiDocument: (payload: {
    id?: string;
    eventId: string;
    folderCategory: FolderCategory;
    title: string;
    content: string;
    driveUrl?: string;
    restrictedToCostRoles?: boolean;
  }) => void;
  submitIntakeRequest: (payload: {
    eventId: string;
    requesterName: string;
    department: FolderCategory;
    title: string;
    description: string;
    priority: PriorityLevel;
    neededByDate: string;
  }) => void;
  toggleAutomation: (automationId: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoWorkspace: () => void;
}

const LineUpContext = createContext<LineUpContextValue | null>(null);

function buildInitialState(): PersistedWorkspaceState {
  return {
    users: SEED_USERS,
    events: SEED_EVENTS,
    phases: SEED_PHASES,
    tasks: SEED_TASKS,
    customFields: SEED_CUSTOM_FIELDS,
    timeEntries: SEED_TIME_ENTRIES,
    comments: SEED_COMMENTS,
    budgetLines: SEED_BUDGET_LINES,
    expenses: SEED_EXPENSES,
    vendors: SEED_VENDORS,
    payments: SEED_PAYMENTS,
    docs: SEED_DOCS,
    automations: SEED_AUTOMATIONS,
    activityLogs: SEED_ACTIVITY_LOGS,
    notifications: SEED_NOTIFICATIONS,
  };
}

export function LineUpProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [palette, setPaletteState] = useState<
    "slate" | "tide" | "harbour" | "fern" | "ember"
  >("slate");
  const [ground, setGroundState] = useState<
    "seafoam" | "stone" | "sand" | "sage" | "sky" | "clay"
  >("seafoam");
  const [surface, setSurfaceState] = useState<"solid" | "glass">("solid");
  const [motion, setMotionState] = useState<"full" | "calm">("full");
  const [state, setState] = useState<PersistedWorkspaceState>(buildInitialState);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Navegación principal
  const [activeSection, setActiveSection] =
    useState<MainNavigationSection>("dashboard");
  const [selectedSpaceSlug, setSelectedSpaceSlug] = useState<SpaceSlug | "all">(
    "all"
  );
  const [selectedEventId, setSelectedEventId] = useState<string>("evt-1");
  const [activeEventTab, setActiveEventTab] =
    useState<EventWorkspaceTab>("timeline");
  const [selectedFolderFilter, setSelectedFolderFilter] = useState<
    FolderCategory | "Todas"
  >("Todas");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState("");

  // Modales
  const [isNewEventModalOpen, setIsNewEventModalOpen] = useState(false);
  const [isIntakeModalOpen, setIsIntakeModalOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  // Cronómetro
  const [activeTimer, setActiveTimer] = useState<ActiveTimerState | null>(null);
  const [timerElapsedSeconds, setTimerElapsedSeconds] = useState(0);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const supabaseReady = useMemo(() => getSupabaseConfig().isConfigured, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hidratación inicial desde localStorage + detección online/offline
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("lineup_echora_theme_v1") as
        | "light"
        | "dark"
        | null;
      const initialTheme =
        savedTheme === "dark" || savedTheme === "light" ? savedTheme : "light";
      setTheme(initialTheme);
      document.documentElement.setAttribute("data-theme", initialTheme);

      const savedPalette = localStorage.getItem("lineup_echora_palette_v1") as
        | "slate"
        | "tide"
        | "harbour"
        | "fern"
        | "ember"
        | null;
      const initialPalette =
        savedPalette &&
        ["slate", "tide", "harbour", "fern", "ember"].includes(savedPalette)
          ? savedPalette
          : "slate";
      setPaletteState(initialPalette);
      document.documentElement.setAttribute("data-palette", initialPalette);

      const savedGround = localStorage.getItem("lineup_echora_ground_v1") as
        | "seafoam"
        | "stone"
        | "sand"
        | "sage"
        | "sky"
        | "clay"
        | null;
      const initialGround =
        savedGround &&
        ["seafoam", "stone", "sand", "sage", "sky", "clay"].includes(savedGround)
          ? savedGround
          : "seafoam";
      setGroundState(initialGround);
      document.documentElement.setAttribute("data-ground", initialGround);

      const savedSurface = localStorage.getItem("lineup_echora_surface_v1") as
        | "solid"
        | "glass"
        | null;
      const initialSurface = savedSurface === "glass" ? "glass" : "solid";
      setSurfaceState(initialSurface);
      document.documentElement.setAttribute("data-surface", initialSurface);

      const savedMotion = localStorage.getItem("lineup_echora_motion_v1") as
        | "full"
        | "calm"
        | null;
      const initialMotion = savedMotion === "calm" ? "calm" : "full";
      setMotionState(initialMotion);
      document.documentElement.setAttribute("data-motion", initialMotion);

      const rawWorkspace = localStorage.getItem(STORAGE_KEY);
      let loadedUsers = SEED_USERS;
      if (rawWorkspace) {
        const parsed = JSON.parse(rawWorkspace) as PersistedWorkspaceState;
        if (parsed && Array.isArray(parsed.events) && parsed.events.length > 0) {
          setState(parsed);
          loadedUsers = parsed.users || SEED_USERS;
        }
      }

      const savedUserId = localStorage.getItem(SESSION_KEY);
      if (savedUserId) {
        const found = loadedUsers.find((u) => u.id === savedUserId);
        if (found) {
          setCurrentUser(found);
        }
      }
    } catch {
      // Ignorar errores de almacenamiento restringido
    } finally {
      setIsHydrated(true);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Persistencia automática en localStorage (Soporte Offline / Preview persistente)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar cuota excedida
    }
  }, [state, isHydrated]);

  // Cronómetro activo cada segundo
  useEffect(() => {
    if (!activeTimer) {
      setTimerElapsedSeconds(0);
      return;
    }
    const update = () => {
      setTimerElapsedSeconds(
        Math.max(0, Math.floor((Date.now() - activeTimer.startedAtMs) / 1000))
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [activeTimer]);

  const applyThemeTransition = useCallback(
    (next: "light" | "dark", origin?: { x: number; y: number }) => {
      const commit = () => {
        setTheme(next);
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem("lineup_echora_theme_v1", next);
          localStorage.setItem(THEME_KEY, next);
        } catch {}
      };

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (
        motion === "full" &&
        typeof doc.startViewTransition === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        const x = origin?.x ?? window.innerWidth - 180;
        const y = origin?.y ?? 42;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );
        const transition = doc.startViewTransition(commit);
        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 680,
                easing: "cubic-bezier(0.65, 0, 0.35, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {});
      } else {
        commit();
      }
    },
    [motion]
  );

  const setThemeMode = useCallback(
    (mode: "light" | "dark", origin?: { x: number; y: number }) => {
      if (mode === theme) return;
      applyThemeTransition(mode, origin);
    },
    [theme, applyThemeTransition]
  );

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next = theme === "light" ? "dark" : "light";
      applyThemeTransition(next, origin);
    },
    [theme, applyThemeTransition]
  );

  const setPalette = useCallback(
    (p: "slate" | "tide" | "harbour" | "fern" | "ember") => {
      setPaletteState(p);
      document.documentElement.setAttribute("data-palette", p);
      try {
        localStorage.setItem("lineup_echora_palette_v1", p);
      } catch {}
    },
    []
  );

  const setGround = useCallback(
    (g: "seafoam" | "stone" | "sand" | "sage" | "sky" | "clay") => {
      setGroundState(g);
      document.documentElement.setAttribute("data-ground", g);
      try {
        localStorage.setItem("lineup_echora_ground_v1", g);
      } catch {}
    },
    []
  );

  const setSurface = useCallback((s: "solid" | "glass") => {
    setSurfaceState(s);
    document.documentElement.setAttribute("data-surface", s);
    try {
      localStorage.setItem("lineup_echora_surface_v1", s);
    } catch {}
  }, []);

  const setMotion = useCallback((m: "full" | "calm") => {
    setMotionState(m);
    document.documentElement.setAttribute("data-motion", m);
    try {
      localStorage.setItem("lineup_echora_motion_v1", m);
    } catch {}
  }, []);

  // Permisos activos según Matriz de Roles 2.2
  const permissions: RolePermissions = useMemo(() => {
    if (!currentUser) return ROLE_MATRIX.cliente_externo;
    return ROLE_MATRIX[currentUser.role] ?? ROLE_MATRIX.colaborador;
  }, [currentUser]);

  // Helper interno para registrar auditoría y automatizaciones
  const recordAuditAndNotify = useCallback(
    (opts: {
      eventId?: string;
      taskId?: string;
      action: string;
      fieldChanged?: string;
      oldValue?: string;
      newValue?: string;
      notifyTitle?: string;
      notifyBody?: string;
      notifyType?: AppNotification["type"];
      automationNumber?: number;
    }) => {
      const actorName = currentUser?.fullName || "Sistema Line Up";
      const actorId = currentUser?.id || "system";
      const nowStr = new Date().toLocaleString("es-CO", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });

      setState((prev) => {
        const nextLogs: ActivityLogItem[] = [
          {
            id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            eventId: opts.eventId,
            taskId: opts.taskId,
            actorId,
            actorName,
            action: opts.action,
            fieldChanged: opts.fieldChanged,
            oldValue: opts.oldValue,
            newValue: opts.newValue,
            timestamp: nowStr,
          },
          ...prev.activityLogs,
        ];

        let nextNotifications = prev.notifications;
        let nextAutomations = prev.automations;

        const targetAuto = opts.automationNumber
          ? prev.automations.find((a) => a.number === opts.automationNumber)
          : undefined;

        const shouldFireNotification =
          opts.notifyTitle &&
          (!targetAuto || targetAuto.enabled);

        if (targetAuto && targetAuto.enabled) {
          nextAutomations = prev.automations.map((a) =>
            a.number === opts.automationNumber
              ? { ...a, executionsCount: a.executionsCount + 1 }
              : a
          );
        }

        if (shouldFireNotification && opts.notifyTitle) {
          nextNotifications = [
            {
              id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              recipientId: "ALL",
              title: opts.notifyTitle,
              body: opts.notifyBody || opts.action,
              type: opts.notifyType || "automatizacion",
              eventId: opts.eventId,
              taskId: opts.taskId,
              read: false,
              createdAt: "Ahora",
            },
            ...prev.notifications,
          ];
        }

        return {
          ...prev,
          activityLogs: nextLogs,
          notifications: nextNotifications,
          automations: nextAutomations,
        };
      });
    },
    [currentUser]
  );

  // ==========================================================================
  // AUTENTICACIÓN (Supabase Auth + Motor Local Multi-Rol Persistente)
  // ==========================================================================
  const persistSessionUser = useCallback((user: UserProfile | null) => {
    setCurrentUser(user);
    try {
      if (user) {
        localStorage.setItem(SESSION_KEY, user.id);
        document.cookie = `lu_session=${encodeURIComponent(user.id)}; path=/; max-age=604800; SameSite=Lax`;
      } else {
        localStorage.removeItem(SESSION_KEY);
        document.cookie = "lu_session=; path=/; max-age=0";
      }
    } catch {}
  }, []);

  const loginWithCredentials = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password.trim()) {
        return { ok: false, error: "Ingresa tu correo corporativo y contraseña." };
      }

      // Si Supabase ya está configurado con variables de entorno, autenticar primero contra Supabase Auth
      const supabase = createClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        if (data.user) {
          const matched = state.users.find(
            (u) => u.email.toLowerCase() === cleanEmail
          );
          const sessionProfile: UserProfile = matched || {
            id: data.user.id,
            email: cleanEmail,
            fullName:
              (data.user.user_metadata?.full_name as string) ||
              cleanEmail.split("@")[0],
            jobTitle: "Equipo Line Up",
            department: "produccion",
            role: "lider_pm",
            hourlyRateCop: 95000,
            weeklyCapacityHours: 44,
            initials: cleanEmail.slice(0, 2).toUpperCase(),
            avatarColor: "#0f766e",
          };
          persistSessionUser(sessionProfile);
          pushToast({
            type: "success",
            title: `Bienvenido(a), ${sessionProfile.fullName}`,
            detail: `Sesión iniciada con Supabase Auth · Rol: ${ROLE_MATRIX[sessionProfile.role].label}`,
          });
          return { ok: true };
        }
      }

      // Autenticación local contra cuentas del workspace Line Up Entretenimiento
      const found = state.users.find(
        (u) => u.email.toLowerCase() === cleanEmail
      );
      if (!found) {
        return {
          ok: false,
          error:
            "No encontramos una cuenta con ese correo. Regístrate en la pestaña 'Crear cuenta' o usa un perfil corporativo.",
        };
      }
      if (found.password && found.password !== password) {
        return {
          ok: false,
          error: "Contraseña incorrecta. (Clave corporativa demo: LineUp2026*)",
        };
      }

      persistSessionUser(found);
      if (found.role === "proveedor") {
        setActiveSection("vendors-hub");
      }
      pushToast({
        type: "success",
        title: `Sesión iniciada · ${found.fullName}`,
        detail: `Rol activo: ${ROLE_MATRIX[found.role].label}`,
      });
      return { ok: true };
    },
    [state.users, persistSessionUser, pushToast]
  );

  const registerAccount = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      jobTitle: string;
      department: SpaceSlug;
      role: AppRole;
    }): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = payload.email.trim().toLowerCase();
      if (!payload.fullName.trim() || !cleanEmail || payload.password.length < 6) {
        return {
          ok: false,
          error: "Completa nombre, correo válido y contraseña de mínimo 6 caracteres.",
        };
      }

      if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return {
          ok: false,
          error: "Ya existe un usuario registrado con este correo en Line Up.",
        };
      }

      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: payload.password,
          options: {
            data: {
              full_name: payload.fullName.trim(),
              job_title: payload.jobTitle.trim(),
            },
          },
        });
        if (error) {
          return { ok: false, error: error.message };
        }
      }

      const nameParts = payload.fullName.trim().split(/\s+/);
      const initials = (
        (nameParts[0]?.[0] || "L") + (nameParts[1]?.[0] || "U")
      ).toUpperCase();

      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        email: cleanEmail,
        password: payload.password,
        fullName: payload.fullName.trim(),
        jobTitle: payload.jobTitle.trim() || ROLE_MATRIX[payload.role].label,
        department: payload.department,
        role: payload.role,
        hourlyRateCop: 85000,
        weeklyCapacityHours: 44,
        initials,
        avatarColor: "#0f766e",
      };

      // Asociarlo automáticamente al primer evento activo para que pueda operar de inmediato
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        events: prev.events.map((ev, idx) =>
          idx === 0 ? { ...ev, teamIds: [...ev.teamIds, newUser.id] } : ev
        ),
      }));

      persistSessionUser(newUser);
      pushToast({
        type: "success",
        title: "Cuenta creada exitosamente",
        detail: `${newUser.fullName} · ${ROLE_MATRIX[newUser.role].label}`,
      });
      return { ok: true };
    },
    [state.users, persistSessionUser, pushToast]
  );

  const loginAsDemoUser = useCallback(
    (userId: string) => {
      const found = state.users.find((u) => u.id === userId);
      if (!found) return;
      persistSessionUser(found);
      if (found.role === "proveedor") {
        setActiveSection("vendors-hub");
      } else if (
        !ROLE_MATRIX[found.role].canViewCosts &&
        activeSection === "finance-hub"
      ) {
        setActiveSection("my-work");
      }
      pushToast({
        type: "info",
        title: `Perfil activo: ${found.fullName}`,
        detail: `${ROLE_MATRIX[found.role].label} · Permisos aplicados en tiempo real`,
      });
    },
    [state.users, persistSessionUser, activeSection, pushToast]
  );

  const logout = useCallback(async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setActiveTimer(null);
    persistSessionUser(null);
  }, [persistSessionUser]);

  // ==========================================================================
  // FILTRADO POR VISIBILIDAD DE ROL Y ESPACIO (Matriz 2.2 + Regla 5.3.9)
  // ==========================================================================
  const visibleEvents = useMemo(() => {
    if (!currentUser) return [];
    let list = state.events;
    if (!permissions.viewAll) {
      list = list.filter(
        (ev) =>
          ev.leaderId === currentUser.id ||
          ev.teamIds.includes(currentUser.id) ||
          state.vendors.some(
            (v) => v.eventId === ev.id && v.linkedUserId === currentUser.id
          )
      );
    }
    if (selectedSpaceSlug !== "all") {
      list = list.filter((ev) => ev.spaceSlug === selectedSpaceSlug);
    }
    return list;
  }, [currentUser, permissions.viewAll, state.events, state.vendors, selectedSpaceSlug]);

  // Mantener un evento seleccionado válido cuando cambian filtros o rol
  useEffect(() => {
    if (visibleEvents.length > 0 && !visibleEvents.some((e) => e.id === selectedEventId)) {
      setSelectedEventId(visibleEvents[0].id);
    }
  }, [visibleEvents, selectedEventId]);

  const selectedEvent = useMemo(
    () =>
      visibleEvents.find((e) => e.id === selectedEventId) ||
      state.events.find((e) => e.id === selectedEventId),
    [visibleEvents, state.events, selectedEventId]
  );

  const visibleTasks = useMemo(() => {
    const allowedEventIds = new Set(visibleEvents.map((e) => e.id));
    return state.tasks.filter((t) => {
      if (!allowedEventIds.has(t.eventId)) return false;
      if (
        currentUser?.role === "colaborador" &&
        permissions.onlyAssigned &&
        !t.assigneeIds.includes(currentUser.id)
      ) {
        // En el evento donde participa, el colaborador ve sus tareas asignadas prioritariamente
        // pero también ve las tareas del evento en que es miembro (Regla 5.3.9)
        return true;
      }
      if (currentUser?.role === "proveedor") {
        return false;
      }
      return true;
    });
  }, [visibleEvents, state.tasks, currentUser, permissions.onlyAssigned]);

  // ==========================================================================
  // ACCIONES DE EVENTOS (Con Automatización #1, #2 y Reglas 5.3.1 / 5.3.8)
  // ==========================================================================
  const createEvent = useCallback(
    (payload: {
      name: string;
      description: string;
      spaceSlug: SpaceSlug;
      clientName: string;
      cityVenue: string;
      attendeesEstimate: number;
      leaderId: string;
      teamIds: string[];
      startDate: string;
      endDate: string;
      priority: PriorityLevel;
      contractValueCop: number;
      approvedBudgetCop: number;
      templateId?: string;
      generatedTasks?: Array<{
        phaseName: string;
        folderCategory: FolderCategory;
        title: string;
        priority: PriorityLevel;
        estimatedHours: number;
      }>;
    }): EventProject | null => {
      if (!permissions.canCreateEdit) {
        pushToast({
          type: "error",
          title: "Permiso denegado",
          detail: "Tu rol actual no tiene permisos para crear eventos.",
        });
        return null;
      }

      const nextNumber = state.events.length + 1;
      const code = `EVT-2026-${String(nextNumber).padStart(3, "0")}`;
      const newEventId = `evt-${Date.now()}`;

      const uniqueTeam = Array.from(
        new Set([
          payload.leaderId,
          ...(currentUser ? [currentUser.id] : []),
          ...payload.teamIds,
        ])
      );

      // Si lo crea Gerencia o Super Admin puede nacer Aprobado/En planeación; si no, nace En evaluación (Regla 5.3.1)
      const initialStatus: EventLifecycleStatus = permissions.canApproveEvents
        ? "En planeación"
        : "En evaluación";

      const newEvent: EventProject = {
        id: newEventId,
        code,
        spaceSlug: payload.spaceSlug,
        name: payload.name.trim(),
        description: payload.description.trim(),
        clientName: payload.clientName.trim() || "Cliente Directo Line Up",
        cityVenue: payload.cityVenue.trim() || "Bogotá D.C.",
        attendeesEstimate: payload.attendeesEstimate || 500,
        leaderId: payload.leaderId,
        teamIds: uniqueTeam,
        startDate: payload.startDate,
        endDate: payload.endDate,
        status: initialStatus,
        priority: payload.priority,
        contractValueCop: payload.contractValueCop,
        approvedBudgetCop: payload.approvedBudgetCop,
        approvedById: permissions.canApproveEvents ? currentUser?.id : undefined,
        approvedAt: permissions.canApproveEvents ? getTodayIso() : undefined,
        driveFolderUrl: `https://drive.google.com/drive/folders/${code.toLowerCase()}`,
        createdAt: getTodayIso(),
      };

      // Automatización #1: Crear estructura completa de fases, tareas, presupuesto y documento operativo
      const template = payload.templateId
        ? SEED_TEMPLATES.find((t) => t.id === payload.templateId)
        : undefined;

      const phaseNames = payload.generatedTasks?.length
        ? Array.from(new Set(payload.generatedTasks.map((g) => g.phaseName)))
        : template?.phases || [
            "1. Planeación y Permisos",
            "2. Contratación Proveedores y Artistas",
            "3. Producción, Mercadeo y Ejecución",
            "4. Cierre Operativo y Financiero",
          ];

      const phaseColors = ["#0284c7", "#b45309", "#e11d48", "#059669", "#0f766e"];
      const createdPhases: EventPhase[] = phaseNames.map((pName, idx) => ({
        id: `ph-${newEventId}-${idx + 1}`,
        eventId: newEventId,
        name: pName,
        color: phaseColors[idx % phaseColors.length],
        order: idx + 1,
        startDate: payload.startDate,
        endDate: payload.endDate,
      }));

      const addDaysIso = (baseIso: string, days: number) => {
        const ms = new Date(`${baseIso}T12:00:00`).getTime() + days * 86400000;
        return new Date(ms).toISOString().slice(0, 10);
      };

      let createdTasks: TaskItem[] = [];
      if (payload.generatedTasks && payload.generatedTasks.length > 0) {
        createdTasks = payload.generatedTasks.map((gt, idx) => {
          const matchedPhase =
            createdPhases.find((p) => p.name === gt.phaseName) ||
            createdPhases[0];
          return {
            id: `tsk-${Date.now()}-${idx}`,
            eventId: newEventId,
            phaseId: matchedPhase.id,
            folderCategory: gt.folderCategory,
            title: gt.title,
            description: `Tarea autogenerada para ${newEvent.name} (${code}).`,
            status: "Pendiente",
            priority: gt.priority,
            assigneeIds: [payload.leaderId],
            startDate: payload.startDate,
            dueDate: addDaysIso(payload.startDate, (idx + 1) * 4),
            estimatedHours: gt.estimatedHours,
            loggedHours: 0,
            recurrence: "Ninguna",
            requiresApproval: idx === 0,
            subtasks: [],
            attachments: [],
            customValues: {},
            createdAt: getTodayIso(),
            updatedAt: getTodayIso(),
          };
        });
      } else if (template) {
        createdTasks = template.tasks.map((tt, idx) => ({
          id: `tsk-${Date.now()}-${idx}`,
          eventId: newEventId,
          phaseId:
            createdPhases[Math.min(tt.phaseIndex, createdPhases.length - 1)].id,
          folderCategory: tt.folderCategory,
          title: tt.title,
          description: `Creada desde plantilla '${template.name}'.`,
          status: "Pendiente",
          priority: tt.priority,
          assigneeIds: [payload.leaderId],
          startDate: payload.startDate,
          dueDate: addDaysIso(payload.startDate, tt.offsetDays),
          estimatedHours: tt.estimatedHours,
          loggedHours: 0,
          recurrence: "Ninguna",
          requiresApproval: Boolean(tt.requiresApproval),
          subtasks: [],
          attachments: [],
          customValues: {},
          createdAt: getTodayIso(),
          updatedAt: getTodayIso(),
        }));
      } else {
        createdTasks = [
          {
            id: `tsk-${Date.now()}-1`,
            eventId: newEventId,
            phaseId: createdPhases[0].id,
            folderCategory: "Planeación y producción",
            title: "Definir cronograma maestro y responsables por área",
            description: "Kickoff operativo con Producción, Comercial, Mercadeo y Contabilidad.",
            status: "Pendiente",
            priority: "Alta",
            assigneeIds: [payload.leaderId],
            startDate: payload.startDate,
            dueDate: addDaysIso(payload.startDate, 5),
            estimatedHours: 6,
            loggedHours: 0,
            recurrence: "Ninguna",
            requiresApproval: false,
            subtasks: [],
            attachments: [],
            customValues: {},
            createdAt: getTodayIso(),
            updatedAt: getTodayIso(),
          },
        ];
      }

      const budgetBreakdown =
        template?.budgetCategories || [
          { category: "Artistas & Talento", concept: "Contratación artística y hospitality", pct: 0.38 },
          { category: "Producción Técnica", concept: "Audio, iluminación, video y estructuras", pct: 0.34 },
          { category: "Venue, Permisos & Logística", concept: "Locación, pólizas y seguridad", pct: 0.18 },
          { category: "Mercadeo & Difusión", concept: "Campaña digital y piezas", pct: 0.10 },
        ];

      const createdBudgets: BudgetLine[] = budgetBreakdown.map((b, idx) => ({
        id: `bdg-${newEventId}-${idx + 1}`,
        eventId: newEventId,
        category: b.category,
        concept: b.concept,
        plannedCop: Math.round(payload.approvedBudgetCop * b.pct),
      }));

      const kickoffDoc: WikiDocument = {
        id: `doc-${newEventId}-1`,
        eventId: newEventId,
        folderCategory: "Planeación y producción",
        title: `Acta de Inicio & Brief General — ${code}`,
        content: `# ${newEvent.name} (${code})\n\n- **Cliente:** ${newEvent.clientName}\n- **Ciudad / Venue:** ${newEvent.cityVenue}\n- **Fecha Inicio:** ${newEvent.startDate} · **Fecha Fin:** ${newEvent.endDate}\n\n## Descripción del Evento\n${newEvent.description}`,
        driveUrl: newEvent.driveFolderUrl,
        restrictedToCostRoles: false,
        updatedById: currentUser?.id || payload.leaderId,
        updatedAt: getTodayIso(),
      };

      setState((prev) => ({
        ...prev,
        events: [newEvent, ...prev.events],
        phases: [...prev.phases, ...createdPhases],
        tasks: [...createdTasks, ...prev.tasks],
        budgetLines: [...prev.budgetLines, ...createdBudgets],
        docs: [kickoffDoc, ...prev.docs],
      }));

      recordAuditAndNotify({
        eventId: newEventId,
        action: `Creó el evento ${code}: ${newEvent.name}`,
        fieldChanged: "Espacio del Evento",
        newValue: `${createdPhases.length} fases, ${createdTasks.length} tareas y presupuesto inicial creados`,
        notifyTitle: `Automatización #1: Espacio creado para ${code}`,
        notifyBody: `Se habilitaron automáticamente tareas, presupuesto, proveedores, documentos y pagos para "${newEvent.name}".`,
        notifyType: "automatizacion",
        automationNumber: 1,
      });

      setSelectedSpaceSlug("all");
      setSelectedEventId(newEventId);
      setActiveSection("event-workspace");
      setActiveEventTab("timeline");

      pushToast({
        type: "success",
        title: `Evento ${code} creado`,
        detail: "Automatización #1 generó fases, tareas, presupuesto y carpeta documental.",
      });

      return newEvent;
    },
    [permissions, state.events.length, currentUser, recordAuditAndNotify, pushToast]
  );

  const updateEventStatus = useCallback(
    (
      eventId: string,
      nextStatus: EventLifecycleStatus,
      closureExceptionNote?: string
    ): boolean => {
      const ev = state.events.find((e) => e.id === eventId);
      if (!ev) return false;

      // Regla 5.3.1: Solo Gerencia / Super Admin puede pasar de "En evaluación" a "Aprobado" (o etapas posteriores)
      if (
        ev.status === "En evaluación" &&
        nextStatus !== "En evaluación" &&
        !permissions.canApproveEvents
      ) {
        pushToast({
          type: "error",
          title: "Bloqueo Regla 5.3.1 — Autorización de Gerencia",
          detail:
            "Un evento solo puede pasar de 'En evaluación' a 'Aprobado' cuando Gerencia o Dirección lo autorice.",
        });
        return false;
      }

      // Regla 5.3.8: Cierre del evento bloqueado si hay pendientes sin excepción aprobada por Gerencia
      if (nextStatus === "Finalizado") {
        const openTasks = state.tasks.filter(
          (t) =>
            t.eventId === eventId &&
            t.status !== "Completada" &&
            t.status !== "Cancelada"
        );
        const pendingExpenses = state.expenses.filter(
          (x) => x.eventId === eventId && x.approvalStatus === "Pendiente Gerencia"
        );
        const pendingPayments = state.payments.filter(
          (p) => p.eventId === eventId && p.status !== "Pagado"
        );
        const incompleteVendors = state.vendors
          .filter((v) => v.eventId === eventId)
          .filter((v) => !getVendorCompliance(v).isAllVerified);

        const hasPendings =
          openTasks.length > 0 ||
          pendingExpenses.length > 0 ||
          pendingPayments.length > 0 ||
          incompleteVendors.length > 0;

        if (hasPendings) {
          if (!closureExceptionNote?.trim()) {
            pushToast({
              type: "warning",
              title: "Bloqueo Regla 5.3.8 — Pendientes antes de Finalizar",
              detail: `Quedan ${openTasks.length} tareas abiertas, ${incompleteVendors.length} proveedores con soportes sin verificar y ${pendingPayments.length} pagos pendientes. Gerencia debe registrar una excepción aprobada para cerrar.`,
            });
            return false;
          }
          if (!permissions.canApproveEvents) {
            pushToast({
              type: "error",
              title: "Excepción de cierre requiere Gerencia",
              detail:
                "Solo Gerencia puede aprobar una excepción de cierre con pendientes abiertos (Regla 5.3.8).",
            });
            return false;
          }
        }
      }

      const wasInEvaluation = ev.status === "En evaluación";

      setState((prev) => ({
        ...prev,
        events: prev.events.map((item) =>
          item.id === eventId
            ? {
                ...item,
                status: nextStatus,
                approvedById:
                  wasInEvaluation && nextStatus !== "En evaluación"
                    ? currentUser?.id
                    : item.approvedById,
                approvedAt:
                  wasInEvaluation && nextStatus !== "En evaluación"
                    ? getTodayIso()
                    : item.approvedAt,
                closureExceptionNote:
                  closureExceptionNote?.trim() || item.closureExceptionNote,
                closureExceptionApprovedBy: closureExceptionNote?.trim()
                  ? currentUser?.fullName
                  : item.closureExceptionApprovedBy,
              }
            : item
        ),
      }));

      recordAuditAndNotify({
        eventId,
        action: `Actualizó estado del evento ${ev.code}`,
        fieldChanged: "Estado del Evento",
        oldValue: ev.status,
        newValue: nextStatus,
        notifyTitle: wasInEvaluation
          ? `Automatización #2: Evento ${ev.code} Aprobado por Gerencia`
          : `Evento ${ev.code} pasó a '${nextStatus}'`,
        notifyBody: wasInEvaluation
          ? `Se notificó al equipo responsable y se habilitó la etapa de planeación para ${ev.name}.`
          : closureExceptionNote
          ? `Cierre autorizado con excepción de Gerencia: "${closureExceptionNote}"`
          : `Nuevo estado operativo: ${nextStatus}.`,
        notifyType: "aprobacion",
        automationNumber: wasInEvaluation ? 2 : undefined,
      });

      pushToast({
        type: "success",
        title: `${ev.code} → ${nextStatus}`,
        detail: wasInEvaluation
          ? "Automatización #2 notificó al equipo y habilitó planeación."
          : "Estado del ciclo de vida actualizado.",
      });
      return true;
    },
    [state, permissions.canApproveEvents, currentUser, recordAuditAndNotify, pushToast]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      if (!permissions.canDelete) {
        pushToast({
          type: "error",
          title: "Sin permiso para eliminar",
          detail: "Según la Matriz 2.2, solo Super Admin y Gerencia pueden eliminar registros.",
        });
        return;
      }
      const target = state.events.find((e) => e.id === eventId);
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== eventId),
        tasks: prev.tasks.filter((t) => t.eventId !== eventId),
      }));
      if (target) {
        pushToast({
          type: "info",
          title: `Evento ${target.code} eliminado`,
        });
      }
    },
    [permissions.canDelete, state.events, pushToast]
  );

  // ==========================================================================
  // ACCIONES DE TAREAS, SUBTAREAS, CAMPOS PERSONALIZADOS Y TIEMPO
  // ==========================================================================
  const createTask = useCallback(
    (payload: {
      eventId: string;
      phaseId: string;
      folderCategory: FolderCategory;
      title: string;
      description: string;
      status?: TaskStatus;
      priority: PriorityLevel;
      assigneeIds: string[];
      startDate?: string;
      dueDate: string;
      estimatedHours?: number;
      recurrence?: TaskItem["recurrence"];
      requiresApproval?: boolean;
    }): TaskItem | null => {
      if (!permissions.canCreateEdit) {
        pushToast({
          type: "error",
          title: "Modo solo lectura",
          detail: "Tu rol no tiene permisos para crear tareas.",
        });
        return null;
      }

      // Regla 5.3.2: Toda tarea deberá tener una persona responsable y una fecha de entrega
      if (!payload.assigneeIds.length || !payload.dueDate) {
        pushToast({
          type: "error",
          title: "Bloqueo Regla 5.3.2 — Campos obligatorios",
          detail:
            "Toda tarea debe tener al menos una persona responsable asignada y una fecha de entrega.",
        });
        return null;
      }

      if (!payload.title.trim()) {
        pushToast({
          type: "error",
          title: "Título obligatorio",
          detail: "Escribe un nombre descriptivo para la tarea.",
        });
        return null;
      }

      const newTask: TaskItem = {
        id: `tsk-${Date.now()}`,
        eventId: payload.eventId,
        phaseId: payload.phaseId,
        folderCategory: payload.folderCategory,
        title: payload.title.trim(),
        description: payload.description.trim(),
        status: payload.status || "Pendiente",
        priority: payload.priority,
        assigneeIds: payload.assigneeIds,
        startDate: payload.startDate || getTodayIso(),
        dueDate: payload.dueDate,
        estimatedHours: payload.estimatedHours ?? 4,
        loggedHours: 0,
        recurrence: payload.recurrence || "Ninguna",
        requiresApproval: Boolean(payload.requiresApproval),
        subtasks: [],
        attachments: [],
        customValues: {},
        createdAt: getTodayIso(),
        updatedAt: getTodayIso(),
      };

      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));

      const assigneeNames = state.users
        .filter((u) => payload.assigneeIds.includes(u.id))
        .map((u) => u.fullName)
        .join(", ");

      recordAuditAndNotify({
        eventId: payload.eventId,
        taskId: newTask.id,
        action: `Creó y asignó tarea "${newTask.title}"`,
        fieldChanged: "Responsable",
        newValue: `${assigneeNames} · Vence ${newTask.dueDate}`,
        notifyTitle: `Automatización #3: Nueva tarea asignada`,
        notifyBody: `"${newTask.title}" asignada a ${assigneeNames} con entrega ${newTask.dueDate}.`,
        notifyType: "tarea",
        automationNumber: 3,
      });

      pushToast({
        type: "success",
        title: "Tarea creada",
        detail: `Asignada a ${assigneeNames} (Automatización #3 ejecutada).`,
      });
      return newTask;
    },
    [permissions.canCreateEdit, state.users, recordAuditAndNotify, pushToast]
  );

  const updateTask = useCallback(
    (
      taskId: string,
      patch: Partial<TaskItem>,
      auditLabel?: string
    ): boolean => {
      if (!permissions.canCreateEdit) {
        pushToast({
          type: "error",
          title: "Sin permiso de edición",
          detail: "Tu rol solo permite consulta.",
        });
        return false;
      }

      const existing = state.tasks.find((t) => t.id === taskId);
      if (!existing) return false;

      const nextAssignees = patch.assigneeIds ?? existing.assigneeIds;
      const nextDue = patch.dueDate ?? existing.dueDate;

      // Regla 5.3.2 al editar
      if (nextAssignees.length === 0 || !nextDue) {
        pushToast({
          type: "error",
          title: "Bloqueo Regla 5.3.2",
          detail: "No puedes dejar una tarea sin responsable o sin fecha de entrega.",
        });
        return false;
      }

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? { ...t, ...patch, updatedAt: getTodayIso() }
            : t
        ),
      }));

      // Automatización #6 si pasa a revisión
      if (patch.status && patch.status !== existing.status) {
        const movedToReview = patch.status === "En revisión";
        recordAuditAndNotify({
          eventId: existing.eventId,
          taskId,
          action: `Cambió estado de "${existing.title}"`,
          fieldChanged: "Estado",
          oldValue: existing.status,
          newValue: patch.status,
          notifyTitle: movedToReview
            ? `Automatización #6: Tarea lista para revisión`
            : undefined,
          notifyBody: movedToReview
            ? `"${existing.title}" requiere revisión y visto bueno del líder/aprobador.`
            : undefined,
          notifyType: "aprobacion",
          automationNumber: movedToReview ? 6 : undefined,
        });
      } else if (auditLabel) {
        recordAuditAndNotify({
          eventId: existing.eventId,
          taskId,
          action: `${auditLabel} en "${existing.title}"`,
          fieldChanged: auditLabel,
        });
      }

      return true;
    },
    [permissions.canCreateEdit, state.tasks, recordAuditAndNotify, pushToast]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      if (!permissions.canDelete) {
        pushToast({
          type: "error",
          title: "Eliminación restringida",
          detail: "Solo Super Admin y Gerencia pueden eliminar tareas (Matriz 2.2).",
        });
        return;
      }
      const existing = state.tasks.find((t) => t.id === taskId);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      if (selectedTaskId === taskId) setSelectedTaskId(null);
      if (existing) {
        recordAuditAndNotify({
          eventId: existing.eventId,
          action: `Eliminó la tarea "${existing.title}"`,
        });
        pushToast({ type: "info", title: "Tarea eliminada" });
      }
    },
    [permissions.canDelete, state.tasks, selectedTaskId, recordAuditAndNotify, pushToast]
  );

  const toggleSubtask = useCallback(
    (taskId: string, subtaskId: string) => {
      if (!permissions.canCreateEdit) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: t.subtasks.map((s) =>
                  s.id === subtaskId ? { ...s, completed: !s.completed } : s
                ),
              }
            : t
        ),
      }));
    },
    [permissions.canCreateEdit]
  );

  const addSubtask = useCallback(
    (taskId: string, title: string, assigneeId?: string) => {
      if (!permissions.canCreateEdit || !title.trim()) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: [
                  ...t.subtasks,
                  {
                    id: `sub-${Date.now()}`,
                    title: title.trim(),
                    completed: false,
                    assigneeId,
                  },
                ],
              }
            : t
        ),
      }));
    },
    [permissions.canCreateEdit]
  );

  const approveTaskDeliverable = useCallback(
    (taskId: string) => {
      if (
        !currentUser ||
        !["super_admin", "gerencia", "lider_pm"].includes(currentUser.role)
      ) {
        pushToast({
          type: "error",
          title: "Firma restringida",
          detail: "Solo Líder PM, Gerencia o Super Admin pueden firmar entregables.",
        });
        return;
      }
      const existing = state.tasks.find((t) => t.id === taskId);
      if (!existing) return;

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: "Completada",
                approvedById: currentUser.id,
                approvedAt: getTodayIso(),
              }
            : t
        ),
      }));

      recordAuditAndNotify({
        eventId: existing.eventId,
        taskId,
        action: `Firmó y aprobó entregable "${existing.title}"`,
        fieldChanged: "Firma de Aprobación",
        oldValue: existing.status,
        newValue: `Aprobado por ${currentUser.fullName}`,
        notifyTitle: `Entregable aprobado: ${existing.title}`,
        notifyBody: `Firmado digitalmente por ${currentUser.fullName}.`,
        notifyType: "aprobacion",
      });
      pushToast({
        type: "success",
        title: "Entregable aprobado y firmado",
        detail: `Trazabilidad registrada a nombre de ${currentUser.fullName}.`,
      });
    },
    [currentUser, state.tasks, recordAuditAndNotify, pushToast]
  );

  const addTaskAttachment = useCallback(
    (taskId: string, fileName: string, fileSize: string) => {
      if (!fileName.trim()) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                attachments: [
                  ...t.attachments,
                  {
                    id: `att-${Date.now()}`,
                    fileName: fileName.trim(),
                    fileSize,
                    uploadedBy: currentUser?.fullName || "Usuario",
                    uploadedAt: getTodayIso(),
                  },
                ],
              }
            : t
        ),
      }));
      pushToast({
        type: "success",
        title: "Archivo adjuntado a la tarea",
        detail: fileName,
      });
    },
    [currentUser, pushToast]
  );

  const addComment = useCallback(
    (eventId: string, body: string, taskId?: string) => {
      if (!currentUser || !body.trim()) return;
      const mentionMatches = Array.from(
        body.matchAll(/@([A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s+[A-Za-zÁÉÍÓÚáéíóúÑñ]+)?)/g)
      ).map((m) => m[1]);

      const nowStr = new Date().toLocaleString("es-CO", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });

      const comment: TaskComment = {
        id: `cmt-${Date.now()}`,
        eventId,
        taskId,
        authorId: currentUser.id,
        body: body.trim(),
        mentions: mentionMatches,
        createdAt: nowStr,
      };

      setState((prev) => ({
        ...prev,
        comments: [...prev.comments, comment],
      }));

      if (mentionMatches.length > 0) {
        recordAuditAndNotify({
          eventId,
          taskId,
          action: `Mencionó a ${mentionMatches.join(", ")} en un comentario`,
          notifyTitle: `${currentUser.fullName} mencionó a @${mentionMatches[0]}`,
          notifyBody: body.trim().slice(0, 120),
          notifyType: "tarea",
        });
      }
    },
    [currentUser, recordAuditAndNotify]
  );

  const addCustomField = useCallback(
    (payload: {
      name: string;
      type: CustomFieldType;
      options?: string[];
    }) => {
      if (!permissions.canManageCustomFields) {
        pushToast({
          type: "error",
          title: "Solo Administradores / Gerencia",
          detail:
            "Según Sección 3.3, solo el administrador puede crear nuevos campos personalizados.",
        });
        return;
      }
      const key = payload.name
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");

      if (!key) return;
      if (state.customFields.some((f) => f.key === key)) {
        pushToast({
          type: "warning",
          title: "Campo ya existente",
          detail: "Ya existe una columna personalizada con ese nombre.",
        });
        return;
      }

      const newField: CustomFieldDefinition = {
        id: `cf-${Date.now()}`,
        key,
        name: payload.name.trim(),
        type: payload.type,
        options: payload.options,
      };

      setState((prev) => ({
        ...prev,
        customFields: [...prev.customFields, newField],
      }));

      pushToast({
        type: "success",
        title: `Columna "${newField.name}" creada`,
        detail: "Ya está disponible en la Vista de Tabla y en todas las tareas.",
      });
    },
    [permissions.canManageCustomFields, state.customFields, pushToast]
  );

  const updateTaskCustomValue = useCallback(
    (
      taskId: string,
      fieldKey: string,
      value: string | number | boolean
    ) => {
      if (!permissions.canCreateEdit) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                customValues: {
                  ...t.customValues,
                  [fieldKey]: value,
                },
              }
            : t
        ),
      }));
    },
    [permissions.canCreateEdit]
  );

  // ==========================================================================
  // CONTROL DE TIEMPO (Cronómetro integrado + Registro manual)
  // ==========================================================================
  const startTimer = useCallback(
    (taskId: string) => {
      setActiveTimer({ taskId, startedAtMs: Date.now() });
      const t = state.tasks.find((item) => item.id === taskId);
      pushToast({
        type: "info",
        title: "Cronómetro en marcha",
        detail: t ? t.title : "Registrando tiempo activo",
      });
    },
    [state.tasks, pushToast]
  );

  const addManualTimeEntry = useCallback(
    (
      taskId: string,
      hours: number,
      note: string,
      billable: boolean = true
    ) => {
      if (!currentUser || hours <= 0) return;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return;

      const rounded = Math.round(hours * 100) / 100;
      const entry: TimeEntry = {
        id: `tm-${Date.now()}`,
        taskId,
        eventId: task.eventId,
        userId: currentUser.id,
        hours: rounded,
        billable,
        note: note.trim() || "Registro operativo de tiempo",
        date: getTodayIso(),
      };

      setState((prev) => ({
        ...prev,
        timeEntries: [entry, ...prev.timeEntries],
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                loggedHours: Math.round((t.loggedHours + rounded) * 100) / 100,
              }
            : t
        ),
      }));

      pushToast({
        type: "success",
        title: `${rounded} h registradas`,
        detail: task.title,
      });
    },
    [currentUser, state.tasks, pushToast]
  );

  const stopTimerAndLog = useCallback(
    (note?: string) => {
      if (!activeTimer) return;
      const elapsedSec = Math.max(
        60,
        Math.floor((Date.now() - activeTimer.startedAtMs) / 1000)
      );
      const hours = Math.max(0.1, Math.round((elapsedSec / 3600) * 100) / 100);
      const targetTaskId = activeTimer.taskId;
      setActiveTimer(null);
      addManualTimeEntry(
        targetTaskId,
        hours,
        note || "Sesión registrada con cronómetro integrado"
      );
    },
    [activeTimer, addManualTimeEntry]
  );

  // ==========================================================================
  // PRESUPUESTO Y GASTOS REALES (Con Regla 5.3.3 y Automatización #7)
  // ==========================================================================
  const addBudgetLine = useCallback(
    (payload: {
      eventId: string;
      category: string;
      concept: string;
      plannedCop: number;
    }) => {
      if (!permissions.canViewCosts || !permissions.canCreateEdit) return;
      const line: BudgetLine = {
        id: `bdg-${Date.now()}`,
        eventId: payload.eventId,
        category: payload.category.trim(),
        concept: payload.concept.trim(),
        plannedCop: payload.plannedCop,
      };
      setState((prev) => ({
        ...prev,
        budgetLines: [...prev.budgetLines, line],
      }));
      pushToast({ type: "success", title: "Rubro presupuestal agregado" });
    },
    [permissions, pushToast]
  );

  const addExpense = useCallback(
    (payload: {
      eventId: string;
      budgetLineId: string;
      description: string;
      amountCop: number;
      date: string;
      alegraCode?: string;
    }) => {
      if (!permissions.canViewCosts || !permissions.canCreateEdit || !currentUser) {
        return;
      }
      // Regla 5.3.3: Cada gasto debe estar asociado a un evento y registrarse en su presupuesto
      if (!payload.eventId || !payload.budgetLineId || payload.amountCop <= 0) {
        pushToast({
          type: "error",
          title: "Bloqueo Regla 5.3.3",
          detail:
            "Todo gasto debe estar asociado a un evento, un rubro presupuestal y tener valor positivo.",
        });
        return;
      }

      const ev = state.events.find((e) => e.id === payload.eventId);
      const line = state.budgetLines.find((b) => b.id === payload.budgetLineId);
      if (!ev || !line) return;

      const spentInLine = state.expenses
        .filter(
          (x) =>
            x.budgetLineId === line.id && x.approvalStatus !== "Rechazado"
        )
        .reduce((acc, x) => acc + x.amountCop, 0);

      const totalEventSpent = state.expenses
        .filter(
          (x) => x.eventId === ev.id && x.approvalStatus !== "Rechazado"
        )
        .reduce((acc, x) => acc + x.amountCop, 0);

      const exceedsLineOrEvent =
        spentInLine + payload.amountCop > line.plannedCop ||
        totalEventSpent + payload.amountCop > ev.approvedBudgetCop;

      const autoApproved = !exceedsLineOrEvent || permissions.canApproveEvents;

      const newExp: ExpenseRecord = {
        id: `exp-${Date.now()}`,
        eventId: ev.id,
        budgetLineId: line.id,
        description: payload.description.trim(),
        category: line.category,
        amountCop: payload.amountCop,
        date: payload.date || getTodayIso(),
        exceedsBudget: exceedsLineOrEvent,
        approvalStatus: autoApproved ? "Aprobado" : "Pendiente Gerencia",
        approvedById: autoApproved ? currentUser.id : undefined,
        createdById: currentUser.id,
        alegraCode: payload.alegraCode?.trim() || "5135-EVT-GEN",
      };

      setState((prev) => ({
        ...prev,
        expenses: [newExp, ...prev.expenses],
      }));

      if (exceedsLineOrEvent && !autoApproved) {
        recordAuditAndNotify({
          eventId: ev.id,
          action: `Registró gasto con sobrecosto en ${line.category}`,
          fieldChanged: "Ejecución Presupuestal",
          newValue: `Sobrecosto enviado a Gerencia: ${payload.description}`,
          notifyTitle: `Automatización #7: Autorización de sobrecosto (${ev.code})`,
          notifyBody: `"${payload.description}" supera el presupuesto aprobado del rubro ${line.category}. Enviado a Gerencia.`,
          notifyType: "presupuesto",
          automationNumber: 7,
        });
        pushToast({
          type: "warning",
          title: "Sobrecosto enviado a Gerencia (Regla 5.3.3)",
          detail:
            "Automatización #7 envió solicitud de autorización a Gerencia por superar el rubro aprobado.",
        });
      } else {
        recordAuditAndNotify({
          eventId: ev.id,
          action: `Registró gasto en ${line.category}: ${payload.description}`,
        });
        pushToast({
          type: "success",
          title: "Gasto registrado en presupuesto",
        });
      }
    },
    [permissions, currentUser, state, recordAuditAndNotify, pushToast]
  );

  const decideOverBudgetExpense = useCallback(
    (expenseId: string, decision: "Aprobado" | "Rechazado") => {
      if (!permissions.canApproveEvents || !currentUser) {
        pushToast({
          type: "error",
          title: "Autorización exclusiva de Gerencia",
          detail: "Solo Gerencia o Super Admin pueden autorizar gastos que superen el presupuesto.",
        });
        return;
      }
      const target = state.expenses.find((x) => x.id === expenseId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((x) =>
          x.id === expenseId
            ? {
                ...x,
                approvalStatus: decision,
                approvedById: currentUser.id,
              }
            : x
        ),
      }));

      recordAuditAndNotify({
        eventId: target.eventId,
        action: `${decision === "Aprobado" ? "Autorizó" : "Rechazó"} sobrecosto "${target.description}"`,
        fieldChanged: "Aprobación Gerencia",
        oldValue: "Pendiente Gerencia",
        newValue: decision,
      });

      pushToast({
        type: decision === "Aprobado" ? "success" : "info",
        title: `Sobrecosto ${decision.toLowerCase()} por Gerencia`,
      });
    },
    [permissions.canApproveEvents, currentUser, state.expenses, recordAuditAndNotify, pushToast]
  );

  // ==========================================================================
  // PROVEEDORES, ARTISTAS, 5 SOPORTES Y PAGOS (Reglas 5.3.4 – 5.3.7)
  // ==========================================================================
  const addVendor = useCallback(
    (payload: {
      eventId: string;
      type: "Proveedor" | "Artista";
      name: string;
      nitOrId: string;
      taxRegime: EventVendor["taxRegime"];
      contactName: string;
      contactEmail: string;
      contactPhone: string;
      serviceDescription: string;
      agreedAmountCop: number;
      hasQuotation: boolean;
      hasContract: boolean;
      requiresSocialSecurity: boolean;
    }) => {
      if (!permissions.canCreateEdit) return;

      const hiringStatus: EventVendor["hiringStatus"] =
        payload.hasQuotation && payload.hasContract
          ? "Contratado"
          : payload.hasQuotation
          ? "Pendiente contrato"
          : "En cotización";

      const initialDocs: EventVendor["documents"] = [
        { type: "rut", status: "Pendiente" },
        { type: "certificacion_bancaria", status: "Pendiente" },
        { type: "factura_cuenta_cobro", status: "Pendiente" },
        {
          type: "contrato_cotizacion",
          status: payload.hasContract || payload.hasQuotation ? "Cargado" : "Pendiente",
          fileName: payload.hasContract
            ? `Contrato_${payload.name.replace(/\s+/g, "_")}.pdf`
            : payload.hasQuotation
            ? `Cotizacion_${payload.name.replace(/\s+/g, "_")}.pdf`
            : undefined,
          uploadedAt: payload.hasContract || payload.hasQuotation ? getTodayIso() : undefined,
        },
        { type: "seguridad_social", status: "Pendiente" },
      ];

      const newVendor: EventVendor = {
        id: `vnd-${Date.now()}`,
        eventId: payload.eventId,
        type: payload.type,
        name: payload.name.trim(),
        nitOrId: payload.nitOrId.trim(),
        taxRegime: payload.taxRegime,
        contactName: payload.contactName.trim(),
        contactEmail: payload.contactEmail.trim(),
        contactPhone: payload.contactPhone.trim(),
        serviceDescription: payload.serviceDescription.trim(),
        agreedAmountCop: payload.agreedAmountCop,
        hasQuotation: payload.hasQuotation,
        hasContract: payload.hasContract,
        hiringStatus,
        requiresSocialSecurity: payload.requiresSocialSecurity,
        documents: initialDocs,
      };

      setState((prev) => ({
        ...prev,
        vendors: [newVendor, ...prev.vendors],
      }));

      const comp = getVendorCompliance(newVendor);
      recordAuditAndNotify({
        eventId: payload.eventId,
        action: `Registró ${payload.type.toLowerCase()} "${newVendor.name}"`,
        fieldChanged: "Checklist Documental",
        newValue: `Pendientes: ${comp.missingLabels.join(", ")}`,
        notifyTitle: `Automatización #8: ${payload.type} vinculado (${newVendor.name})`,
        notifyBody: `Documentos requeridos activados. Pendientes por cargar: ${comp.missingLabels.join(", ")}.`,
        notifyType: "documento",
        automationNumber: 8,
      });

      pushToast({
        type: "success",
        title: `${payload.type} registrado`,
        detail: `Automatización #8 activó control de ${comp.requiredTypes.length} documentos obligatorios.`,
      });
    },
    [permissions.canCreateEdit, recordAuditAndNotify, pushToast]
  );

  const confirmVendorHiring = useCallback(
    (vendorId: string) => {
      const v = state.vendors.find((item) => item.id === vendorId);
      if (!v) return;
      const contractDoc = v.documents.find((d) => d.type === "contrato_cotizacion");
      const hasDocLoaded =
        contractDoc &&
        (contractDoc.status === "Cargado" || contractDoc.status === "Verificado");

      // Regla 5.3.4: Antes de confirmar contratación debe registrarse cotización y contrato
      if (!v.hasQuotation && !hasDocLoaded) {
        pushToast({
          type: "error",
          title: "Bloqueo Regla 5.3.4 — Cotización y Contrato",
          detail:
            "Antes de confirmar la contratación de un proveedor o artista debes registrar su cotización y/o contrato en soportes.",
        });
        return;
      }

      setState((prev) => ({
        ...prev,
        vendors: prev.vendors.map((item) =>
          item.id === vendorId
            ? {
                ...item,
                hasQuotation: true,
                hasContract: true,
                hiringStatus: "Contratado",
              }
            : item
        ),
      }));

      recordAuditAndNotify({
        eventId: v.eventId,
        action: `Confirmó contratación formal de ${v.name}`,
        fieldChanged: "Estado Contratación",
        oldValue: v.hiringStatus,
        newValue: "Contratado",
      });
      pushToast({
        type: "success",
        title: `Contratación confirmada: ${v.name}`,
      });
    },
    [state.vendors, recordAuditAndNotify, pushToast]
  );

  const uploadVendorDocument = useCallback(
    (
      vendorId: string,
      docType: RequiredVendorDocType,
      fileName: string
    ) => {
      const vendor = state.vendors.find((v) => v.id === vendorId);
      if (!vendor || !fileName.trim()) return;

      const updatedDocs = vendor.documents.map((d) =>
        d.type === docType
          ? {
              ...d,
              status: "Cargado" as DocVerificationStatus,
              fileName: fileName.trim(),
              uploadedAt: getTodayIso(),
            }
          : d
      );

      if (!updatedDocs.some((d) => d.type === docType)) {
        updatedDocs.push({
          type: docType,
          status: "Cargado",
          fileName: fileName.trim(),
          uploadedAt: getTodayIso(),
        });
      }

      const updatedVendor: EventVendor = {
        ...vendor,
        hasQuotation:
          docType === "contrato_cotizacion" ? true : vendor.hasQuotation,
        documents: updatedDocs,
      };

      const afterCompliance = getVendorCompliance(updatedVendor);

      setState((prev) => ({
        ...prev,
        vendors: prev.vendors.map((v) =>
          v.id === vendorId ? updatedVendor : v
        ),
        payments: prev.payments.map((p) =>
          p.vendorId === vendorId &&
          afterCompliance.isAllUploaded &&
          p.status === "Documentación pendiente"
            ? { ...p, status: "En revisión contable" }
            : p
        ),
      }));

      if (afterCompliance.isAllUploaded) {
        recordAuditAndNotify({
          eventId: vendor.eventId,
          action: `Completó el 100% de soportes de ${vendor.name}`,
          fieldChanged: "Expediente Documental",
          newValue: `${fileName} (Expediente completo)`,
          notifyTitle: `Automatización #9: Soportes completos (${vendor.name})`,
          notifyBody: `Se cargaron todos los documentos requeridos. Administración y Contabilidad puede proceder a revisar retenciones.`,
          notifyType: "documento",
          automationNumber: 9,
        });
        pushToast({
          type: "success",
          title: "¡Expediente documental completo!",
          detail:
            "Automatización #9 notificó a Contabilidad para validación y retenciones.",
        });
      } else {
        recordAuditAndNotify({
          eventId: vendor.eventId,
          action: `Cargó soporte (${docType}) para ${vendor.name}: ${fileName}`,
        });
        pushToast({
          type: "success",
          title: "Soporte cargado correctamente",
          detail: `Pendientes aún: ${afterCompliance.missingLabels.join(", ")}`,
        });
      }
    },
    [state.vendors, recordAuditAndNotify, pushToast]
  );

  const verifyVendorDocument = useCallback(
    (
      vendorId: string,
      docType: RequiredVendorDocType,
      status: DocVerificationStatus
    ) => {
      if (!permissions.canReviewTaxes && !permissions.canApproveEvents) {
        pushToast({
          type: "error",
          title: "Validación reservada a Contabilidad / Gerencia",
          detail:
            "Solo Administración/Contabilidad o Gerencia pueden verificar soportes tributarios.",
        });
        return;
      }
      const vendor = state.vendors.find((v) => v.id === vendorId);
      if (!vendor) return;

      setState((prev) => ({
        ...prev,
        vendors: prev.vendors.map((v) =>
          v.id === vendorId
            ? {
                ...v,
                documents: v.documents.map((d) =>
                  d.type === docType
                    ? {
                        ...d,
                        status,
                        verifiedBy:
                          status === "Verificado"
                            ? currentUser?.fullName
                            : undefined,
                      }
                    : d
                ),
              }
            : v
        ),
      }));

      pushToast({
        type: status === "Verificado" ? "success" : "warning",
        title: `Documento marcado como ${status}`,
      });
    },
    [permissions, currentUser, state.vendors, pushToast]
  );

  const createPaymentOrder = useCallback(
    (payload: {
      eventId: string;
      vendorId: string;
      concept: string;
      grossAmountCop: number;
      scheduledDate: string;
    }) => {
      if (!permissions.canViewCosts || !permissions.canCreateEdit) return;
      const vendor = state.vendors.find((v) => v.id === payload.vendorId);
      if (!vendor) return;

      const comp = getVendorCompliance(vendor);
      const defaultIva =
        vendor.taxRegime === "Responsable de IVA"
          ? Math.round(payload.grossAmountCop * 0.19)
          : 0;
      const defaultReteFuente =
        vendor.taxRegime === "No responsable de IVA (Persona Natural)"
          ? Math.round(payload.grossAmountCop * 0.1)
          : Math.round(payload.grossAmountCop * 0.04);
      const defaultReteIca = Math.round(payload.grossAmountCop * 0.00966);

      const order: PaymentOrder = {
        id: `pay-${Date.now()}`,
        eventId: payload.eventId,
        vendorId: vendor.id,
        beneficiaryName: vendor.name,
        concept: payload.concept.trim(),
        grossAmountCop: payload.grossAmountCop,
        ivaCop: defaultIva,
        reteFuenteCop: defaultReteFuente,
        reteIcaCop: defaultReteIca,
        netAmountCop:
          payload.grossAmountCop + defaultIva - defaultReteFuente - defaultReteIca,
        taxReviewed: false,
        scheduledDate: payload.scheduledDate,
        status: comp.isAllUploaded
          ? "En revisión contable"
          : "Documentación pendiente",
      };

      setState((prev) => ({
        ...prev,
        payments: [order, ...prev.payments],
      }));

      recordAuditAndNotify({
        eventId: payload.eventId,
        action: `Creó solicitud de pago para ${vendor.name}`,
        fieldChanged: "Estado Inicial",
        newValue: order.status,
      });

      pushToast({
        type: "success",
        title: "Orden de pago registrada",
        detail: comp.isAllUploaded
          ? "Pasa a revisión tributaria de Contabilidad."
          : `Bloqueada para programación hasta completar: ${comp.missingLabels.join(", ")}`,
      });
    },
    [permissions, state.vendors, recordAuditAndNotify, pushToast]
  );

  // Regla 5.3.6: Revisión tributaria y registro de retenciones por Contabilidad
  const reviewPaymentTaxes = useCallback(
    (
      paymentId: string,
      payload: {
        ivaCop: number;
        reteFuenteCop: number;
        reteIcaCop: number;
        taxNotes: string;
      }
    ) => {
      if (!permissions.canReviewTaxes || !currentUser) {
        pushToast({
          type: "error",
          title: "Bloqueo Regla 5.3.6 — Solo Contabilidad / Administración",
          detail:
            "Solo Administración o Contabilidad puede revisar responsabilidades tributarias y registrar retenciones.",
        });
        return;
      }

      const target = state.payments.find((p) => p.id === paymentId);
      if (!target) return;

      const net =
        target.grossAmountCop +
        payload.ivaCop -
        payload.reteFuenteCop -
        payload.reteIcaCop;

      setState((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                ivaCop: payload.ivaCop,
                reteFuenteCop: payload.reteFuenteCop,
                reteIcaCop: payload.reteIcaCop,
                netAmountCop: net,
                taxReviewed: true,
                taxReviewedById: currentUser.id,
                taxNotes: payload.taxNotes.trim() || "Retenciones validadas conforme a RUT.",
                status:
                  p.approvedById
                    ? "Listo para programar"
                    : "Pendiente aprobación",
              }
            : p
        ),
      }));

      recordAuditAndNotify({
        eventId: target.eventId,
        action: `Registró retenciones tributarias para pago a ${target.beneficiaryName}`,
        fieldChanged: "Revisión Contable",
        newValue: `Neto calculado: $ ${net.toLocaleString("es-CO")} COP`,
        notifyTitle: `Revisión tributaria completada (${target.beneficiaryName})`,
        notifyBody: `Retenciones aplicadas por ${currentUser.fullName}. Pendiente aprobación final de pago.`,
        notifyType: "pago",
      });

      pushToast({
        type: "success",
        title: "Retenciones registradas (Regla 5.3.6 cumplida)",
        detail: "El pago queda listo para aprobación gerencial.",
      });
    },
    [permissions.canReviewTaxes, currentUser, state.payments, recordAuditAndNotify, pushToast]
  );

  // Regla 5.3.7 + Automatización #10: Aprobación de pago
  const approvePaymentOrder = useCallback(
    (paymentId: string) => {
      if (!permissions.canApproveEvents || !currentUser) {
        pushToast({
          type: "error",
          title: "Bloqueo Regla 5.3.7 — Aprobación de Gerencia",
          detail: "Solo el responsable designado de Gerencia puede aprobar pagos.",
        });
        return;
      }

      const payment = state.payments.find((p) => p.id === paymentId);
      if (!payment) return;
      const vendor = state.vendors.find((v) => v.id === payment.vendorId);

      // Validar que primero tenga documentos verificados y revisión de retenciones!
      const tempApproved: PaymentOrder = {
        ...payment,
        approvedById: currentUser.id,
        approvedAt: getTodayIso(),
      };
      const check = validatePaymentReadiness(tempApproved, vendor);
      if (!check.canSchedule) {
        pushToast({
          type: "error",
          title: "No se puede aprobar para programación aún",
          detail: check.blockers[0],
        });
        return;
      }

      setState((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                approvedById: currentUser.id,
                approvedAt: getTodayIso(),
                status: "Listo para programar",
              }
            : p
        ),
      }));

      recordAuditAndNotify({
        eventId: payment.eventId,
        action: `Aprobó pago a ${payment.beneficiaryName}`,
        fieldChanged: "Estado de Pago",
        oldValue: payment.status,
        newValue: "Listo para programar",
        notifyTitle: `Automatización #10: Pago aprobado y listo para programar`,
        notifyBody: `${payment.beneficiaryName} (${payment.concept}) aprobado por ${currentUser.fullName}. Tesorería puede programarlo.`,
        notifyType: "pago",
        automationNumber: 10,
      });

      pushToast({
        type: "success",
        title: "Pago aprobado → Listo para programar",
        detail: "Automatización #10 notificó al responsable de tesorería.",
      });
    },
    [permissions.canApproveEvents, currentUser, state.payments, state.vendors, recordAuditAndNotify, pushToast]
  );

  const advancePaymentExecution = useCallback(
    (
      paymentId: string,
      nextStatus: "Listo para programar" | "Programado" | "Pagado"
    ) => {
      const payment = state.payments.find((p) => p.id === paymentId);
      if (!payment) return;
      const vendor = state.vendors.find((v) => v.id === payment.vendorId);

      const check = validatePaymentReadiness(payment, vendor);
      if (!check.canSchedule) {
        pushToast({
          type: "error",
          title: "Pago bloqueado por reglas obligatorias",
          detail: check.blockers.join(" "),
        });
        return;
      }

      setState((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                status: nextStatus,
                paidDate: nextStatus === "Pagado" ? getTodayIso() : p.paidDate,
                alegraReference:
                  p.alegraReference ||
                  `CE-2026-${Math.floor(1000 + Math.random() * 8999)}`,
              }
            : p
        ),
      }));

      recordAuditAndNotify({
        eventId: payment.eventId,
        action: `Actualizó pago de ${payment.beneficiaryName} a '${nextStatus}'`,
        fieldChanged: "Tesorería / Bancos",
        oldValue: payment.status,
        newValue: nextStatus,
      });

      pushToast({
        type: "success",
        title: `Pago ${nextStatus.toLowerCase()}`,
        detail: `${payment.beneficiaryName} · Sincronizado con comprobante Alegra.`,
      });
    },
    [state.payments, state.vendors, recordAuditAndNotify, pushToast]
  );

  // ==========================================================================
  // WIKI DOCS, INTAKE, AUTOMATIZACIONES Y RESET
  // ==========================================================================
  const saveWikiDocument = useCallback(
    (payload: {
      id?: string;
      eventId: string;
      folderCategory: FolderCategory;
      title: string;
      content: string;
      driveUrl?: string;
      restrictedToCostRoles?: boolean;
    }) => {
      if (!permissions.canCreateEdit || !currentUser) return;
      if (payload.id) {
        setState((prev) => ({
          ...prev,
          docs: prev.docs.map((d) =>
            d.id === payload.id
              ? {
                  ...d,
                  title: payload.title.trim(),
                  folderCategory: payload.folderCategory,
                  content: payload.content,
                  driveUrl: payload.driveUrl,
                  restrictedToCostRoles: payload.restrictedToCostRoles,
                  updatedById: currentUser.id,
                  updatedAt: getTodayIso(),
                }
              : d
          ),
        }));
      } else {
        const doc: WikiDocument = {
          id: `doc-${Date.now()}`,
          eventId: payload.eventId,
          folderCategory: payload.folderCategory,
          title: payload.title.trim(),
          content: payload.content,
          driveUrl: payload.driveUrl,
          restrictedToCostRoles: payload.restrictedToCostRoles,
          updatedById: currentUser.id,
          updatedAt: getTodayIso(),
        };
        setState((prev) => ({
          ...prev,
          docs: [doc, ...prev.docs],
        }));
      }
      pushToast({
        type: "success",
        title: "Documento guardado en Wiki del evento",
      });
    },
    [permissions.canCreateEdit, currentUser, pushToast]
  );

  const submitIntakeRequest = useCallback(
    (payload: {
      eventId: string;
      requesterName: string;
      department: FolderCategory;
      title: string;
      description: string;
      priority: PriorityLevel;
      neededByDate: string;
    }) => {
      const ev = state.events.find((e) => e.id === payload.eventId);
      if (!ev) return;
      const firstPhase =
        state.phases.find((p) => p.eventId === ev.id) || state.phases[0];

      const task: TaskItem = {
        id: `tsk-intake-${Date.now()}`,
        eventId: ev.id,
        phaseId: firstPhase.id,
        folderCategory: payload.department,
        title: `[Solicitud Intake] ${payload.title.trim()}`,
        description: `Solicitado por: ${payload.requesterName.trim()}\n\n${payload.description.trim()}`,
        status: "Pendiente",
        priority: payload.priority,
        assigneeIds: [ev.leaderId],
        startDate: getTodayIso(),
        dueDate: payload.neededByDate || ev.endDate,
        estimatedHours: 4,
        loggedHours: 0,
        recurrence: "Ninguna",
        requiresApproval: false,
        subtasks: [],
        attachments: [],
        customValues: {},
        createdAt: getTodayIso(),
        updatedAt: getTodayIso(),
      };

      setState((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
      }));

      recordAuditAndNotify({
        eventId: ev.id,
        taskId: task.id,
        action: `Formulario Intake recibió solicitud de ${payload.requesterName}`,
        fieldChanged: "Nueva Tarea Automática",
        newValue: task.title,
        notifyTitle: `Nueva Solicitud Intake en ${ev.code}`,
        notifyBody: `${payload.requesterName} solicitó "${payload.title}" para ${payload.neededByDate}.`,
        notifyType: "tarea",
      });

      pushToast({
        type: "success",
        title: "Solicitud Intake convertida en tarea",
        detail: `Asignada automáticamente al líder de ${ev.code}.`,
      });
    },
    [state.events, state.phases, recordAuditAndNotify, pushToast]
  );

  const toggleAutomation = useCallback((automationId: string) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.map((a) =>
        a.id === automationId ? { ...a, enabled: !a.enabled } : a
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoWorkspace = useCallback(() => {
    const fresh = buildInitialState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {}
    pushToast({
      type: "info",
      title: "Datos de demostración restaurados",
      detail: "Se recargaron los 4 eventos y expedientes originales de Line Up.",
    });
  }, [pushToast]);

  const value: LineUpContextValue = {
    isHydrated,
    isOnline,
    supabaseReady,
    theme,
    toggleTheme,
    setThemeMode,
    palette,
    setPalette,
    ground,
    setGround,
    surface,
    setSurface,
    motion,
    setMotion,
    currentUser,
    permissions,
    loginWithCredentials,
    registerAccount,
    loginAsDemoUser,
    logout,
    activeSection,
    setActiveSection,
    selectedSpaceSlug,
    setSelectedSpaceSlug,
    selectedEventId,
    setSelectedEventId,
    activeEventTab,
    setActiveEventTab,
    selectedFolderFilter,
    setSelectedFolderFilter,
    selectedTaskId,
    setSelectedTaskId,
    globalSearch,
    setGlobalSearch,
    isNewEventModalOpen,
    setIsNewEventModalOpen,
    isIntakeModalOpen,
    setIsIntakeModalOpen,
    isCopilotOpen,
    setIsCopilotOpen,
    spaces: SEED_SPACES,
    users: state.users,
    events: state.events,
    visibleEvents,
    selectedEvent,
    phases: state.phases,
    tasks: state.tasks,
    visibleTasks,
    customFields: state.customFields,
    timeEntries: state.timeEntries,
    comments: state.comments,
    budgetLines: state.budgetLines,
    expenses: state.expenses,
    vendors: state.vendors,
    payments: state.payments,
    docs: state.docs,
    templates: SEED_TEMPLATES,
    automations: state.automations,
    activityLogs: state.activityLogs,
    notifications: state.notifications,
    toasts,
    pushToast,
    dismissToast,
    createEvent,
    updateEventStatus,
    deleteEvent,
    createTask,
    updateTask,
    deleteTask,
    toggleSubtask,
    addSubtask,
    approveTaskDeliverable,
    addTaskAttachment,
    addComment,
    addCustomField,
    updateTaskCustomValue,
    activeTimer,
    timerElapsedSeconds,
    startTimer,
    stopTimerAndLog,
    addManualTimeEntry,
    addBudgetLine,
    addExpense,
    decideOverBudgetExpense,
    addVendor,
    confirmVendorHiring,
    uploadVendorDocument,
    verifyVendorDocument,
    createPaymentOrder,
    reviewPaymentTaxes,
    approvePaymentOrder,
    advancePaymentExecution,
    saveWikiDocument,
    submitIntakeRequest,
    toggleAutomation,
    markAllNotificationsRead,
    resetDemoWorkspace,
  };

  return (
    <LineUpContext.Provider value={value}>{children}</LineUpContext.Provider>
  );
}

export function useLineUp() {
  const ctx = useContext(LineUpContext);
  if (!ctx) {
    throw new Error("useLineUp must be used inside LineUpProvider");
  }
  return ctx;
}
