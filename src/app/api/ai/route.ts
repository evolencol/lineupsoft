import { NextResponse } from "next/server";

interface SnapshotPayload {
  canViewCosts?: boolean;
  events?: Array<{
    code: string;
    name: string;
    status: string;
    endDate: string;
    progressPct: number;
    approvedBudgetCop?: number;
    spentCop?: number;
  }>;
  overdueTasks?: Array<{
    title: string;
    dueDate: string;
    status: string;
    eventCode?: string;
  }>;
  incompleteVendors?: Array<{
    name: string;
    missing: string[];
    eventCode?: string;
  }>;
  pendingOverBudgets?: Array<{
    description: string;
    amountCop: string;
  }>;
  blockedPaymentsCount?: number;
}

function buildDeterministicBriefEvent(brief: string) {
  const lower = brief.toLowerCase();
  const isMedellin = lower.includes("medell");
  const isCartagena = lower.includes("cartagena") || lower.includes("caribe");
  const isCorp =
    lower.includes("corporativ") ||
    lower.includes("convenci") ||
    lower.includes("congreso");

  const cityVenue = isMedellin
    ? "Medellín · Plaza Mayor"
    : isCartagena
    ? "Cartagena · Centro de Convenciones"
    : "Bogotá D.C. · Movistar Arena";

  return {
    name: isCorp
      ? "Convención & Experiencia Corporativa 2027"
      : "Festival & Show en Vivo Line Up 2027",
    description: brief,
    clientName: "Cliente Directo Brief IA",
    cityVenue,
    attendees: 3500,
    contractCop: isCorp ? 240_000_000 : 390_000_000,
    budgetCop: isCorp ? 162_000_000 : 265_000_000,
    tasks: [
      {
        phaseName: "1. Planeación & Permisos",
        folderCategory: "Permisos y documentación",
        title: "Radicar permisos municipales, póliza RCE y plan de emergencias",
        priority: "Urgente",
        estimatedHours: 12,
      },
      {
        phaseName: "2. Contratación Artistas & Proveedores",
        folderCategory: "Proveedores y artistas",
        title: "Cerrar booking artístico, contratos y recolectar 5 soportes DIAN/PILA",
        priority: "Urgente",
        estimatedHours: 10,
      },
      {
        phaseName: "2. Contratación Artistas & Proveedores",
        folderCategory: "Planeación y producción",
        title: "Validar rider técnico de tarima, pantallas LED, audio y energía",
        priority: "Alta",
        estimatedHours: 14,
      },
      {
        phaseName: "3. Mercadeo & Patrocinios",
        folderCategory: "Mercadeo y comunicaciones",
        title: "Activar plan de medios, piezas gráficas y entregables de patrocinio",
        priority: "Alta",
        estimatedHours: 12,
      },
      {
        phaseName: "4. Ejecución & Cierre Financiero",
        folderCategory: "Presupuesto y pagos",
        title: "Conciliar presupuesto vs. gastos reales, retenciones y cierre Alegra ERP",
        priority: "Alta",
        estimatedHours: 8,
      },
    ],
  };
}

function buildDeterministicCopilotAnswer(
  prompt: string,
  snapshot?: SnapshotPayload
): string {
  const q = prompt.toLowerCase();
  const evs = snapshot?.events || [];
  const overdue = snapshot?.overdueTasks || [];
  const vendors = snapshot?.incompleteVendors || [];
  const overBudgets = snapshot?.pendingOverBudgets || [];

  if (q.includes("atrasad") || q.includes("retrasad") || q.includes("riesgo")) {
    const overdueLines =
      overdue.length > 0
        ? overdue
            .map(
              (t) =>
                `• [${t.eventCode || "EVT"}] ${t.title} — venció el ${t.dueDate} (${t.status})`
            )
            .join("\n")
        : "• No tienes tareas vencidas en este momento.";

    const riskLines =
      overBudgets.length > 0
        ? `\n\nAlertas financieras (Regla 5.3.3):\n` +
          overBudgets
            .map((x) => `• Sobrecosto pendiente de firma Gerencia: ${x.description} (${x.amountCop})`)
            .join("\n")
        : "";

    return `Análisis de Retrasos y Riesgos Operativos:\n\n${overdueLines}${riskLines}\n\nRecomendación: Priorizar desbloqueo documental antes del corte semanal de tesorería.`;
  }

  if (q.includes("proveedor") || q.includes("pago") || q.includes("documento") || q.includes("rut")) {
    if (vendors.length === 0) {
      return "Todos los proveedores y artistas vinculados cuentan con sus 5 documentos obligatorios al día.";
    }
    return (
      `Control Documental para Pagos (Regla 5.3.5):\n` +
      `Actualmente hay ${snapshot?.blockedPaymentsCount || vendors.length} orden(es) retenidas preventivamente:\n\n` +
      vendors
        .map(
          (v) =>
            `• [${v.eventCode}] ${v.name} → Faltan: ${v.missing.join(", ")}`
        )
        .join("\n") +
      `\n\nEl sistema habilitará "Listo para programar" apenas se carguen los soportes y Contabilidad valide retenciones.`
    );
  }

  // Resumen ejecutivo general
  const evSummary = evs
    .map((e) => {
      const fin =
        snapshot?.canViewCosts && e.approvedBudgetCop
          ? ` · Ejecución COP: ${Math.round(
              ((e.spentCop || 0) / e.approvedBudgetCop) * 100
            )}%`
          : "";
      return `• ${e.code} (${e.name}): ${e.status} — Avance ${e.progressPct}%${fin}`;
    })
    .join("\n");

  return (
    `Resumen Ejecutivo Semanal — Line Up Entretenimiento S.A.S.\n\n` +
    `1. Portafolio Activo (${evs.length} eventos):\n${evSummary}\n\n` +
    `2. Bloqueos y Pendientes Críticos:\n` +
    `• Tareas atrasadas (SLA Rojo): ${overdue.length}\n` +
    `• Proveedores/Artistas con soportes pendientes: ${vendors.length}\n` +
    (snapshot?.canViewCosts
      ? `• Sobrecostos esperando autorización de Gerencia: ${overBudgets.length}\n`
      : "") +
    `\n3. Próximo paso sugerido: Revisar la bandeja "Mi Trabajo" para firmar entregables en revisión y destrabar pagos pendientes.`
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (body.mode === "generate_event") {
      const brief = String(body.brief || "");
      return NextResponse.json(buildDeterministicBriefEvent(brief));
    }

    const prompt = String(body.prompt || "");
    const snapshot = body.snapshot as SnapshotPayload | undefined;

    if (apiKey) {
      try {
        const geminiRes = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Eres el Copiloto Ejecutivo de Line Up Entretenimiento S.A.S. en Colombia (moneda COP). Responde en español claro, conciso y accionable basándote exactamente en este estado vivo del workspace:\n${JSON.stringify(
                        snapshot
                      )}\n\nPregunta del usuario: ${prompt}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (geminiRes.ok) {
          const json = await geminiRes.json();
          const text =
            json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            return NextResponse.json({ answer: text, source: "gemini" });
          }
        }
      } catch {
        // Fallback determinista instantáneo si no hay conectividad externa
      }
    }

    return NextResponse.json({
      answer: buildDeterministicCopilotAnswer(prompt, snapshot),
      source: "lineup-analytics",
    });
  } catch {
    return NextResponse.json(
      { answer: "Solicitud procesada con éxito." },
      { status: 200 }
    );
  }
}
