"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Clock, GanttChart, Play, ShieldAlert } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatCop, formatDateShort, getTaskSla } from "@/lib/formatters";
import { TASK_STATUSES, TaskItem, TaskStatus } from "@/types/lineup";
import { TaskTimelineDiagram, TimelineGroup } from "./timeline/TaskTimelineDiagram";

type MyWorkTab = "pending" | "timeline" | "overdue" | "upcoming" | "completed" | "approvals";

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

  const [tab, setTab] = useState<MyWorkTab>("pending");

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

  const approvalsCount =
    pendingEventApprovals.length +
    pendingExpenseApprovals.length +
    pendingTaskReviews.length +
    pendingTaxReviews.length;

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
          padding: "13px 16px",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div
          style={{ flex: 1, minWidth: 220, cursor: "pointer" }}
          onClick={() => setSelectedTaskId(task.id)}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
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
          </div>
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>{task.title}</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            {formatDateShort(task.dueDate)}
          </span>
          <select
            className="select"
            style={{ width: 132, padding: "5px 8px", fontSize: 12 }}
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
          >
            <Play size={12} /> {task.loggedHours}h
          </button>
        </div>
      </div>
    );
  };

  const activeList =
    tab === "overdue"
      ? overdue
      : tab === "upcoming"
      ? upcoming
      : tab === "completed"
      ? completed
      : [...overdue, ...dueSoon, ...upcoming];

  return (
    <div className="module-stack">
      <div className="module-header" style={{ marginBottom: 0 }}>
        <div>
          <h1>Mi Trabajo · {currentUser.fullName.split(" ")[0]}</h1>
          <p>Bandeja personal organizada por prioridad y aprobaciones.</p>
        </div>
        <span className="pill pill-brand mono">{myLoggedHours.toFixed(1)} h registradas</span>
      </div>

      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="subtabs" role="tablist" aria-label="Bandejas de mi trabajo">
          <button
            type="button"
            className={`subtab ${tab === "pending" ? "active" : ""}`}
            onClick={() => setTab("pending")}
          >
            Activas
            <span className="subtab-count">
              {overdue.length + dueSoon.length + upcoming.length}
            </span>
          </button>
          <button
            type="button"
            className={`subtab ${tab === "timeline" ? "active" : ""}`}
            onClick={() => setTab("timeline")}
          >
            <GanttChart size={13} /> Línea de tiempo
          </button>
          <button
            type="button"
            className={`subtab ${tab === "overdue" ? "active" : ""}`}
            onClick={() => setTab("overdue")}
          >
            <AlertCircle size={13} /> Atrasadas
            {overdue.length > 0 ? (
              <span className="subtab-count warn">{overdue.length}</span>
            ) : null}
          </button>
          <button
            type="button"
            className={`subtab ${tab === "upcoming" ? "active" : ""}`}
            onClick={() => setTab("upcoming")}
          >
            <Clock size={13} /> Próximas
            <span className="subtab-count">{upcoming.length}</span>
          </button>
          <button
            type="button"
            className={`subtab ${tab === "completed" ? "active" : ""}`}
            onClick={() => setTab("completed")}
          >
            <CheckCircle2 size={13} /> Completadas
            <span className="subtab-count">{completed.length}</span>
          </button>
          <button
            type="button"
            className={`subtab ${tab === "approvals" ? "active" : ""}`}
            onClick={() => setTab("approvals")}
          >
            <ShieldAlert size={13} /> Aprobaciones
            {approvalsCount > 0 ? (
              <span className="subtab-count warn">{approvalsCount}</span>
            ) : null}
          </button>
        </div>
      </div>

      {tab === "timeline" ? (
        <TaskTimelineDiagram
          groups={visibleEvents
            .map((ev, idx): TimelineGroup => ({
              id: ev.id,
              label: `${ev.code} · ${ev.name}`,
              color: ["#1f3a4a", "#2b5ea8", "#b47805", "#1f7440"][idx % 4],
              tasks: myTasks.filter((t) => t.eventId === ev.id),
            }))
            .filter((g) => g.tasks.length > 0)}
          title="Cronograma de mis tareas"
          emptyMessage="Aún no tienes tareas asignadas para mostrar en la línea de tiempo."
        />
      ) : tab === "approvals" ? (
        <div className="card card-padded module-stack" style={{ gap: 10 }}>
          {approvalsCount === 0 ? (
            <div className="empty-state-clean">No tienes aprobaciones pendientes.</div>
          ) : (
            <>
              {pendingEventApprovals.map((ev) => (
                <div
                  key={ev.id}
                  className="tt-item"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
                >
                  <span style={{ fontSize: 13.5 }}>
                    <strong>Aprobar evento:</strong> {ev.code} — {ev.name}
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => updateEventStatus(ev.id, "Aprobado")}
                  >
                    Autorizar
                  </button>
                </div>
              ))}
              {pendingExpenseApprovals.map((exp) => (
                <div
                  key={exp.id}
                  className="tt-item"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
                >
                  <span style={{ fontSize: 13.5 }}>
                    <strong>Sobrecosto:</strong> {exp.description} (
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
                  className="tt-item"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
                >
                  <span style={{ fontSize: 13.5 }}>
                    <strong>Revisar entregable:</strong> {tsk.title}
                  </span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedTaskId(tsk.id)}
                    >
                      Ver
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => approveTaskDeliverable(tsk.id)}
                    >
                      Completar
                    </button>
                  </div>
                </div>
              ))}
              {pendingTaxReviews.map((pay) => (
                <div
                  key={pay.id}
                  className="tt-item"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
                >
                  <span style={{ fontSize: 13.5 }}>
                    <strong>Retenciones:</strong> {pay.beneficiaryName} (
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
                    Revisar
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      ) : (
        <div className="card">
          {activeList.length === 0 ? (
            <div className="empty-state-clean">Sin tareas en esta bandeja.</div>
          ) : (
            activeList.map(renderTaskRow)
          )}
        </div>
      )}
    </div>
  );
}
