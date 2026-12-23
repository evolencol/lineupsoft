import {
  EventVendor,
  PaymentOrder,
  REQUIRED_VENDOR_DOCS_META,
  RequiredVendorDocType,
  TaskItem,
} from "@/types/lineup";

const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export function formatCop(amount: number): string {
  if (!Number.isFinite(amount)) return "$ 0";
  return copFormatter.format(Math.round(amount));
}

export function formatCompactCop(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}$ ${(abs / 1_000_000_000).toFixed(2)} mil M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}$ ${(abs / 1_000_000).toFixed(1)} M`;
  }
  if (abs >= 1_000) {
    return `${sign}$ ${Math.round(abs / 1_000)} mil`;
  }
  return formatCop(amount);
}

export function formatDateShort(isoDate?: string): string {
  if (!isoDate) return "—";
  const parts = isoDate.slice(0, 10).split("-");
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts.map(Number);
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  return `${day} ${months[(month || 1) - 1]} ${year}`;
}

export function getTodayIso(): string {
  // Referencia operativa alineada con la línea de tiempo actual del workspace (Diciembre 2026, GMT-5)
  const now = new Date();
  const colombiaMs = now.getTime() - 5 * 60 * 60 * 1000;
  return new Date(colombiaMs).toISOString().slice(0, 10);
}

export type SlaSemaphore = "ok" | "warning" | "overdue" | "done";

export function getTaskSla(task: TaskItem, refDate?: string): {
  level: SlaSemaphore;
  label: string;
  daysDiff: number;
} {
  if (task.status === "Completada" || task.status === "Cancelada") {
    return { level: "done", label: "Cumplida", daysDiff: 0 };
  }
  const today = refDate || getTodayIso();
  const dueMs = new Date(`${task.dueDate}T23:59:59`).getTime();
  const todayMs = new Date(`${today}T00:00:00`).getTime();
  const daysDiff = Math.floor((dueMs - todayMs) / (1000 * 60 * 60 * 24));

  if (daysDiff < 0) {
    return {
      level: "overdue",
      label: `Atrasada ${Math.abs(daysDiff)}d`,
      daysDiff,
    };
  }
  if (daysDiff === 0) {
    return { level: "warning", label: "Vence hoy", daysDiff: 0 };
  }
  if (daysDiff <= 3) {
    return {
      level: "warning",
      label: `Vence en ${daysDiff}d`,
      daysDiff,
    };
  }
  return { level: "ok", label: `En tiempo (${daysDiff}d)`, daysDiff };
}

export function computeEventProgress(tasks: TaskItem[]): number {
  const active = tasks.filter((t) => t.status !== "Cancelada");
  if (active.length === 0) return 0;

  let weightedEarned = 0;
  for (const t of active) {
    if (t.status === "Completada") {
      weightedEarned += 1;
    } else if (t.subtasks.length > 0) {
      const doneSub = t.subtasks.filter((s) => s.completed).length;
      const base = t.status === "En revisión" ? 0.8 : t.status === "En proceso" ? 0.35 : 0.1;
      weightedEarned += Math.max(base, (doneSub / t.subtasks.length) * 0.85);
    } else if (t.status === "En revisión") {
      weightedEarned += 0.8;
    } else if (t.status === "En proceso") {
      weightedEarned += 0.45;
    } else if (t.status === "Bloqueada") {
      weightedEarned += 0.2;
    }
  }
  return Math.min(100, Math.round((weightedEarned / active.length) * 100));
}

export function getVendorCompliance(vendor: EventVendor): {
  requiredTypes: RequiredVendorDocType[];
  uploadedTypes: RequiredVendorDocType[];
  verifiedTypes: RequiredVendorDocType[];
  missingLabels: string[];
  isAllUploaded: boolean;
  isAllVerified: boolean;
  pct: number;
} {
  const allTypes: RequiredVendorDocType[] = [
    "rut",
    "certificacion_bancaria",
    "factura_cuenta_cobro",
    "contrato_cotizacion",
    ...(vendor.requiresSocialSecurity
      ? (["seguridad_social"] as RequiredVendorDocType[])
      : []),
  ];

  const uploadedTypes: RequiredVendorDocType[] = [];
  const verifiedTypes: RequiredVendorDocType[] = [];
  const missingLabels: string[] = [];

  for (const reqType of allTypes) {
    const doc = vendor.documents.find((d) => d.type === reqType);
    if (doc && (doc.status === "Cargado" || doc.status === "Verificado")) {
      uploadedTypes.push(reqType);
      if (doc.status === "Verificado") {
        verifiedTypes.push(reqType);
      }
    } else {
      missingLabels.push(REQUIRED_VENDOR_DOCS_META[reqType].shortLabel);
    }
  }

  return {
    requiredTypes: allTypes,
    uploadedTypes,
    verifiedTypes,
    missingLabels,
    isAllUploaded: uploadedTypes.length === allTypes.length,
    isAllVerified: verifiedTypes.length === allTypes.length,
    pct: Math.round((uploadedTypes.length / allTypes.length) * 100),
  };
}

export function validatePaymentReadiness(
  payment: PaymentOrder,
  vendor?: EventVendor
): {
  canSchedule: boolean;
  blockers: string[];
} {
  const blockers: string[] = [];
  if (!vendor) {
    blockers.push("Proveedor o artista no vinculado.");
  } else {
    if (!vendor.hasQuotation) {
      blockers.push("Regla 5.3.4: Falta cotización registrada.");
    }
    const compliance = getVendorCompliance(vendor);
    if (!compliance.isAllUploaded) {
      blockers.push(
        `Regla 5.3.5: Faltan soportes (${compliance.missingLabels.join(", ")}).`
      );
    }
    if (!compliance.isAllVerified) {
      blockers.push(
        "Regla 5.3.5: Contabilidad debe verificar todos los soportes cargados."
      );
    }
  }

  if (!payment.taxReviewed) {
    blockers.push(
      "Regla 5.3.6: Falta revisión tributaria y registro de retenciones (Contabilidad)."
    );
  }
  if (!payment.approvedById) {
    blockers.push(
      "Regla 5.3.7: Falta aprobación del responsable designado / Gerencia."
    );
  }
  if (!payment.beneficiaryName || !payment.scheduledDate || payment.grossAmountCop <= 0) {
    blockers.push("Regla 5.3.7: Valor, beneficiario y fecha acordada son obligatorios.");
  }

  return {
    canSchedule: blockers.length === 0,
    blockers,
  };
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes(";")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // UTF-8 BOM para apertura directa con tildes perfectas en Microsoft Excel Colombia
  const csvBody = [
    headers.map(escapeCsv).join(","),
    ...rows.map((r) => r.map(escapeCsv).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvBody], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
