"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Plus } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatCompactCop, formatDateShort, getTaskSla } from "@/lib/formatters";

export function DashboardAlertsTab() {
  const {
    visibleEvents,
    visibleTasks,
    expenses,
    notifications,
    permissions,
    setSelectedEventId,
    setActiveSection,
    setSelectedTaskId,
    setIsIntakeModalOpen,
    decideOverBudgetExpense,
    markAllNotificationsRead,
  } = useLineUp();

  const eventIds = new Set(visibleEvents.map((e) => e.id));
  const pendingOverBudgets = expenses.filter(
    (x) => eventIds.has(x.eventId) && x.approvalStatus === "Pendiente Gerencia"
  );
  const overdueTasks = visibleTasks.filter(
    (t) => getTaskSla(t).level === "overdue"
  );

  return (
    <div className="echora-two-col">
      {/* Columna 1: Pendientes Críticos / Decisiones */}
      <section className="card card-padded module-stack" style={{ alignContent: "start" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Pendientes críticos</h2>
          <span className="pill pill-amber">
            {pendingOverBudgets.length + overdueTasks.length} alertas
          </span>
        </div>

        <div className="deck-stack">
          <div className="deck-shadow-2" />
          <div className="deck-shadow-1" />
          <div className="deck-card">
            {permissions.canViewCosts && pendingOverBudgets[0] ? (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span className="pill pill-coral" style={{ fontSize: 10.5 }}>
                    Regla 5.3.3 · Sobrecosto
                  </span>
                  <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>
                    {formatCompactCop(pendingOverBudgets[0].amountCop)}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
                  {pendingOverBudgets[0].description}
                </div>
                {permissions.canApproveEvents ? (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        decideOverBudgetExpense(pendingOverBudgets[0].id, "Aprobado")
                      }
                    >
                      Autorizar Gerencia
                    </button>
                    <button
                      type="button"
                      className="btn btn-subtle btn-sm"
                      onClick={() =>
                        decideOverBudgetExpense(pendingOverBudgets[0].id, "Rechazado")
                      }
                    >
                      Rechazar
                    </button>
                  </div>
                ) : (
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>
                    Esperando firma de Gerencia
                  </span>
                )}
              </>
            ) : overdueTasks[0] ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span className="pill pill-coral" style={{ fontSize: 10.5 }}>
                    SLA {getTaskSla(overdueTasks[0]).label}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>
                    {formatDateShort(overdueTasks[0].dueDate)}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
                  {overdueTasks[0].title}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSelectedTaskId(overdueTasks[0].id)}
                >
                  Resolver ahora
                </button>
              </>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, color: "var(--ink-2)" }}>
                <CheckCircle2 size={18} style={{ color: "var(--good)" }} />
                <span>Todo al día sin sobrecostos ni bloqueos críticos.</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-subtle"
          style={{
            width: "100%",
            border: "1px dashed var(--line-2)",
            background: "var(--card-2)",
          }}
          onClick={() => setIsIntakeModalOpen(true)}
        >
          <Plus size={15} /> Radicar solicitud Intake
        </button>
      </section>

      {/* Columna 2: Notificaciones recientes */}
      <section className="card card-padded module-stack" style={{ alignContent: "start" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Notificaciones</h2>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)" }}
          >
            Marcar leídas
          </button>
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          {notifications.slice(0, 5).map((n) => (
            <div
              key={n.id}
              onClick={() => {
                if (n.eventId) {
                  setSelectedEventId(n.eventId);
                  setActiveSection("event-workspace");
                }
              }}
              className="tt-item"
              style={{ cursor: "pointer" }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 700 }}>{n.title}</span>
                {!n.read ? (
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 99,
                      background: "var(--accent)",
                      flexShrink: 0,
                    }}
                  />
                ) : null}
              </div>
              <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>
                {n.body}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveSection("automations")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 12.5,
            fontWeight: 600,
            color: "var(--accent)",
          }}
        >
          Ver reglas y automatizaciones <ArrowRight size={13} />
        </button>
      </section>
    </div>
  );
}
