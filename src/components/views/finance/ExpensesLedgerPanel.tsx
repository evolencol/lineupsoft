"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { formatCop, formatDateShort } from "@/lib/formatters";
import { BudgetLine, EventProject, ExpenseRecord } from "@/types/lineup";

export function ExpensesLedgerPanel({
  scopedExpenses,
  visibleEvents,
  availableBudgetLines,
  globalMode,
  canCreateEdit,
  targetFormEvId,
  onChangeTargetEvId,
  onAddExpense,
}: {
  scopedExpenses: ExpenseRecord[];
  visibleEvents: EventProject[];
  availableBudgetLines: BudgetLine[];
  globalMode: boolean;
  canCreateEdit: boolean;
  targetFormEvId: string;
  onChangeTargetEvId: (id: string) => void;
  onAddExpense: (payload: {
    eventId: string;
    budgetLineId: string;
    description: string;
    amountCop: number;
    date: string;
    alegraCode: string;
  }) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [budgetId, setBudgetId] = useState("");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("2026-12-23");
  const [alegra, setAlegra] = useState("5135-EVT-01");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenLineId = budgetId || availableBudgetLines[0]?.id || "";
    onAddExpense({
      eventId: targetFormEvId,
      budgetLineId: chosenLineId,
      description: desc,
      amountCop: Number(amount) || 0,
      date,
      alegraCode: alegra,
    });
    setDesc("");
    setAmount("");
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
          Libro de gastos ({scopedExpenses.length})
        </span>

        {canCreateEdit ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? <X size={13} /> : <Plus size={13} />}
            {showForm ? "Cerrar" : "Registrar gasto"}
          </button>
        ) : null}
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="form-grid-expense"
          style={{
            padding: 16,
            borderBottom: "1px solid var(--line)",
            background: "var(--card-2)",
          }}
        >
          {globalMode ? (
            <div>
              <label className="field-label">Evento *</label>
              <select
                className="select"
                value={targetFormEvId}
                onChange={(e) => {
                  onChangeTargetEvId(e.target.value);
                  setBudgetId("");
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
            <label className="field-label">Rubro *</label>
            <select
              className="select"
              value={budgetId || availableBudgetLines[0]?.id || ""}
              onChange={(e) => setBudgetId(e.target.value)}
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
              placeholder="Ej. Alquiler consolas extras"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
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
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label">Fecha</label>
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label">Cuenta Alegra</label>
            <input
              type="text"
              className="input mono"
              value={alegra}
              onChange={(e) => setAlegra(e.target.value)}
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
              <th>Fecha</th>
              {globalMode ? <th>Evento</th> : null}
              <th>Concepto</th>
              <th>Cuenta</th>
              <th>Monto COP</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {scopedExpenses.length === 0 ? (
              <tr>
                <td colSpan={globalMode ? 6 : 5} className="empty-state-clean">
                  Sin gastos registrados en este alcance.
                </td>
              </tr>
            ) : (
              scopedExpenses.map((x) => {
                const ev = visibleEvents.find((e) => e.id === x.eventId);
                return (
                  <tr key={x.id}>
                    <td style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                      {formatDateShort(x.date)}
                    </td>
                    {globalMode ? (
                      <td className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                        {ev?.code}
                      </td>
                    ) : null}
                    <td>
                      <div style={{ fontWeight: 650 }}>{x.description}</div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{x.category}</div>
                    </td>
                    <td className="mono" style={{ fontSize: 11.5 }}>
                      {x.alegraCode}
                    </td>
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
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
