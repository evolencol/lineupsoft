"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { formatCop, formatDateShort } from "@/lib/formatters";
import { EventProject, ExpenseRecord } from "@/types/lineup";

export function OverbudgetApprovalsPanel({
  pendingExpenses,
  visibleEvents,
  canApproveEvents,
  onDecide,
}: {
  pendingExpenses: ExpenseRecord[];
  visibleEvents: EventProject[];
  canApproveEvents: boolean;
  onDecide: (id: string, decision: "Aprobado" | "Rechazado") => void;
}) {
  if (pendingExpenses.length === 0) {
    return (
      <div className="card card-padded empty-state-clean">
        <CheckCircle2
          size={24}
          style={{ color: "var(--good)", marginBottom: 8, display: "inline-block" }}
        />
        <div style={{ fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
          Sin sobrecostos pendientes de autorización
        </div>
        <div>Todos los gastos registrados están dentro del presupuesto aprobado.</div>
      </div>
    );
  }

  return (
    <div className="card card-padded module-stack">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontWeight: 700,
          color: "var(--bad)",
        }}
      >
        <AlertTriangle size={17} />
        <span>Regla 5.3.3 · Sobrecostos esperando firma de Gerencia</span>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {pendingExpenses.map((exp) => {
          const ev = visibleEvents.find((e) => e.id === exp.eventId);
          return (
            <div
              key={exp.id}
              className="tt-item"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{exp.description}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>
                  {ev?.code} · {exp.category} · {formatDateShort(exp.date)} ·{" "}
                  <strong className="mono" style={{ color: "var(--ink)" }}>
                    {formatCop(exp.amountCop)}
                  </strong>
                </div>
              </div>

              {canApproveEvents ? (
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onDecide(exp.id, "Aprobado")}
                  >
                    <CheckCircle2 size={13} /> Autorizar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDecide(exp.id, "Rechazado")}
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
  );
}
