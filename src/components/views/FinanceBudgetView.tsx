"use client";

import React, { useState } from "react";
import { Download, Layers, Lock, Receipt, ShieldAlert } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { downloadCsvFile } from "@/lib/formatters";
import { FinanceKpiStrip } from "./finance/FinanceKpiStrip";
import { BudgetLinesPanel } from "./finance/BudgetLinesPanel";
import { ExpensesLedgerPanel } from "./finance/ExpensesLedgerPanel";
import { OverbudgetApprovalsPanel } from "./finance/OverbudgetApprovalsPanel";

type FinanceTab = "budgets" | "expenses" | "approvals";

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

  const [tab, setTab] = useState<FinanceTab>("budgets");
  const [selectedEvFilter, setSelectedEvFilter] = useState<string>(eventId || "ALL");
  const defaultEvId =
    eventId ||
    (selectedEvFilter !== "ALL" ? selectedEvFilter : visibleEvents[0]?.id || "");
  const [expEventId, setExpEventId] = useState(defaultEvId);

  if (!permissions.canViewCosts) {
    return (
      <div className="card card-padded" style={{ textAlign: "center", padding: 40 }}>
        <Lock size={28} style={{ color: "var(--muted)", marginBottom: 10 }} />
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
          Módulo financiero confidencial
        </h3>
        <p style={{ fontSize: 13, color: "var(--muted)", maxWidth: 440, margin: "0 auto" }}>
          Los presupuestos y costos solo están disponibles para Super Admin, Gerencia,
          Contabilidad y Líder PM.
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
  const approvedExpenses = scopedExpenses.filter((x) => x.approvalStatus === "Aprobado");
  const pendingExpenses = scopedExpenses.filter(
    (x) => x.approvalStatus === "Pendiente Gerencia"
  );
  const scopedPayments = payments.filter((p) => scopeIds.has(p.eventId));

  const laborCostCop = timeEntries
    .filter((tm) => scopeIds.has(tm.eventId))
    .reduce((acc, tm) => {
      const usr = users.find((u) => u.id === tm.userId);
      return acc + tm.hours * (usr?.hourlyRateCop || 0);
    }, 0);

  const totalContract = activeScopeEvents.reduce((a, e) => a + e.contractValueCop, 0);
  const totalBudget = activeScopeEvents.reduce((a, e) => a + e.approvedBudgetCop, 0);
  const totalRealExpenses = approvedExpenses.reduce((a, x) => a + x.amountCop, 0);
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
  const availableBudgetLines = budgetLines.filter((b) => b.eventId === targetFormEvId);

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
    <div className="module-stack">
      {globalMode ? (
        <div className="module-header" style={{ marginBottom: 0 }}>
          <div>
            <h1>Finanzas y Presupuesto</h1>
            <p>Control de rubros, gastos reales y rentabilidad por evento en COP.</p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <select
              className="select"
              style={{ width: 230 }}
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
                <Download size={14} /> Alegra .csv
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <FinanceKpiStrip
        totalContract={totalContract}
        totalBudget={totalBudget}
        totalRealExpenses={totalRealExpenses}
        laborCostCop={laborCostCop}
        totalPaidNet={totalPaidNet}
        totalPendingPayments={totalPendingPayments}
        grossMarginCop={grossMarginCop}
        marginPct={marginPct}
      />

      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="subtabs" role="tablist" aria-label="Submódulos financieros">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "budgets"}
            className={`subtab ${tab === "budgets" ? "active" : ""}`}
            onClick={() => setTab("budgets")}
          >
            <Layers size={14} /> Rubros
            <span className="subtab-count">{scopedBudgets.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "expenses"}
            className={`subtab ${tab === "expenses" ? "active" : ""}`}
            onClick={() => setTab("expenses")}
          >
            <Receipt size={14} /> Gastos
            <span className="subtab-count">{scopedExpenses.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "approvals"}
            className={`subtab ${tab === "approvals" ? "active" : ""}`}
            onClick={() => setTab("approvals")}
          >
            <ShieldAlert size={14} /> Aprobaciones
            {pendingExpenses.length > 0 ? (
              <span className="subtab-count warn">{pendingExpenses.length}</span>
            ) : null}
          </button>
        </div>
      </div>

      {tab === "budgets" ? (
        <BudgetLinesPanel
          scopedBudgets={scopedBudgets}
          approvedExpenses={approvedExpenses}
          visibleEvents={visibleEvents}
          globalMode={globalMode}
          canCreateEdit={permissions.canCreateEdit}
          canExport={permissions.canExport}
          targetFormEvId={targetFormEvId}
          onAddBudgetLine={addBudgetLine}
          onExportCsv={handleExportAlegraCsv}
        />
      ) : null}

      {tab === "expenses" ? (
        <ExpensesLedgerPanel
          scopedExpenses={scopedExpenses}
          visibleEvents={visibleEvents}
          availableBudgetLines={availableBudgetLines}
          globalMode={globalMode}
          canCreateEdit={permissions.canCreateEdit}
          targetFormEvId={targetFormEvId}
          onChangeTargetEvId={setExpEventId}
          onAddExpense={addExpense}
        />
      ) : null}

      {tab === "approvals" ? (
        <OverbudgetApprovalsPanel
          pendingExpenses={pendingExpenses}
          visibleEvents={visibleEvents}
          canApproveEvents={permissions.canApproveEvents}
          onDecide={decideOverBudgetExpense}
        />
      ) : null}
    </div>
  );
}
