"use client";

import React, { useState } from "react";
import { Download, Plus, X } from "lucide-react";
import { formatCop } from "@/lib/formatters";
import { BudgetLine, EventProject, ExpenseRecord } from "@/types/lineup";

export function BudgetLinesPanel({
  scopedBudgets,
  approvedExpenses,
  visibleEvents,
  globalMode,
  canCreateEdit,
  canExport,
  targetFormEvId,
  onAddBudgetLine,
  onExportCsv,
}: {
  scopedBudgets: BudgetLine[];
  approvedExpenses: ExpenseRecord[];
  visibleEvents: EventProject[];
  globalMode: boolean;
  canCreateEdit: boolean;
  canExport: boolean;
  targetFormEvId: string;
  onAddBudgetLine: (payload: {
    eventId: string;
    category: string;
    concept: string;
    plannedCop: number;
  }) => void;
  onExportCsv: () => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("");
  const [concept, setConcept] = useState("");
  const [planned, setPlanned] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddBudgetLine({
      eventId: targetFormEvId,
      category,
      concept,
      plannedCop: Number(planned) || 0,
    });
    setCategory("");
    setConcept("");
    setPlanned("");
    setShowForm(false);
  };

  return (
    <div className="card">
      <div
        style={{
          padding: "14px 18px",
          borderBottom: "1px solid var(--line)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 15 }}>
          Rubros presupuestales ({scopedBudgets.length})
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          {!globalMode && canExport ? (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onExportCsv}>
              <Download size={13} /> Alegra .csv
            </button>
          ) : null}
          {canCreateEdit ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? <X size={13} /> : <Plus size={13} />}
              {showForm ? "Cerrar" : "Nuevo rubro"}
            </button>
          ) : null}
        </div>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="form-grid-budget-line"
          style={{
            padding: 16,
            borderBottom: "1px solid var(--line)",
            background: "var(--card-2)",
          }}
        >
          <div>
            <label className="field-label">Categoría</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Ej. Hospitalidad & Catering"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Concepto</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Detalle del rubro"
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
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
              value={planned}
              onChange={(e) => setPlanned(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Guardar
          </button>
        </form>
      ) : null}

      <div className="table-wrap" style={{ border: "none", borderRadius: 0, boxShadow: "none" }}>
        <table className="data-table">
          <thead>
            <tr>
              {globalMode ? <th>Evento</th> : null}
              <th>Rubro</th>
              <th>Aprobado</th>
              <th>Ejecutado</th>
              <th>Disponible</th>
              <th>Avance</th>
            </tr>
          </thead>
          <tbody>
            {scopedBudgets.length === 0 ? (
              <tr>
                <td colSpan={globalMode ? 6 : 5} className="empty-state-clean">
                  No hay rubros registrados para este alcance.
                </td>
              </tr>
            ) : (
              scopedBudgets.map((b) => {
                const ev = visibleEvents.find((e) => e.id === b.eventId);
                const spent = approvedExpenses
                  .filter((x) => x.budgetLineId === b.id)
                  .reduce((acc, x) => acc + x.amountCop, 0);
                const available = b.plannedCop - spent;
                const pct =
                  b.plannedCop > 0 ? Math.round((spent / b.plannedCop) * 100) : 0;

                return (
                  <tr key={b.id}>
                    {globalMode ? (
                      <td className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                        {ev?.code}
                      </td>
                    ) : null}
                    <td>
                      <div style={{ fontWeight: 700 }}>{b.category}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{b.concept}</div>
                    </td>
                    <td className="mono">{formatCop(b.plannedCop)}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>
                      {formatCop(spent)}
                    </td>
                    <td
                      className="mono"
                      style={{
                        color: available < 0 ? "var(--bad)" : "var(--good)",
                        fontWeight: 700,
                      }}
                    >
                      {formatCop(available)}
                    </td>
                    <td style={{ minWidth: 120 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                        {pct}%
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.min(100, pct)}%`,
                            background:
                              pct > 100
                                ? "var(--bad)"
                                : pct > 85
                                ? "var(--warn)"
                                : "var(--accent)",
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
