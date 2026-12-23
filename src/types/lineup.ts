// ============================================================================
// MODELO DE DOMINIO COMPLETO — LINE UP ENTRETENIMIENTO S.A.S.
// Plataforma Colaborativa de Gestión de Eventos, Operaciones y Finanzas
// ============================================================================

export type AppRole =
  | "super_admin"
  | "gerencia"
  | "lider_pm"
  | "contabilidad"
  | "colaborador"
  | "cliente_externo"
  | "proveedor";

export interface RolePermissions {
  role: AppRole;
  label: string;
  description: string;
  viewAll: boolean;
  onlyAssigned: boolean;
  canCreateEdit: boolean;
  canDelete: boolean;
  canViewCosts: boolean;
  canExport: boolean;
  canApproveEvents: boolean;
  canReviewTaxes: boolean;
  canManageCustomFields: boolean;
}

export const ROLE_MATRIX: Record<AppRole, RolePermissions> = {
  super_admin: {
    role: "super_admin",
    label: "Super Administrador",
    description: "Control total de espacios, campos dinámicos, costos, aprobaciones y configuración.",
    viewAll: true,
    onlyAssigned: false,
    canCreateEdit: true,
    canDelete: true,
    canViewCosts: true,
    canExport: true,
    canApproveEvents: true,
    canReviewTaxes: true,
    canManageCustomFields: true,
  },
  gerencia: {
    role: "gerencia",
    label: "Gerencia / Dirección",
    description: "Supervisión integral, aprobación de eventos, sobrecostos, pagos y excepciones de cierre.",
    viewAll: true,
    onlyAssigned: false,
    canCreateEdit: true,
    canDelete: true,
    canViewCosts: true,
    canExport: true,
    canApproveEvents: true,
    canReviewTaxes: true,
    canManageCustomFields: true,
  },
  lider_pm: {
    role: "lider_pm",
    label: "Líder / PM de Proyecto",
    description: "Gestión integral de eventos asignados, cronograma, proveedores, costos y exportación.",
    viewAll: false,
    onlyAssigned: true,
    canCreateEdit: true,
    canDelete: false,
    canViewCosts: true,
    canExport: true,
    canApproveEvents: false,
    canReviewTaxes: false,
    canManageCustomFields: false,
  },
  contabilidad: {
    role: "contabilidad",
    label: "Administración y Contabilidad",
    description: "Validación de RUT/bancaria/facturas/PILA, cálculo de retenciones y programación de pagos.",
    viewAll: true,
    onlyAssigned: false,
    canCreateEdit: true,
    canDelete: false,
    canViewCosts: true,
    canExport: true,
    canApproveEvents: false,
    canReviewTaxes: true,
    canManageCustomFields: false,
  },
  colaborador: {
    role: "colaborador",
    label: "Colaborador / Ejecutor",
    description: "Ejecución de tareas, subtareas, registro de horas y documentos operativos (sin acceso a costos).",
    viewAll: false,
    onlyAssigned: true,
    canCreateEdit: true,
    canDelete: false,
    canViewCosts: false,
    canExport: false,
    canApproveEvents: false,
    canReviewTaxes: false,
    canManageCustomFields: false,
  },
  cliente_externo: {
    role: "cliente_externo",
    label: "Cliente Externo (Invitado)",
    description: "Consulta de avance general de eventos asignados sin visibilidad financiera ni edición.",
    viewAll: false,
    onlyAssigned: true,
    canCreateEdit: false,
    canDelete: false,
    canViewCosts: false,
    canExport: false,
    canApproveEvents: false,
    canReviewTaxes: false,
    canManageCustomFields: false,
  },
  proveedor: {
    role: "proveedor",
    label: "Proveedor / Tercero",
    description: "Consulta de entregables asignados y carga de soportes obligatorios para pago.",
    viewAll: false,
    onlyAssigned: true,
    canCreateEdit: false,
    canDelete: false,
    canViewCosts: false,
    canExport: false,
    canApproveEvents: false,
    canReviewTaxes: false,
    canManageCustomFields: false,
  },
};

export interface UserProfile {
  id: string;
  email: string;
  password?: string;
  fullName: string;
  jobTitle: string;
  department: SpaceSlug;
  role: AppRole;
  hourlyRateCop: number;
  weeklyCapacityHours: number;
  initials: string;
  avatarColor: string;
  phone?: string;
}

export type SpaceSlug =
  | "gerencia"
  | "produccion"
  | "administracion"
  | "comercial"
  | "mercadeo";

export interface SpaceDepartment {
  id: string;
  slug: SpaceSlug;
  name: string;
  shortName: string;
  description: string;
  color: string;
}

export type FolderCategory =
  | "Planeación y producción"
  | "Presupuesto y pagos"
  | "Proveedores y artistas"
  | "Comercial y patrocinios"
  | "Mercadeo y comunicaciones"
  | "Permisos y documentación";

