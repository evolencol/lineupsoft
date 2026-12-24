"use client";

import React from "react";
import { formatCompactCop, formatCop } from "@/lib/formatters";

export function FinanceKpiStrip({
  totalContract,
  totalBudget,
  totalRealExpenses,
  laborCostCop,
  totalPaidNet,
  totalPendingPayments,
  grossMarginCop,
  marginPct,
}: {
  totalContract: number;
  totalBudget: number;
  totalRealExpenses: number;
  laborCostCop: number;
  totalPaidNet: number;
  totalPendingPayments: number;
  grossMarginCop: number;
  marginPct: number;
}) {
  const execPct =
    totalBudget > 0 ? Math.round((totalRealExpenses / totalBudget) * 100) : 0;

  return (
    <div className="kpi-grid" style={{ marginBottom: 0 }}>
      <div className="kpi-card">
        <div className="kpi-title">
          <span>Valor contrato</span>
          <span className="pill pill-brand">COP</span>
        </div>
        <div className="kpi-value mono">{formatCompactCop(totalContract)}</div>
        <div className="kpi-meta" title={formatCop(totalBudget)}>
          Tope:{" "}
          <strong className="mono" style={{ whiteSpace: "nowrap" }}>
            {formatCompactCop(totalBudget)}
          </strong>
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-title">
          <span>Gasto ejecutado</span>
          <span className={`pill ${totalRealExpenses > totalBudget ? "pill-coral" : "pill-blue"}`}>
            {execPct}%
          </span>
        </div>
        <div className="kpi-value mono">{formatCompactCop(totalRealExpenses)}</div>
        <div className="kpi-meta">
          Equipo:{" "}
          <strong className="mono" style={{ whiteSpace: "nowrap" }}>
            {formatCompactCop(laborCostCop)}
          </strong>
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-title">
          <span>Pagado neto</span>
          <span className="pill pill-amber">Tesorería</span>
        </div>
        <div className="kpi-value mono">{formatCompactCop(totalPaidNet)}</div>
        <div className="kpi-meta">
          Pend.:{" "}
          <strong className="mono" style={{ whiteSpace: "nowrap" }}>
            {formatCompactCop(totalPendingPayments)}
          </strong>
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-title">
          <span>Margen estimado</span>
          <span className={`pill ${marginPct >= 25 ? "pill-emerald" : "pill-amber"}`}>
            {marginPct}%
          </span>
        </div>
        <div className="kpi-value mono">{formatCompactCop(grossMarginCop)}</div>
        <div className="kpi-meta">Rentabilidad operativa</div>
      </div>
    </div>
  );
}
