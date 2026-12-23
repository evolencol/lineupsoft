"use client";

import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Play,
  ShieldAlert,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatCop, formatDateShort, getTaskSla } from "@/lib/formatters";
import { TASK_STATUSES, TaskItem, TaskStatus } from "@/types/lineup";

export function MyWorkView() {
  const {
    currentUser,
    permissions,
    visibleTasks,
    visibleEvents,
    expenses,
    payments,
    timeEntries,
    setSelectedTaskId,
    updateTask,
    startTimer,
    activeTimer,
    updateEventStatus,
    decideOverBudgetExpense,
    approveTaskDeliverable,
    setSelectedEventId,
    setActiveSection,
    setActiveEventTab,
  } = useLineUp();

  if (!currentUser) return null;

  const myTasks = visibleTasks.filter((t) =>
    t.assigneeIds.includes(currentUser.id)
  );

  const overdue = myTasks.filter((t) => getTaskSla(t).level === "overdue");
  const dueSoon = myTasks.filter((t) => getTaskSla(t).level === "warning");
  const upcoming = myTasks.filter((t) => getTaskSla(t).level === "ok");
  const completed = myTasks.filter(
    (t) => t.status === "Completada" || t.status === "Cancelada"
  );

  const myLoggedHours = timeEntries
    .filter((tm) => tm.userId === currentUser.id)
    .reduce((acc, tm) => acc + tm.hours, 0);

  // Bandeja de aprobaciones según rol
  const pendingEventApprovals = permissions.canApproveEvents
    ? visibleEvents.filter((e) => e.status === "En evaluación")
    : [];
  const pendingExpenseApprovals = permissions.canApproveEvents
    ? expenses.filter((x) => x.approvalStatus === "Pendiente Gerencia")
    : [];
  const pendingTaskReviews = ["super_admin", "gerencia", "lider_pm"].includes(
    currentUser.role
  )
    ? visibleTasks.filter((t) => t.status === "En revisión")
    : [];
  const pendingTaxReviews = permissions.canReviewTaxes
    ? payments.filter((p) => !p.taxReviewed)
    : [];

  const renderTaskRow = (task: TaskItem) => {
    const ev = visibleEvents.find((e) => e.id === task.eventId);
    const sla = getTaskSla(task);
    const isRunning = activeTimer?.taskId === task.id;

    return (
      <div
        key={task.id}
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          padding: "11px 14px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{ flex: 1, minWidth: 240, cursor: "pointer" }}
          onClick={() => setSelectedTaskId(task.id)}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
            <span className="pill pill-slate mono" style={{ fontSize: 10.5 }}>
              {ev?.code}
            </span>
            <span
              className={`pill ${
                sla.level === "overdue"
                  ? "pill-coral"
                  : sla.level === "warning"
                  ? "pill-amber"
                  : sla.level === "done"
                  ? "pill-emerald"
                  : "pill-blue"
              }`}
            >
              {sla.label}
            </span>
            <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
              {task.folderCategory}
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>{task.title}</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            Entrega: <strong>{formatDateShort(task.dueDate)}</strong>
          </span>

          <select
            className="select"
            style={{ width: 138, padding: "5px 8px", fontSize: 12 }}
            value={task.status}
            onChange={(e) =>
              updateTask(task.id, { status: e.target.value as TaskStatus })
            }
          >
            {TASK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`btn btn-sm ${isRunning ? "btn-danger" : "btn-subtle"}`}
            onClick={() => startTimer(task.id)}
            title="Iniciar cronómetro en esta tarea"
          >
            <Play size={12} /> {task.loggedHours}h
          </button>
        </div>
      </div>
    );
  };

  return (
    <div>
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
            Mi Trabajo · {currentUser.fullName}
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            Bandeja personal unificada con tus entregas urgentes, vencidas, próximas y
            aprobaciones asignadas.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <span className="pill pill-coral">
            <AlertCircle size={13} /> {overdue.length} atrasadas
          </span>
          <span className="pill pill-amber">
            <Clock size={13} /> {dueSoon.length} vencen pronto
          </span>
          <span className="pill pill-brand mono">
            {myLoggedHours.toFixed(1)} h registradas
          </span>
        </div>
      </div>

      {/* Bandeja de Aprobaciones y Revisiones por Rol */}
      {pendingEventApprovals.length +
        pendingExpenseApprovals.length +
        pendingTaskReviews.length +
        pendingTaxReviews.length >
      0 ? (
        <div
          className="card"
          style={{
            marginBottom: 18,
            borderLeft: "4px solid var(--brand-primary)",
          }}
        >
          <div
            style={{
              padding: "12px 16px",
              borderBottom: "1px solid var(--border-subtle)",
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <ShieldAlert size={16} style={{ color: "var(--brand-primary)" }} />
            <span>Mis Decisiones y Revisiones Pendientes</span>
          </div>

          <div style={{ padding: "10px 16px", display: "grid", gap: 8 }}>
            {pendingEventApprovals.map((ev) => (
              <div
                key={ev.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 13 }}>
                  <strong>[Aprobar Evento]</strong> {ev.code} — {ev.name}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => updateEventStatus(ev.id, "Aprobado")}
                >
                  Autorizar Evento
                </button>
              </div>
            ))}

            {pendingExpenseApprovals.map((exp) => (
              <div
                key={exp.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 13 }}>
                  <strong>[Autorizar Sobrecosto]</strong> {exp.description} (
                  <span className="mono">{formatCop(exp.amountCop)}</span>)
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => decideOverBudgetExpense(exp.id, "Aprobado")}
                  >
                    Aprobar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => decideOverBudgetExpense(exp.id, "Rechazado")}
                  >
                    Rechazar
                  </button>
                </div>
              </div>
            ))}

            {pendingTaskReviews.map((tsk) => (
              <div
                key={tsk.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 13 }}>
                  <strong>[Firmar Entregable]</strong> {tsk.title}
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedTaskId(tsk.id)}
                  >
                    Inspeccionar
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => approveTaskDeliverable(tsk.id)}
                  >
                    <CheckCircle2 size={13} /> Firmar y Completar
                  </button>
                </div>
              </div>
            ))}

            {pendingTaxReviews.map((pay) => (
              <div
                key={pay.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 13 }}>
                  <strong>[Revisión Retenciones]</strong> Pago a {pay.beneficiaryName} (
                  <span className="mono">{formatCop(pay.grossAmountCop)}</span>)
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSelectedEventId(pay.eventId);
                    setActiveSection("event-workspace");
                    setActiveEventTab("vendors");
                  }}
                >
                  Ir a Soportes & Retenciones
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Secciones de Tareas */}
      {[
        {
          title: "1. Vencidas / Atrasadas (Prioridad Máxima)",
          items: overdue,
          accent: "var(--accent-coral)",
        },
        {
          title: "2. Para Hoy y Próximos 3 Días",
          items: dueSoon,
          accent: "var(--accent-amber)",
        },
        {
          title: "3. Próximas Entregas Programadas",
          items: upcoming,
          accent: "var(--accent-blue)",
        },
        {
          title: "4. Completadas",
          items: completed,
          accent: "var(--accent-emerald)",
        },
      ].map((group) => (
        <div key={group.title} className="card" style={{ marginBottom: 14 }}>
          <div
            style={{
              padding: "11px 16px",
              borderBottom: "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderLeft: `4px solid ${group.accent}`,
            }}
          >
            <span style={{ fontWeight: 800, fontSize: 13.5 }}>{group.title}</span>
            <span className="pill pill-slate">{group.items.length}</span>
          </div>
          {group.items.length === 0 ? (
            <div style={{ padding: "14px 16px", fontSize: 12.5, color: "var(--text-muted)" }}>
              Sin tareas en esta bandeja.
            </div>
          ) : (
            group.items.map(renderTaskRow)
          )}
        </div>
      ))}
    </div>
  );
}
