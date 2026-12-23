"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Download,
  FileCheck2,
  Lock,
  MailCheck,
  Printer,
  TrendingUp,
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
    visibleEvents,
    visibleTasks,
    expenses,
    vendors,
    payments,
    spaces,
    users,
    activityLogs,
    permissions,
    setSelectedEventId,
    setActiveSection,
    setActiveEventTab,
    setSelectedTaskId,
    updateEventStatus,
    decideOverBudgetExpense,
    pushToast,
  } = useLineUp();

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
  const vendorDocPct =
    scopedVendors.length > 0
      ? Math.round((compliantVendors / scopedVendors.length) * 100)
      : 100;

  const eventsInEvaluation = visibleEvents.filter(
    (e) => e.status === "En evaluación"
  );
  const pendingOverBudgets = expenses.filter(
    (x) =>
      eventIds.has(x.eventId) && x.approvalStatus === "Pendiente Gerencia"
  );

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
      {/* Encabezado Ejecutivo */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "-0.025em",
              marginBottom: 3,
            }}
          >
            Centro de Control Gerencial · Line Up Entretenimiento
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            Visibilidad centralizada del avance operativo, cumplimiento documental para pagos y
            control presupuestal en COP.
          </p>
        </div>

        <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setScheduleSaved(true);
              pushToast({
                type: "success",
                title: "Reporte ejecutivo programado",
                detail:
                  "Se enviará automáticamente cada lunes 07:30 AM (GMT-5) a administrativo@lineupentertainment.co.",
              });
            }}
          >
            <MailCheck size={14} />
            {scheduleSaved ? "Resumen Semanal Activo" : "Programar Reporte Semanal"}
          </button>

          {permissions.canExport ? (
            <>
              <button
                type="button"
                id="btn-export-dashboard-csv"
                className="btn btn-secondary btn-sm"
                onClick={handleExportPortfolioCsv}
              >
                <Download size={14} /> Exportar Excel / CSV
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => window.print()}
              >
                <Printer size={14} /> PDF Corporativo
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* KPIs Estratégicos (Alineados con Sección 1.3 del PDF) */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">
            <span>Eventos Gestionados (KPI #1)</span>
            <span className="pill pill-brand">100% centralizado</span>
          </div>
          <div className="kpi-value">{visibleEvents.length} eventos</div>
          <div className="progress-track" style={{ margin: "4px 0" }}>
            <div className="progress-fill" style={{ width: `${avgProgress}%` }} />
          </div>
          <div className="kpi-meta">
            Avance operativo promedio: <strong>{avgProgress}%</strong> automático
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Semáforo SLA & Entregas (KPI #2)</span>
            <span
              className={`pill ${
                overdueTasks.length > 0 ? "pill-coral" : "pill-emerald"
              }`}
            >
              {overdueTasks.length} atrasadas
            </span>
          </div>
          <div className="kpi-value">{visibleTasks.length} tareas</div>
          <div className="kpi-meta">
            <strong>{dueSoonTasks.length}</strong> vencen en &le; 3 días ·{" "}
            <strong>
              {visibleTasks.filter((t) => t.status === "Completada").length}
            </strong>{" "}
            completadas
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Documentación Pagos (KPI #3)</span>
            <span
              className={`pill ${
                vendorDocPct >= 90 ? "pill-emerald" : "pill-amber"
              }`}
            >
              Meta: 90%
            </span>
          </div>
          <div className="kpi-value">{vendorDocPct}% al día</div>
          <div className="progress-track" style={{ margin: "4px 0" }}>
            <div
              className="progress-fill"
              style={{
                width: `${vendorDocPct}%`,
                background:
                  vendorDocPct >= 90
                    ? "var(--accent-emerald)"
                    : "var(--accent-amber)",
              }}
            />
          </div>
          <div className="kpi-meta">
            {compliantVendors} de {scopedVendors.length} proveedores/artistas con 5 soportes
          </div>
        </div>

        {permissions.canViewCosts ? (
          <div className="kpi-card">
            <div className="kpi-title">
              <span>Ejecución Presupuestal (KPI #4)</span>
              <span className="pill pill-emerald">
                <TrendingUp size={12} />{" "}
                {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
              </span>
            </div>
            <div className="kpi-value mono">{formatCompactCop(totalSpent)}</div>
            <div className="kpi-meta">
              Presupuesto: <span className="mono">{formatCompactCop(totalBudget)}</span> ·
              Pagado neto: <span className="mono">{formatCompactCop(totalPaid)}</span>
            </div>
          </div>
        ) : (
          <div className="kpi-card">
            <div className="kpi-title">
              <span>Información Financiera</span>
              <span className="pill pill-slate">
                <Lock size={11} /> Confidencial
              </span>
            </div>
            <div className="kpi-value" style={{ fontSize: 16 }}>
              Restringido por Rol
            </div>
            <div className="kpi-meta">
              Conforme a la Matriz 2.2 y Regla 2.3, presupuestos y pagos son exclusivos de
              Gerencia, Contabilidad y Líder PM.
            </div>
          </div>
        )}
      </div>

      {/* Alertas Críticas & Decisiones de Gerencia en 1 Clic */}
      {(eventsInEvaluation.length > 0 ||
        (permissions.canViewCosts && pendingOverBudgets.length > 0) ||
        overdueTasks.length > 0) ? (
        <div
          className="card card-padded"
          style={{
            marginBottom: 18,
            borderLeft: "4px solid var(--accent-amber)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700 }}>
              <AlertTriangle size={17} style={{ color: "var(--accent-amber)" }} />
              <span>Alertas de SLA, Bloqueos y Aprobaciones Requeridas</span>
            </div>
            <span className="pill pill-amber">Acción inmediata</span>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            {eventsInEvaluation.map((ev) => (
              <div
                key={ev.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "9px 12px",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--bg-surface-subtle)",
                }}
              >
                <div>
                  <span className="pill pill-amber" style={{ marginRight: 8 }}>
                    Regla 5.3.1 · En Evaluación
                  </span>
                  <strong>
                    {ev.code} — {ev.name}
                  </strong>
                  {permissions.canViewCosts ? (
                    <span style={{ color: "var(--text-secondary)", marginLeft: 8, fontSize: 12.5 }}>
                      (Contrato: {formatCop(ev.contractValueCop)} · Presupuesto:{" "}
                      {formatCop(ev.approvedBudgetCop)})
                    </span>
                  ) : null}
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {permissions.canApproveEvents ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => updateEventStatus(ev.id, "Aprobado")}
                    >
                      <CheckCircle2 size={13} /> Aprobar Evento (Gerencia)
                    </button>
                  ) : (
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      Esperando autorización de Gerencia
                    </span>
                  )}
                </div>
              </div>
            ))}

            {permissions.canViewCosts &&
              pendingOverBudgets.map((exp) => {
                const ev = visibleEvents.find((e) => e.id === exp.eventId);
                return (
                  <div
                    key={exp.id}
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "9px 12px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-surface-subtle)",
                    }}
                  >
                    <div>
                      <span className="pill pill-coral" style={{ marginRight: 8 }}>
                        Regla 5.3.3 · Sobrecosto
                      </span>
                      <strong>{exp.description}</strong>
                      <span style={{ marginLeft: 8, fontSize: 12.5, color: "var(--text-secondary)" }}>
                        {ev?.code} · {exp.category} ·{" "}
                        <strong className="mono">{formatCop(exp.amountCop)}</strong>
                      </span>
                    </div>
                    {permissions.canApproveEvents ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => decideOverBudgetExpense(exp.id, "Aprobado")}
                        >
                          Autorizar sobrecosto
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => decideOverBudgetExpense(exp.id, "Rechazado")}
                        >
                          Rechazar
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        Enviado a Gerencia
                      </span>
                    )}
                  </div>
                );
              })}

            {overdueTasks.map((t) => {
              const ev = visibleEvents.find((e) => e.id === t.eventId);
              const sla = getTaskSla(t);
              return (
                <div
                  key={t.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "9px 12px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface-subtle)",
                  }}
                >
                  <div>
                    <span className="pill pill-coral" style={{ marginRight: 8 }}>
                      <CalendarClock size={12} /> {sla.label}
                    </span>
                    <strong>{t.title}</strong>
                    <span style={{ marginLeft: 8, fontSize: 12, color: "var(--text-secondary)" }}>
                      ({ev?.code} · Estado: {t.status})
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedTaskId(t.id)}
                  >
                    Abrir tarea
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Tabla Portafolio de Eventos Activos */}
      <div className="card" style={{ marginBottom: 18, overflow: "hidden" }}>
        <div
          style={{
            padding: "14px 18px",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2 style={{ fontSize: 15.5, fontWeight: 800 }}>
              Portafolio de Eventos · Estado Operativo y Financiero
            </h2>
            <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Haz clic en cualquier evento para abrir su espacio con Lista, Kanban, Tabla Excel,
              Presupuesto y Soportes de Pago.
            </p>
          </div>
          {permissions.canViewCosts ? (
            <span className="pill pill-emerald mono">
              Ingresos contratados: {formatCop(totalContract)}
            </span>
          ) : null}
        </div>

        <div className="table-wrap" style={{ border: "none", borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Evento / Cliente</th>
                <th>Líder</th>
                <th>Estado Ciclo de Vida</th>
                <th>Fechas</th>
                <th>Avance Automático</th>
                {permissions.canViewCosts ? <th>Presupuesto vs. Gasto</th> : null}
                <th>Soportes Pago</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleEvents.map((ev) => {
                const evTasks = visibleTasks.filter((t) => t.eventId === ev.id);
                const pct = computeEventProgress(evTasks);
                const leader = users.find((u) => u.id === ev.leaderId);
                const evSpent = scopedExpenses
                  .filter((x) => x.eventId === ev.id)
                  .reduce((a, b) => a + b.amountCop, 0);
                const budgetPct =
                  ev.approvedBudgetCop > 0
                    ? Math.round((evSpent / ev.approvedBudgetCop) * 100)
                    : 0;
                const evVendors = scopedVendors.filter((v) => v.eventId === ev.id);
                const evVendorsOk = evVendors.filter(
                  (v) => getVendorCompliance(v).isAllUploaded
                ).length;

                return (
                  <tr key={ev.id}>
                    <td className="mono" style={{ fontWeight: 700, fontSize: 12 }}>
                      {ev.code}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{ev.name}</div>
                      <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                        {ev.clientName} · {ev.cityVenue}
                      </div>
                    </td>
                    <td>
                      {leader ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                          <span
                            className="avatar"
                            style={{ background: leader.avatarColor }}
                          >
                            {leader.initials}
                          </span>
                          <span style={{ fontSize: 12.5 }}>{leader.fullName}</span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          ev.status === "En evaluación"
                            ? "pill-amber"
                            : ev.status === "Finalizado"
                            ? "pill-emerald"
                            : "pill-blue"
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                      {formatDateShort(ev.startDate)} → {formatDateShort(ev.endDate)}
                    </td>
                    <td style={{ minWidth: 145 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 11.5,
                          fontWeight: 700,
                          marginBottom: 4,
                        }}
                      >
                        <span>{pct}%</span>
                        <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>
                          {evTasks.filter((t) => t.status === "Completada").length}/
                          {evTasks.length} tareas
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    {permissions.canViewCosts ? (
                      <td className="mono" style={{ fontSize: 12 }}>
                        <div style={{ fontWeight: 700 }}>{formatCop(evSpent)}</div>
                        <div
                          style={{
                            fontSize: 11,
                            color:
                              budgetPct > 100
                                ? "var(--accent-coral)"
                                : "var(--text-muted)",
                          }}
                        >
                          de {formatCop(ev.approvedBudgetCop)} ({budgetPct}%)
                        </div>
                      </td>
                    ) : null}
                    <td>
                      <span
                        className={`pill ${
                          evVendors.length === 0 || evVendorsOk === evVendors.length
                            ? "pill-emerald"
                            : "pill-amber"
                        }`}
                      >
                        <FileCheck2 size={12} /> {evVendorsOk}/{evVendors.length} al día
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-subtle btn-sm"
                        onClick={() => {
                          setSelectedEventId(ev.id);
                          setActiveSection("event-workspace");
                          setActiveEventTab("list");
                        }}
                      >
                        Abrir <ArrowUpRight size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dos columnas inferiores: Avance por Área + Historial de Actividad (Audit Log) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 16,
        }}
      >
        <div className="card card-padded">
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 12 }}>
            Productividad y Avance por Área Impactada
          </h3>
          <div style={{ display: "grid", gap: 12 }}>
            {spaces.map((sp) => {
              const deptUsers = users
                .filter((u) => u.department === sp.slug)
                .map((u) => u.id);
              const deptTasks = visibleTasks.filter((t) =>
                t.assigneeIds.some((id) => deptUsers.includes(id))
              );
              const pct = computeEventProgress(deptTasks);
              return (
                <div key={sp.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12.5,
                      marginBottom: 5,
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600 }}>
                      <span className="space-dot" style={{ background: sp.color }} />
                      {sp.name}
                    </span>
                    <span className="mono" style={{ fontWeight: 700 }}>
                      {pct}% ({deptTasks.length} tareas)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: sp.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card card-padded">
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 12 }}>
            Historial de Actividad Reciente (Audit Log)
          </h3>
          <div style={{ display: "grid", gap: 10, maxHeight: 270, overflowY: "auto" }}>
            {activityLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                style={{
                  paddingBottom: 9,
                  borderBottom: "1px solid var(--border-subtle)",
                  fontSize: 12.5,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <strong>{log.actorName}</strong>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    {log.timestamp}
                  </span>
                </div>
                <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>
                  {log.action}
                </div>
                {log.newValue ? (
                  <div
                    className="mono"
                    style={{
                      fontSize: 11,
                      color: "var(--brand-text)",
                      marginTop: 2,
                    }}
                  >
                    {log.fieldChanged ? `${log.fieldChanged}: ` : ""}
                    {log.oldValue ? `${log.oldValue} → ` : ""}
                    {log.newValue}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