export const EVENT_FOLDER_CATEGORIES: FolderCategory[] = [
  "Planeación y producción",
  "Presupuesto y pagos",
  "Proveedores y artistas",
  "Comercial y patrocinios",
  "Mercadeo y comunicaciones",
  "Permisos y documentación",
];

// Ciclo de vida del Evento (Sección 5.1 + Regla 5.3.1 Evaluación -> Aprobado)
export type EventLifecycleStatus =
  | "En evaluación"
  | "Aprobado"
  | "En planeación"
  | "En producción"
  | "En ejecución"
  | "En cierre"
  | "Finalizado";

export const EVENT_LIFECYCLE_STATUSES: EventLifecycleStatus[] = [
  "En evaluación",
  "Aprobado",
  "En planeación",
  "En producción",
  "En ejecución",
  "En cierre",
  "Finalizado",
];

// Estados exactos de una Tarea (Sección 5.1)
export type TaskStatus =
  | "Pendiente"
  | "En proceso"
  | "Bloqueada"
  | "En revisión"
  | "Completada"
  | "Cancelada";

export const TASK_STATUSES: TaskStatus[] = [
  "Pendiente",
  "En proceso",
  "Bloqueada",
  "En revisión",
  "Completada",
  "Cancelada",
];

export type PriorityLevel = "Baja" | "Media" | "Alta" | "Urgente";

export const PRIORITY_LEVELS: PriorityLevel[] = [
  "Baja",
  "Media",
  "Alta",
  "Urgente",
];

export interface EventPhase {
  id: string;
  eventId: string;
  name: string;
  color: string;
  order: number;
  startDate: string;
  endDate: string;
}

export interface EventProject {
  id: string;
  code: string; // EVT-2026-001 (Autonumérico)
  spaceSlug: SpaceSlug;
  name: string;
  description: string;
  clientName: string;
  cityVenue: string;
  attendeesEstimate: number;
  leaderId: string;
  teamIds: string[];
  startDate: string;
  endDate: string;
  actualDate?: string;
  status: EventLifecycleStatus;
  priority: PriorityLevel;
  contractValueCop: number;
  approvedBudgetCop: number;
  approvedById?: string;
  approvedAt?: string;
  closureExceptionNote?: string;
  closureExceptionApprovedBy?: string;
  driveFolderUrl?: string;
  createdAt: string;
}

export interface SubtaskItem {
  id: string;
  title: string;
  completed: boolean;
  assigneeId?: string;
}

export interface TaskAttachment {
  id: string;
  fileName: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
  url?: string;
}

export type RecurrenceType = "Ninguna" | "Diaria" | "Semanal" | "Mensual";

export type CustomFieldType =
  | "text"
  | "number"
  | "currency"
  | "select"
  | "date"
  | "checkbox";

export interface CustomFieldDefinition {
  id: string;
  key: string;
  name: string;
  type: CustomFieldType;
  options?: string[];
}

export interface TaskItem {
  id: string;
  eventId: string;
  phaseId: string;
  folderCategory: FolderCategory;
  title: string;
  description: string;
  status: TaskStatus;
  priority: PriorityLevel;
  assigneeIds: string[]; // Uno o múltiples asignados (Regla 3.3 / 5.3.2)
  startDate: string;
  dueDate: string; // Obligatorio (Regla 5.3.2)
  estimatedHours: number;
  loggedHours: number;
  recurrence: RecurrenceType;
  requiresApproval: boolean;
  approvedById?: string;
  approvedAt?: string;
  subtasks: SubtaskItem[];
  attachments: TaskAttachment[];
  customValues: Record<string, string | number | boolean>;
  createdAt: string;
  updatedAt: string;
}

export interface TimeEntry {
  id: string;
  taskId: string;
  eventId: string;
  userId: string;
  hours: number;
  billable: boolean;
  note: string;
  date: string;
}

export interface TaskComment {
  id: string;
  eventId: string;
  taskId?: string;
  authorId: string;
  body: string;
  mentions: string[];
  createdAt: string;
}

export interface BudgetLine {
  id: string;
  eventId: string;
  category: string;
  concept: string;
  plannedCop: number;
  notes?: string;
}

export type ExpenseApprovalStatus =
  | "Aprobado"
  | "Pendiente Gerencia"
  | "Rechazado";

export interface ExpenseRecord {
  id: string;
  eventId: string;
  budgetLineId: string;
  description: string;
  category: string;
  amountCop: number;
  date: string;
  exceedsBudget: boolean;
  approvalStatus: ExpenseApprovalStatus;
  approvedById?: string;
  createdById: string;
  alegraCode: string;
}

// 5 Documentos obligatorios de pago (Regla 5.3.5)
export type RequiredVendorDocType =
  | "rut"
  | "certificacion_bancaria"
  | "factura_cuenta_cobro"
  | "contrato_cotizacion"
  | "seguridad_social";

