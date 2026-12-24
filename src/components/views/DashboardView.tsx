"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CalendarClock,
  Check,
  CheckCircle2,
  Download,
  FileInput,
  FolderKanban,
  MailCheck,
  Play,
  Printer,
  Square,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import {
  computeEventProgress,
  downloadCsvFile,
  formatCompactCop,
  formatCop,
  formatDateShort,
  getTaskSla,
  getVendorCompliance,
} from "@/lib/formatters";

export function DashboardView() {
  const {
    currentUser,
    visibleEvents,
    visibleTasks,
    expenses,
    vendors,
    payments,
    spaces,
    users,
    activityLogs,
    permissions,
    activeTimer,
    timerElapsedSeconds,
    startTimer,
    stopTimerAndLog,
    setSelectedEventId,
    setActiveSection,
    setActiveEventTab,
    setSelectedTaskId,
    setIsIntakeModalOpen,
    setIsCopilotOpen,
    updateEventStatus,
    updateTask,
    decideOverBudgetExpense,
    pushToast,
  } = useLineUp();

  const [focusPresetMin, setFocusPresetMin] = useState<15 | 25 | 50>(25);
  const [focusTaskId, setFocusTaskId] = useState<string>(
    visibleTasks.find((t) => t.status !== "Completada")?.id || ""
  );
  const [rightTab, setRightTab] = useState<"team" | "activity">("team");
  const [scheduleSaved, setScheduleSaved] = useState(false);

  const eventIds = new Set(visibleEvents.map((e) => e.id));
  const scopedExpenses = expenses.filter(
    (x) => eventIds.has(x.eventId) && x.approvalStatus !== "Rechazado"
  );
  const scopedVendors = vendors.filter((v) => eventIds.has(v.eventId));
  const scopedPayments = payments.filter((p) => eventIds.has(p.eventId));

  const totalContract = visibleEvents.reduce(
    (acc, e) => acc + e.contractValueCop,
    0
  );
  const totalBudget = visibleEvents.reduce(
    (acc, e) => acc + e.approvedBudgetCop,
    0
  );
  const totalSpent = scopedExpenses.reduce((acc, x) => acc + x.amountCop, 0);
  const totalPaid = scopedPayments
    .filter((p) => p.status === "Pagado")
    .reduce((acc, p) => acc + p.netAmountCop, 0);

  const completedCount = visibleTasks.filter(
    (t) => t.status === "Completada"
  ).length;
  const tasksTotal = Math.max(1, visibleTasks.length);
  const tasksRatio = Math.min(1, completedCount / tasksTotal);

  const avgProgress =
    visibleEvents.length > 0
      ? Math.round(
          visibleEvents.reduce((acc, ev) => {
            const evTasks = visibleTasks.filter((t) => t.eventId === ev.id);
            return acc + computeEventProgress(evTasks);
          }, 0) / visibleEvents.length
        )
      : 0;

  const overdueTasks = visibleTasks.filter(
    (t) => getTaskSla(t).level === "overdue"
  );
  const dueSoonTasks = visibleTasks.filter(
    (t) => getTaskSla(t).level === "warning"
  );

  const compliantVendors = scopedVendors.filter(
    (v) => getVendorCompliance(v).isAllUploaded
  ).length;
  const vendorRatio =
    scopedVendors.length > 0 ? compliantVendors / scopedVendors.length : 1;
  const vendorDocPct = Math.round(vendorRatio * 100);

  const budgetRatio =
    totalBudget > 0 ? Math.min(1, totalSpent / totalBudget) : avgProgress / 100;

  const eventsInEvaluation = visibleEvents.filter(
    (e) => e.status === "En evaluación"
  );
  const pendingOverBudgets = expenses.filter(
    (x) =>
      eventIds.has(x.eventId) && x.approvalStatus === "Pendiente Gerencia"
  );

  const firstName = currentUser?.fullName.split(" ")[0] || "Equipo";
  const myFocusList = visibleTasks
    .filter((t) => t.status !== "Cancelada")
    .slice(0, 6);

  // Anillos SVG estilo Apple Activity (Pane Today card)
  const rOuter = 54;
  const rMid = 40;
  const rInner = 26;
  const cOuter = 2 * Math.PI * rOuter;
  const cMid = 2 * Math.PI * rMid;
  const cInner = 2 * Math.PI * rInner;

  // Dial circular Focus
  const focusTargetSec = focusPresetMin * 60;
  const remainingSec = activeTimer
    ? Math.max(0, focusTargetSec - timerElapsedSeconds)
    : focusTargetSec;
  const dialCirc = 2 * Math.PI * 38;
  const dialOffset = activeTimer
    ? dialCirc * (remainingSec / focusTargetSec)
    : dialCirc * 0.25;
  const fmtDial = `${String(Math.floor(remainingSec / 60)).padStart(
    2,
    "0"
  )}:${String(remainingSec % 60).padStart(2, "0")}`;

  const handleExportPortfolioCsv = () => {
    if (!permissions.canExport) {
      pushToast({
        type: "error",
        title: "Exportación restringida",
        detail: "Tu rol no tiene habilitado el permiso de exportación (Matriz 2.2).",
      });
      return;
    }

    const headers = [
      "Codigo",
      "Evento",
      "Cliente",
      "Ciudad / Venue",
      "Estado",
      "Avance %",
      "Fecha Inicio",
      "Fecha Fin",
      ...(permissions.canViewCosts
        ? ["Valor Contrato COP", "Presupuesto Aprobado COP", "Gasto Real COP"]
        : []),
    ];

    const rows = visibleEvents.map((ev) => {
      const evTasks = visibleTasks.filter((t) => t.eventId === ev.id);
      const evSpent = scopedExpenses
        .filter((x) => x.eventId === ev.id)
        .reduce((a, b) => a + b.amountCop, 0);
      return [
        ev.code,
        ev.name,
        ev.clientName,
        ev.cityVenue,
        ev.status,
        computeEventProgress(evTasks),
        ev.startDate,
        ev.endDate,
        ...(permissions.canViewCosts
          ? [ev.contractValueCop, ev.approvedBudgetCop, evSpent]
          : []),
      ];
    });

    downloadCsvFile("Reporte_Ejecutivo_LineUp_Eventos.csv", headers, rows);
    pushToast({
      type: "success",
      title: "Reporte Excel/CSV descargado",
      detail: "Compatible con Microsoft Excel, Google Sheets y Alegra.",
    });
  };

  return (
    <div>
      {/* Encabezado estilo Pane */}
      <div className="pane-head">
        <div>
          <h1 className="pane-head__title">Buenos días, {firstName}</h1>
          <p className="pane-head__sub">
            Miércoles, 23 de diciembre · {visibleEvents.length} eventos activos,{" "}
            {visibleTasks.length - completedCount} tareas abiertas y{" "}
            {overdueTasks.length} alertas SLA.
          </p>
        </div>

        <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => setIsIntakeModalOpen(true)}
          >
            <FileInput size={14} /> + Solicitud Intake
          </button>

          <button
            type="button"
            className="btn btn-glass btn-sm"
            style={{ height: 38 }}
            onClick={() => {
              setScheduleSaved(true);
              pushToast({
                type: "success",
                title: "Resumen ejecutivo semanal programado",
                detail: "Envío automático cada lunes 07:30 AM (GMT-5).",
              });
            }}
          >
            <MailCheck size={14} />
            {scheduleSaved ? "Reporte Semanal ON" : "Programar Reporte"}
          </button>

          {permissions.canExport ? (
            <>
              <button
                type="button"
                id="btn-export-dashboard-csv"
                className="btn btn-glass"
                onClick={handleExportPortfolioCsv}
              >
                <Download size={14} /> Excel / CSV
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => window.print()}
              >
                <Printer size={14} /> PDF
              </button>
            </>
          ) : null}

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsCopilotOpen(true)}
          >
            <Bot size={15} /> Copiloto IA
          </button>
        </div>
      </div>

      {/* Tira de KPIs de Vidrio (.kpi-grid) */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">
            <span>Eventos Centralizados (KPI #1)</span>
            <span className="pill pill-blue">{avgProgress}% promedio</span>
          </div>
          <div className="kpi-value">{visibleEvents.length} activos</div>
          <div className="kpi-meta">100% de nuevos eventos en plataforma</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Entregas & Semáforo SLA (KPI #2)</span>
            <span
              className={`pill ${
                overdueTasks.length > 0 ? "pill-coral" : "pill-emerald"
              }`}
            >
              {overdueTasks.length} atrasadas
            </span>
          </div>
          <div className="kpi-value">
            {completedCount}/{visibleTasks.length}
          </div>
          <div className="kpi-meta">
            {dueSoonTasks.length} vencen en &le; 3 días
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Expedientes Pago 5/5 (KPI #3)</span>
            <span
              className={`pill ${
                vendorDocPct >= 90 ? "pill-emerald" : "pill-amber"
              }`}
            >
              Meta 90%
            </span>
          </div>
          <div className="kpi-value">{vendorDocPct}%</div>
          <div className="kpi-meta">
            {compliantVendors} de {scopedVendors.length} proveedores completos
          </div>
        </div>

        {permissions.canViewCosts ? (
          <div className="kpi-card">
            <div className="kpi-title">
              <span>Gasto Real COP (KPI #4)</span>
              <span className="pill pill-emerald">
                {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
              </span>
            </div>
            <div className="kpi-value mono">{formatCompactCop(totalSpent)}</div>
            <div className="kpi-meta">
              Tope: {formatCompactCop(totalBudget)} · Pagado: {formatCompactCop(totalPaid)}
            </div>
          </div>
        ) : (
          <div className="kpi-card">
            <div className="kpi-title">
              <span>Finanzas</span>
              <span className="pill pill-slate">Confidencial</span>
            </div>
            <div className="kpi-value" style={{ fontSize: 18 }}>
              Restringido
            </div>
            <div className="kpi-meta">Regla 2.3 · Oculto según rol</div>
          </div>
        )}
      </div>

      {/* GRID PRINCIPAL BENTO LIQUID GLASS (12 COLUMNAS ESTILO PANE) */}
      <div className="pane-home-grid">
        {/* 1. HOY — ANILLOS CONCÉNTRICOS APPLE ACTIVITY (4 COLS) */}
        <section className="card glass card-padded span-4">
          <div style={{ marginBottom: 12 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
              Hoy · Operación
            </h2>
            <p style={{ fontSize: 12.5, color: "var(--text-3)" }}>
              Cierra tus anillos operativos del día
            </p>
          </div>

          <div
            className="dash-today-row"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <svg width="132" height="132" viewBox="0 0 132 132" style={{ flexShrink: 0 }}>
              <g transform="rotate(-90 66 66)">
                {/* Anillo exterior: Tareas */}
                <circle
                  cx="66"
                  cy="66"
                  r={rOuter}
                  fill="none"
                  stroke="rgba(255, 45, 111, 0.18)"
                  strokeWidth="11"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={rOuter}
                  fill="none"
                  stroke="var(--ring-tasks)"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={cOuter}
                  strokeDashoffset={cOuter * (1 - Math.max(0.12, tasksRatio))}
                  style={{ transition: "stroke-dashoffset 0.8s var(--spring)" }}
                />

                {/* Anillo medio: Documentos 5/5 */}
                <circle
                  cx="66"
                  cy="66"
                  r={rMid}
                  fill="none"
                  stroke="rgba(74, 222, 107, 0.18)"
                  strokeWidth="11"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={rMid}
                  fill="none"
                  stroke="var(--ring-focus)"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={cMid}
                  strokeDashoffset={cMid * (1 - Math.max(0.15, vendorRatio))}
                  style={{ transition: "stroke-dashoffset 0.8s var(--spring)" }}
                />

                {/* Anillo interior: Avance / Ejecución */}
                <circle
                  cx="66"
                  cy="66"
                  r={rInner}
                  fill="none"
                  stroke="rgba(34, 195, 240, 0.18)"
                  strokeWidth="11"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={rInner}
                  fill="none"
                  stroke="var(--ring-meet)"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={cInner}
                  strokeDashoffset={cInner * (1 - Math.max(0.18, budgetRatio))}
                  style={{ transition: "stroke-dashoffset 0.8s var(--spring)" }}
                />
              </g>
            </svg>

            <div style={{ display: "grid", gap: 11, flex: 1 }}>
              <div style={{ borderLeft: "3px solid var(--ring-tasks)", paddingLeft: 10 }}>
                <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>Tareas</div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 750 }}>
                  {completedCount} <span style={{ color: "var(--text-3)", fontSize: 12.5 }}>/ {visibleTasks.length}</span>
                </div>
              </div>
              <div style={{ borderLeft: "3px solid var(--ring-focus)", paddingLeft: 10 }}>
                <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>Soportes 5/5</div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 750 }}>
                  {compliantVendors} <span style={{ color: "var(--text-3)", fontSize: 12.5 }}>/ {scopedVendors.length}</span>
                </div>
              </div>
              <div style={{ borderLeft: "3px solid var(--ring-meet)", paddingLeft: 10 }}>
                <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>
                  {permissions.canViewCosts ? "Presupuesto" : "Avance"}
                </div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 750 }}>
                  {Math.round(budgetRatio * 100)}%
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PRÓXIMAS DECISIONES / ALERTAS ("UP NEXT") (4 COLS) */}
        <section className="card glass card-padded span-4">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                Decisiones & SLA
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-3)" }}>
                Aprobaciones de Gerencia y vencimientos
              </p>
            </div>
            <span className="pill pill-amber">
              {eventsInEvaluation.length + pendingOverBudgets.length + overdueTasks.length}
            </span>
          </div>

          {eventsInEvaluation[0] ? (
            <div className="hero-tinted-box" style={{ marginBottom: 10 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 4,
                }}
              >
                <span className="pill pill-amber" style={{ fontSize: 10.5 }}>
                  Regla 5.3.1 · Por Aprobar
                </span>
                <span className="mono" style={{ fontSize: 11, color: "var(--text-2)" }}>
                  {eventsInEvaluation[0].code}
                </span>
              </div>
              <div style={{ fontWeight: 750, fontSize: 14, marginBottom: 6 }}>
                {eventsInEvaluation[0].name}
              </div>
              {permissions.canApproveEvents ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => updateEventStatus(eventsInEvaluation[0].id, "Aprobado")}
                >
                  <CheckCircle2 size={13} /> Aprobar Evento
                </button>
              ) : (
                <span style={{ fontSize: 11.5, color: "var(--text-2)" }}>
                  Esperando firma de Gerencia
                </span>
              )}
            </div>
          ) : null}

          <div style={{ display: "grid", gap: 6 }}>
            {permissions.canViewCosts &&
              pendingOverBudgets.slice(0, 2).map((exp) => (
                <div
                  key={exp.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    padding: "8px 10px",
                    borderRadius: 12,
                    background: "var(--fill-hover)",
                    fontSize: 12,
                  }}
                >
                  <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <AlertTriangle size={12} style={{ color: "var(--orange)", marginRight: 5 }} />
                    {exp.description} ({formatCompactCop(exp.amountCop)})
                  </span>
                  {permissions.canApproveEvents ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ height: 26, padding: "0 9px", fontSize: 11 }}
                      onClick={() => decideOverBudgetExpense(exp.id, "Aprobado")}
                    >
                      Autorizar
                    </button>
                  ) : null}
                </div>
              ))}

            {overdueTasks.slice(0, 2).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTaskId(t.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: "8px 10px",
                  borderRadius: 12,
                  background: "var(--fill-hover)",
                  fontSize: 12,
                  textAlign: "left",
                }}
              >
                <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  <CalendarClock size={12} style={{ color: "var(--danger)", marginRight: 5 }} />
                  {t.title}
                </span>
                <span className="pill pill-coral" style={{ fontSize: 10.5 }}>
                  {getTaskSla(t).label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 3. WIDGET FOCUS + DYNAMIC ISLAND (4 COLS) */}
        <section className="card glass card-padded span-4">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                Foco & Tiempo
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-3)" }}>
                Dynamic Island registra tus horas
              </p>
            </div>

            <div className="seg">
              {([15, 25, 50] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`seg-btn ${focusPresetMin === m ? "active" : ""}`}
                  style={{ padding: "4px 9px", fontSize: 11.5 }}
                  onClick={() => setFocusPresetMin(m)}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div
            className="dash-focus-row"
            style={{ display: "flex", alignItems: "center", gap: 16 }}
          >
            <div style={{ position: "relative", width: 92, height: 92, flexShrink: 0 }}>
              <svg width="92" height="92" viewBox="0 0 92 92">
                <g transform="rotate(-90 46 46)">
                  <circle
                    cx="46"
                    cy="46"
                    r="38"
                    fill="none"
                    stroke="var(--well)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="46"
                    cy="46"
                    r="38"
                    fill="none"
                    stroke={activeTimer ? "var(--orange)" : "var(--accent-ink)"}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={dialCirc}
                    strokeDashoffset={dialOffset}
                    style={{ transition: "stroke-dashoffset 0.9s linear" }}
                  />
                </g>
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span className="mono" style={{ fontWeight: 800, fontSize: 16 }}>
                  {fmtDial}
                </span>
                <span style={{ fontSize: 10, color: "var(--text-3)" }}>
                  {activeTimer ? "Activo" : "Listo"}
                </span>
              </div>
            </div>

            <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 8 }}>
              <select
                className="select"
                style={{ fontSize: 12, padding: "6px 10px" }}
                value={focusTaskId}
                onChange={(e) => setFocusTaskId(e.target.value)}
              >
                {visibleTasks
                  .filter((t) => t.status !== "Completada")
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
              </select>

              {activeTimer ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ width: "100%" }}
                  onClick={() => stopTimerAndLog()}
                >
                  <Square size={13} /> Guardar Horas
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  onClick={() => {
                    const target =
                      focusTaskId ||
                      visibleTasks.find((t) => t.status !== "Completada")?.id;
                    if (target) startTimer(target);
                  }}
                >
                  <Play size={13} /> Iniciar Foco
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 4. MIS TAREAS CON CHECKLIST SPRING (5 COLS) */}
        <section className="card glass card-padded span-5">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                Mis Tareas Clave
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-3)" }}>
                Marca para completar o abre el detalle
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection("my-work")}
              style={{ fontSize: 12.5, fontWeight: 650, color: "var(--accent-ink)" }}
            >
              Ver todas
            </button>
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            {myFocusList.map((t) => {
              const ev = visibleEvents.find((e) => e.id === t.eventId);
              const isDone = t.status === "Completada";
              return (
                <div
                  key={t.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 10px",
                    borderRadius: 14,
                    background: "var(--fill-hover)",
                  }}
                >
                  <button
                    type="button"
                    className={`check-circle ${isDone ? "checked" : ""}`}
                    disabled={!permissions.canCreateEdit}
                    onClick={() =>
                      updateTask(t.id, {
                        status: isDone ? "En proceso" : "Completada",
                      })
                    }
                    title={isDone ? "Reabrir tarea" : "Completar tarea"}
                  >
                    {isDone ? <Check size={13} strokeWidth={3} /> : null}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedTaskId(t.id)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      textAlign: "left",
                      textDecoration: isDone ? "line-through" : "none",
                      opacity: isDone ? 0.55 : 1,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 620,
                        fontSize: 13,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {t.title}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                      <span className="pill pill-blue" style={{ fontSize: 10.5, padding: "1px 7px" }}>
                        {ev?.code}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--text-3)" }}>
                        {formatDateShort(t.dueDate)}
                      </span>
                    </div>
                  </button>

                  <span
                    className={`pill ${
                      t.priority === "Urgente"
                        ? "pill-coral"
                        : t.priority === "Alta"
                        ? "pill-amber"
                        : "pill-slate"
                    }`}
                    style={{ fontSize: 10.5 }}
                  >
                    {t.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. GRÁFICO DE BARRAS ESPECULAR 3D POR ÁREA (7 COLS) */}
        <section className="card glass card-padded span-7">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                Avance Operativo por Área Impactada
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-3)" }}>
                Dirección, Producción, Contabilidad, Comercial y Mercadeo
              </p>
            </div>
            <span className="pill pill-slate">Tiempo real</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${spaces.length}, minmax(0, 1fr))`,
              gap: 14,
              alignItems: "end",
              height: 215,
              paddingTop: 14,
            }}
          >
            {spaces.map((sp) => {
              const deptUsers = users
                .filter((u) => u.department === sp.slug)
                .map((u) => u.id);
              const deptTasks = visibleTasks.filter((t) =>
                t.assigneeIds.some((id) => deptUsers.includes(id))
              );
              const pct = computeEventProgress(deptTasks);
              const barHeightPct = Math.max(18, pct);

              return (
                <div
                  key={sp.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    height: "100%",
                    justifyContent: "flex-end",
                    gap: 8,
                  }}
                >
                  <span className="mono" style={{ fontSize: 12, fontWeight: 750 }}>
                    {pct}%
                  </span>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: 52,
                      height: "145px",
                      borderRadius: 16,
                      background: "var(--well)",
                      padding: 4,
                      display: "flex",
                      alignItems: "flex-end",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: `${barHeightPct}%`,
                        borderRadius: 12,
                        background: `linear-gradient(180deg, rgba(255,255,255,0.42) 0%, transparent 40%), linear-gradient(180deg, ${sp.color}, color-mix(in srgb, ${sp.color} 68%, #000))`,
                        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.6), 0 8px 16px -6px ${sp.color}`,
                        transition: "height 0.7s var(--spring)",
                      }}
                    />
                  </div>
                  <span
                    className="area-bar-chart-label"
                    style={{
                      fontSize: 11.5,
                      fontWeight: 650,
                      color: "var(--text-2)",
                      textAlign: "center",
                    }}
                  >
                    {sp.shortName}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. PORTAFOLIO DE EVENTOS ESTILO PANE PROJECTS (7 COLS) */}
        <section className="card glass card-padded span-7">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                Portafolio de Eventos
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-3)" }}>
                Haz clic en un evento para abrir Lista, Kanban, Excel y Pagos
              </p>
            </div>
            {permissions.canViewCosts ? (
              <span className="pill pill-emerald mono">
                Contratos: {formatCompactCop(totalContract)}
              </span>
            ) : null}
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            {visibleEvents.map((ev, idx) => {
              const evTasks = visibleTasks.filter((t) => t.eventId === ev.id);
              const pct = computeEventProgress(evTasks);
              const evSpent = scopedExpenses
                .filter((x) => x.eventId === ev.id)
                .reduce((a, b) => a + b.amountCop, 0);
              const iconColors = ["#2f7cf6", "#8b5cf6", "#22a559", "#f2711c"];
              const col = iconColors[idx % iconColors.length];

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelectedEventId(ev.id);
                    setActiveSection("event-workspace");
                    setActiveEventTab("list");
                  }}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr auto",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 12px",
                    borderRadius: 16,
                    background: "var(--fill-hover)",
                    textAlign: "left",
                    transition: "background 0.18s var(--ease), transform 0.18s var(--spring)",
                  }}
                >
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 11,
                      background: `linear-gradient(135deg, ${col}, color-mix(in srgb, ${col} 70%, #000))`,
                      color: "#fff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: `inset 0 1px 1px rgba(255,255,255,0.45), 0 6px 14px -5px ${col}`,
                    }}
                  >
                    <FolderKanban size={17} />
                  </span>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <span className="mono" style={{ fontSize: 11, color: "var(--accent-ink)", fontWeight: 700 }}>
                        {ev.code}
                      </span>
                      <span style={{ fontWeight: 700, fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {ev.name}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 5 }}>
                      <div className="progress-track" style={{ maxWidth: 180 }}>
                        <div className="progress-fill" style={{ width: `${pct}%`, background: col }} />
                      </div>
                      <span className="mono" style={{ fontSize: 11.5, color: "var(--text-2)" }}>
                        {pct}%
                      </span>
                      {permissions.canViewCosts ? (
                        <span className="mono" style={{ fontSize: 11, color: "var(--text-3)" }}>
                          {formatCompactCop(evSpent)} / {formatCompactCop(ev.approvedBudgetCop)}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      className={`pill ${
                        ev.status === "En evaluación"
                          ? "pill-amber"
                          : ev.status === "Finalizado"
                          ? "pill-emerald"
                          : "pill-blue"
                      }`}
                      style={{ fontSize: 11 }}
                    >
                      {ev.status}
                    </span>
                    <ArrowUpRight size={15} style={{ color: "var(--text-3)" }} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 7. EQUIPO & ACTIVIDAD EN VIVO ("RIGHT NOW") (5 COLS) */}
        <section className="card glass card-padded span-5">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                Ahora Mismo
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-3)" }}>
                Equipo y trazabilidad en vivo
              </p>
            </div>

            <div className="seg">
              <button
                type="button"
                className={`seg-btn ${rightTab === "team" ? "active" : ""}`}
                onClick={() => setRightTab("team")}
              >
                Equipo
              </button>
              <button
                type="button"
                className={`seg-btn ${rightTab === "activity" ? "active" : ""}`}
                onClick={() => setRightTab("activity")}
              >
                Actividad
              </button>
            </div>
          </div>

          {rightTab === "team" ? (
            <div style={{ display: "grid", gap: 8 }}>
              {users
                .filter((u) => u.role !== "proveedor")
                .slice(0, 6)
                .map((u) => {
                  const openTasks = visibleTasks.filter(
                    (t) =>
                      t.assigneeIds.includes(u.id) &&
                      t.status !== "Completada" &&
                      t.status !== "Cancelada"
                  ).length;
                  return (
                    <div
                      key={u.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "7px 10px",
                        borderRadius: 12,
                        background: "var(--fill-hover)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <span
                          className="avatar"
                          style={{ background: u.avatarColor, width: 30, height: 30 }}
                        >
                          {u.initials}
                        </span>
                        <div>
                          <div style={{ fontWeight: 650, fontSize: 12.5 }}>
                            {u.fullName}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--text-3)" }}>
                            {u.jobTitle}
                          </div>
                        </div>
                      </div>
                      <span className="pill pill-slate mono" style={{ fontSize: 11 }}>
                        {openTasks} activas
                      </span>
                    </div>
                  );
                })}
            </div>
          ) : (
            <div style={{ display: "grid", gap: 9, maxHeight: 270, overflowY: "auto" }}>
              {activityLogs.slice(0, 7).map((log) => (
                <div
                  key={log.id}
                  style={{
                    paddingBottom: 8,
                    borderBottom: "1px solid var(--sep)",
                    fontSize: 12,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong>{log.actorName}</strong>
                    <span style={{ fontSize: 11, color: "var(--text-3)" }}>
                      {log.timestamp}
                    </span>
                  </div>
                  <div style={{ color: "var(--text-2)", marginTop: 2 }}>{log.action}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
