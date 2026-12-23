"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Plus,
  XCircle,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { downloadCsvFile, formatCop, formatDateShort } from "@/lib/formatters";

export function FinanceBudgetView({
  eventId,
  globalMode = false,
}: {
  eventId?: string;
  globalMode?: boolean;
}) {
  const {
    permissions,
    visibleEvents,
    budgetLines,
    expenses,
    payments,
    timeEntries,
    users,
    addBudgetLine,
    addExpense,
    decideOverBudgetExpense,
    pushToast,
  } = useLineUp();

  const [selectedEvFilter, setSelectedEvFilter] = useState<string>(
    eventId || "ALL"
  );

  // Formulario nuevo gasto
  const defaultEvId =
    eventId ||
    (selectedEvFilter !== "ALL" ? selectedEvFilter : visibleEvents[0]?.id || "");
  const [expEventId, setExpEventId] = useState(defaultEvId);
  const [expBudgetId, setExpBudgetId] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expDate, setExpDate] = useState("2026-12-23");
  const [expAlegra, setExpAlegra] = useState("5135-EVT-01");

  // Formulario nuevo rubro
  const [showRubroForm, setShowRubroForm] = useState(false);
  const [rubroCat, setRubroCat] = useState("");
  const [rubroConcept, setRubroConcept] = useState("");
  const [rubroPlanned, setRubroPlanned] = useState("");

  if (!permissions.canViewCosts) {
    return (
      <div className="card card-padded" style={{ textAlign: "center", padding: 36 }}>
        <Lock size={28} style={{ color: "var(--text-muted)", marginBottom: 8 }} />
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>
          Módulo Financiero Confidencial (Matriz 2.2 y Regla 2.3)
        </h3>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 460, margin: "0 auto" }}>
          Los presupuestos, costos, bases de datos financieras y pagos solo son visibles para
          Super Administrador, Gerencia, Contabilidad y Líder PM del evento.
        </p>
      </div>
    );
  }

  const activeScopeEvents = eventId
    ? visibleEvents.filter((e) => e.id === eventId)
    : selectedEvFilter === "ALL"
    ? visibleEvents
    : visibleEvents.filter((e) => e.id === selectedEvFilter);

  const scopeIds = new Set(activeScopeEvents.map((e) => e.id));
  const scopedBudgets = budgetLines.filter((b) => scopeIds.has(b.eventId));
  const scopedExpenses = expenses.filter((x) => scopeIds.has(x.eventId));
  const approvedExpenses = scopedExpenses.filter(
    (x) => x.approvalStatus === "Aprobado"
  );
  const pendingExpenses = scopedExpenses.filter(
    (x) => x.approvalStatus === "Pendiente Gerencia"
  );
  const scopedPayments = payments.filter((p) => scopeIds.has(p.eventId));

  // Costo laboral de horas registradas
  const laborCostCop = timeEntries
    .filter((tm) => scopeIds.has(tm.eventId))
    .reduce((acc, tm) => {
      const usr = users.find((u) => u.id === tm.userId);
      return acc + tm.hours * (usr?.hourlyRateCop || 0);
    }, 0);

  const totalContract = activeScopeEvents.reduce(
    (a, e) => a + e.contractValueCop,
    0
  );
  const totalBudget = activeScopeEvents.reduce(
    (a, e) => a + e.approvedBudgetCop,
    0
  );
  const totalRealExpenses = approvedExpenses.reduce(
    (a, x) => a + x.amountCop,
    0
  );
  const totalPaidNet = scopedPayments
    .filter((p) => p.status === "Pagado")
    .reduce((a, p) => a + p.netAmountCop, 0);
  const totalPendingPayments = scopedPayments
    .filter((p) => p.status !== "Pagado")
    .reduce((a, p) => a + p.netAmountCop, 0);

  const grossMarginCop = totalContract - (totalRealExpenses + laborCostCop);
  const marginPct =
    totalContract > 0 ? Math.round((grossMarginCop / totalContract) * 100) : 0;

  const targetFormEvId = eventId || expEventId || visibleEvents[0]?.id || "";
  const availableBudgetLines = budgetLines.filter(
    (b) => b.eventId === targetFormEvId
  );

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenLineId = expBudgetId || availableBudgetLines[0]?.id || "";
    addExpense({
      eventId: targetFormEvId,
      budgetLineId: chosenLineId,
      description: expDesc,
      amountCop: Number(expAmount) || 0,
      date: expDate,
      alegraCode: expAlegra,
    });
    setExpDesc("");
    setExpAmount("");
  };

  const handleAddRubroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBudgetLine({
      eventId: targetFormEvId,
      category: rubroCat,
      concept: rubroConcept,
      plannedCop: Number(rubroPlanned) || 0,
    });
    setRubroCat("");
    setRubroConcept("");
    setRubroPlanned("");
    setShowRubroForm(false);
  };

  const handleExportAlegraCsv = () => {
    if (!permissions.canExport) return;
    const headers = [
      "Codigo_Evento_Centro_Costo",
      "Fecha",
      "Cuenta_Contable_Alegra",
      "Categoria",
      "Descripcion_Gasto",
      "Valor_COP",
      "Estado_Aprobacion",
    ];
    const rows = scopedExpenses.map((x) => {
      const ev = visibleEvents.find((e) => e.id === x.eventId);
      return [
        ev?.code || x.eventId,
        x.date,
        x.alegraCode,
        x.category,
        x.description,
        x.amountCop,
        x.approvalStatus,
      ];
    });
    downloadCsvFile("Exportacion_Contable_Alegra_LineUp.csv", headers, rows);
    pushToast({
      type: "success",
      title: "Archivo contable Alegra ERP exportado",
      detail: "Incluye centros de costo por código de evento (EVT-2026-NNN).",
    });
  };

  return (
    <div>
      {globalMode ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.025em" }}>
              Tablero Financiero Consolidado & Sincronización Alegra ERP
            </h1>
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              Control en tiempo real de presupuestos, gastos reales, costo hora equipo, pagos y
              rentabilidad por evento en COP.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <select
              className="select"
              style={{ width: 250 }}
              value={selectedEvFilter}
              onChange={(e) => {
                setSelectedEvFilter(e.target.value);
                if (e.target.value !== "ALL") setExpEventId(e.target.value);
              }}
            >
              <option value="ALL">Todos los eventos ({visibleEvents.length})</option>
              {visibleEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.code} — {ev.name}
                </option>
              ))}
            </select>

            {permissions.canExport ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportAlegraCsv}
              >
                <Download size={14} /> Exportar a Alegra ERP (.csv)
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* KPIs Financieros del Evento / Portafolio */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">
            <span>Ingresos / Valor Contrato</span>
            <span className="pill pill-brand">COP</span>
          </div>
          <div className="kpi-value mono">{formatCop(totalContract)}</div>
          <div className="kpi-meta">
            Presupuesto tope aprobado: <strong className="mono">{formatCop(totalBudget)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Gasto Real Aprobado</span>
            <span
              className={`pill ${
                totalRealExpenses > totalBudget ? "pill-coral" : "pill-blue"
              }`}
            >
              {totalBudget > 0
                ? Math.round((totalRealExpenses / totalBudget) * 100)
                : 0}
              % ejecutado
            </span>
          </div>
          <div className="kpi-value mono">{formatCop(totalRealExpenses)}</div>
          <div className="kpi-meta">
            + Costo horas equipo: <strong className="mono">{formatCop(laborCostCop)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Pagos Realizados vs. Pendientes</span>
            <span className="pill pill-amber">Tesorería</span>
          </div>
          <div className="kpi-value mono">{formatCop(totalPaidNet)}</div>
          <div className="kpi-meta">
            Por girar / programar:{" "}
            <strong className="mono">{formatCop(totalPendingPayments)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Rentabilidad Operativa Est.</span>
            <span
              className={`pill ${
                marginPct >= 25 ? "pill-emerald" : "pill-amber"
              }`}
            >
              {marginPct}% margen
            </span>
          </div>
          <div className="kpi-value mono">{formatCop(grossMarginCop)}</div>
          <div className="kpi-meta">
            {pendingExpenses.length > 0
              ? `${pendingExpenses.length} sobrecosto(s) en revisión de Gerencia`
              : "Sin sobrecostos pendientes"}
          </div>
        </div>
      </div>

      {/* Solicitudes de Autorización de Sobrecostos (Regla 5.3.3 & Automatización #7) */}
      {pendingExpenses.length > 0 ? (
        <div
          className="card card-padded"
          style={{
            marginBottom: 16,
            borderLeft: "4px solid var(--accent-coral)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontWeight: 800,
              marginBottom: 10,
              color: "var(--accent-coral)",
            }}
          >
            <AlertTriangle size={17} />
            <span>
              Regla 5.3.3 · Gastos que superan el presupuesto aprobado (Requieren autorización de
              Gerencia)
            </span>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            {pendingExpenses.map((exp) => {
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
                    padding: "10px 12px",
                    background: "var(--bg-surface-subtle)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <div>
                    <strong>{exp.description}</strong>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {ev?.code} · Rubro: {exp.category} · Fecha:{" "}
                      {formatDateShort(exp.date)} · Monto:{" "}
                      <strong className="mono">{formatCop(exp.amountCop)}</strong>
                    </div>
                  </div>
                  {permissions.canApproveEvents ? (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => decideOverBudgetExpense(exp.id, "Aprobado")}
                      >
                        <CheckCircle2 size={13} /> Autorizar (Gerencia)
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => decideOverBudgetExpense(exp.id, "Rechazado")}
                      >
                        <XCircle size={13} /> Rechazar
                      </button>
                    </div>
                  ) : (
                    <span className="pill pill-amber">Esperando firma Gerencia</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Ejecución por Rubro Presupuestal */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div
          style={{
            padding: "13px 16px",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontWeight: 800, fontSize: 14.5 }}>
            Desglose de Rubros Presupuestales vs. Gasto Real
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            {!globalMode && permissions.canExport ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportAlegraCsv}
              >
                <Download size={13} /> Exportar Alegra (.csv)
              </button>
            ) : null}
            {permissions.canCreateEdit ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowRubroForm((v) => !v)}
              >
                <Plus size={13} /> Nuevo Rubro
              </button>
            ) : null}
          </div>
        </div>

        {showRubroForm ? (
          <form
            onSubmit={handleAddRubroSubmit}
            style={{
              padding: 14,
              borderBottom: "1px solid var(--border-subtle)",
              background: "var(--bg-surface-subtle)",
              display: "grid",
              gridTemplateColumns: "1fr 1.5fr 1fr auto",
              gap: 8,
              alignItems: "end",
            }}
          >
            <div>
              <label className="field-label">Categoría</label>
              <input
                type="text"
                required
                className="input"
                placeholder="Ej. Hospitalidad & Catering"
                value={rubroCat}
                onChange={(e) => setRubroCat(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Concepto</label>
              <input
                type="text"
                required
                className="input"
                placeholder="Detalle del rubro"
                value={rubroConcept}
                onChange={(e) => setRubroConcept(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Presupuesto COP</label>
              <input
                type="number"
                required
                min={1000}
                className="input mono"
                placeholder="25000000"
                value={rubroPlanned}
                onChange={(e) => setRubroPlanned(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Guardar
            </button>
          </form>
        ) : null}

        <div className="table-wrap" style={{ border: "none", borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                {globalMode ? <th>Evento</th> : null}
                <th>Rubro / Categoría</th>
                <th>Detalle</th>
                <th>Presupuesto Aprobado</th>
                <th>Gasto Real</th>
                <th>Disponible</th>
                <th>% Ejecución</th>
              </tr>
            </thead>
            <tbody>
              {scopedBudgets.map((b) => {
                const ev = visibleEvents.find((e) => e.id === b.eventId);
                const spent = approvedExpenses
                  .filter((x) => x.budgetLineId === b.id)
                  .reduce((acc, x) => acc + x.amountCop, 0);
                const available = b.plannedCop - spent;
                const pct =
                  b.plannedCop > 0
                    ? Math.round((spent / b.plannedCop) * 100)
                    : 0;

                return (
                  <tr key={b.id}>
                    {globalMode ? (
                      <td className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                        {ev?.code}
                      </td>
                    ) : null}
                    <td style={{ fontWeight: 700 }}>{b.category}</td>
                    <td style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                      {b.concept}
                    </td>
                    <td className="mono">{formatCop(b.plannedCop)}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>
                      {formatCop(spent)}
                    </td>
                    <td
                      className="mono"
                      style={{
                        color:
                          available < 0
                            ? "var(--accent-coral)"
                            : "var(--accent-emerald)",
                        fontWeight: 700,
                      }}
                    >
                      {formatCop(available)}
                    </td>
                    <td style={{ minWidth: 135 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 11.5,
                          fontWeight: 700,
                          marginBottom: 3,
                        }}
                      >
                        <span>{pct}%</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.min(100, pct)}%`,
                            background:
                              pct > 100
                                ? "var(--accent-coral)"
                                : pct > 85
                                ? "var(--accent-amber)"
                                : "var(--brand-primary)",
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registrar Nuevo Gasto + Libro de Gastos Reales */}
      {permissions.canCreateEdit ? (
        <form
          onSubmit={handleAddExpenseSubmit}
          className="card card-padded"
          style={{ marginBottom: 18 }}
        >
          <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>
            + Registrar Gasto Real en Presupuesto (Regla 5.3.3: valida tope aprobado
            automáticamente)
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: globalMode
                ? "1fr 1.2fr 1.5fr 1fr 130px 120px auto"
                : "1.3fr 1.8fr 1fr 135px 125px auto",
              gap: 8,
              alignItems: "end",
            }}
          >
            {globalMode ? (
              <div>
                <label className="field-label">Evento *</label>
                <select
                  className="select"
                  value={targetFormEvId}
                  onChange={(e) => {
                    setExpEventId(e.target.value);
                    setExpBudgetId("");
                  }}
                >
                  {visibleEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.code}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div>
              <label className="field-label">Rubro Presupuestal *</label>
              <select
                className="select"
                value={expBudgetId || availableBudgetLines[0]?.id || ""}
                onChange={(e) => setExpBudgetId(e.target.value)}
                required
              >
                {availableBudgetLines.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Concepto / Factura *</label>
              <input
                type="text"
                required
                className="input"
                placeholder="Ej. Alquiler consolas extras o transporte artistas"
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Valor COP *</label>
              <input
                type="number"
                required
                min={1000}
                className="input mono"
                placeholder="15000000"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Fecha</label>
              <input
                type="date"
                className="input"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Cuenta Alegra</label>
              <input
                type="text"
                className="input mono"
                value={expAlegra}
                onChange={(e) => setExpAlegra(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Registrar
            </button>
          </div>
        </form>
      ) : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Fecha</th>
              {globalMode ? <th>Evento</th> : null}
              <th>Cuenta Alegra</th>
              <th>Categoría</th>
              <th>Descripción del Gasto</th>
              <th>Monto COP</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {scopedExpenses.map((x) => {
              const ev = visibleEvents.find((e) => e.id === x.eventId);
              return (
                <tr key={x.id}>
                  <td style={{ fontSize: 12 }}>{formatDateShort(x.date)}</td>
                  {globalMode ? (
                    <td className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                      {ev?.code}
                    </td>
                  ) : null}
                  <td className="mono" style={{ fontSize: 11.5 }}>
                    {x.alegraCode}
                  </td>
                  <td>{x.category}</td>
                  <td style={{ fontWeight: 600 }}>{x.description}</td>
                  <td className="mono" style={{ fontWeight: 700 }}>
                    {formatCop(x.amountCop)}
                  </td>
                  <td>
                    <span
                      className={`pill ${
                        x.approvalStatus === "Aprobado"
                          ? "pill-emerald"
                          : x.approvalStatus === "Pendiente Gerencia"
                          ? "pill-amber"
                          : "pill-coral"
                      }`}
                    >
                      {x.approvalStatus}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