export const REQUIRED_VENDOR_DOCS_META: Record<
  RequiredVendorDocType,
  { label: string; shortLabel: string; description: string }
> = {
  rut: {
    label: "RUT Actualizado (DIAN)",
    shortLabel: "RUT",
    description: "Registro Único Tributario con responsabilidades fiscales vigentes.",
  },
  certificacion_bancaria: {
    label: "Certificación Bancaria (< 30 días)",
    shortLabel: "Cert. Bancaria",
    description: "Titularidad de cuenta bancaria coincidente con el NIT/CC.",
  },
  factura_cuenta_cobro: {
    label: "Factura Electrónica o Cuenta de Cobro",
    shortLabel: "Factura / C. Cobro",
    description: "Soporte fiscal de cobro por el valor acordado del servicio.",
  },
  contrato_cotizacion: {
    label: "Contrato Firmado y/o Cotización Aprobada",
    shortLabel: "Contrato / Cotiz.",
    description: "Requisito obligatorio previo a confirmar contratación y pago.",
  },
  seguridad_social: {
    label: "Planilla Seguridad Social (PILA)",
    shortLabel: "Seg. Social",
    description: "Aportes de salud, pensión y ARL del periodo (cuando aplique).",
  },
};

export type DocVerificationStatus =
  | "Pendiente"
  | "Cargado"
  | "Verificado"
  | "Observado";

export interface VendorDocumentItem {
  type: RequiredVendorDocType;
  status: DocVerificationStatus;
  fileName?: string;
  uploadedAt?: string;
  verifiedBy?: string;
  driveUrl?: string;
}

export type VendorHiringStatus =
  | "En cotización"
  | "Pendiente contrato"
  | "Contratado"
  | "Servicio cumplido";

export interface EventVendor {
  id: string;
  eventId: string;
  linkedUserId?: string;
  type: "Proveedor" | "Artista";
  name: string;
  nitOrId: string;
  taxRegime: "Responsable de IVA" | "No responsable de IVA (Persona Natural)" | "Gran Contribuyente";
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  serviceDescription: string;
  agreedAmountCop: number;
  hasQuotation: boolean;
  hasContract: boolean;
  hiringStatus: VendorHiringStatus;
  requiresSocialSecurity: boolean;
  documents: VendorDocumentItem[];
}

export type PaymentWorkflowStatus =
  | "Documentación pendiente"
  | "En revisión contable"
  | "Pendiente aprobación"
  | "Listo para programar"
  | "Programado"
  | "Pagado";

export interface PaymentOrder {
  id: string;
  eventId: string;
  vendorId: string;
  beneficiaryName: string;
  concept: string;
  grossAmountCop: number;
  ivaCop: number;
  reteFuenteCop: number;
  reteIcaCop: number;
  netAmountCop: number;
  taxReviewed: boolean;
  taxReviewedById?: string;
  taxNotes?: string;
  approvedById?: string;
  approvedAt?: string;
  scheduledDate: string;
  paidDate?: string;
  status: PaymentWorkflowStatus;
  alegraReference?: string;
}

export interface WikiDocument {
  id: string;
  eventId: string;
  folderCategory: FolderCategory;
  title: string;
  content: string;
  driveUrl?: string;
  restrictedToCostRoles?: boolean;
  updatedById: string;
  updatedAt: string;
}

export interface ActivityLogItem {
  id: string;
  eventId?: string;
  taskId?: string;
  actorId: string;
  actorName: string;
  action: string;
  fieldChanged?: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  recipientId: string; // "ALL" o userId específico
  title: string;
  body: string;
  type: "tarea" | "aprobacion" | "presupuesto" | "pago" | "documento" | "automatizacion";
  eventId?: string;
  taskId?: string;
  read: boolean;
  createdAt: string;
}

export interface AutomationRule {
  id: string;
  number: number;
  trigger: string;
  action: string;
  enabled: boolean;
  executionsCount: number;
}

export interface EventTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  defaultBudgetCop: number;
  defaultContractCop: number;
  phases: string[];
  tasks: Array<{
    phaseIndex: number;
    folderCategory: FolderCategory;
    title: string;
    priority: PriorityLevel;
    estimatedHours: number;
    offsetDays: number;
    requiresApproval?: boolean;
  }>;
  budgetCategories: Array<{
    category: string;
    concept: string;
    pct: number;
  }>;
}

export type MainNavigationSection =
  | "dashboard"
  | "my-work"
  | "event-workspace"
  | "global-calendar"
  | "finance-hub"
  | "vendors-hub"
  | "templates-intake"
  | "automations";

export type EventWorkspaceTab =
  | "list"
  | "kanban"
  | "table"
  | "calendar"
  | "timeline"
  | "budget"
  | "vendors"
  | "docs";
