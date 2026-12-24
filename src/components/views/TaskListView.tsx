"use client";

import React, { useState } from "react";
import { CheckSquare, MessageSquare, Paperclip, Play, Plus } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatDateShort, getTaskSla } from "@/lib/formatters";
import {
  EVENT_FOLDER_CATEGORIES,
  EventPhase,
  FolderCategory,
  PRIORITY_LEVELS,
  PriorityLevel,
  TASK_STATUSES,
  TaskItem,
  TaskStatus,
} from "@/types/lineup";

function getStatusBgClass(status: TaskStatus): string {
  switch (status) {
    case "En proceso":
      return "status-bg-proceso";
    case "Bloqueada":
      return "status-bg-bloqueada";
    case "En revisión":
      return "status-bg-revision";
    case "Completada":
      return "status-bg-completada";
    case "Cancelada":
      return "status-bg-cancelada";
    default:
      return "status-bg-pendiente";
  }
}

export function TaskListView({
  eventId,
  tasks,
  phases,
}: {
  eventId: string;
  tasks: TaskItem[];
  phases: EventPhase[];
}) {
  const {
    users,
    comments,
    permissions,
    selectedFolderFilter,
    setSelectedFolderFilter,
    createTask,
    updateTask,
    setSelectedTaskId,
    startTimer,
  } = useLineUp();

  const [groupBy, setGroupBy] = useState<"phase" | "status" | "priority" | "assignee">(
    "phase"
  );
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickAssignee, setQuickAssignee] = useState(users[2]?.id || users[0]?.id || "");
  const [quickDueDate, setQuickDueDate] = useState("2026-12-30");
  const [quickPriority, setQuickPriority] = useState<PriorityLevel>("Alta");
  const [quickFolder, setQuickFolder] = useState<FolderCategory>(
    "Planeación y producción"
  );
  const [quickPhaseId, setQuickPhaseId] = useState(phases[0]?.id || "");

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPhase = quickPhaseId || phases[0]?.id || "ph-default";
    const created = createTask({
      eventId,
      phaseId: targetPhase,
      folderCategory: quickFolder,
      title: quickTitle,
      description: "",
      priority: quickPriority,
      assigneeIds: quickAssignee ? [quickAssignee] : [],
      dueDate: quickDueDate,
    });
    if (created) {
      setQuickTitle("");
      setShowQuickAdd(false);
    }
  };

  // Agrupación dinámica estilo ClickUp / Monday
  const groups: Array<{ id: string; label: string; color: string; items: TaskItem[] }> =
    [];

  if (groupBy === "phase") {
    for (const ph of phases) {
      groups.push({
        id: ph.id,
        label: ph.name,
        color: ph.color,
        items: tasks.filter((t) => t.phaseId === ph.id),
      });
    }
    const orphan = tasks.filter((t) => !phases.some((p) => p.id === t.phaseId));
    if (orphan.length > 0) {
      groups.push({
        id: "other",
        label: "Otras tareas del evento",
        color: "#64748b",
        items: orphan,
      });
    }
  } else if (groupBy === "status") {
    for (const st of TASK_STATUSES) {
      groups.push({
        id: st,
        label: st,
        color:
          st === "Completada"
            ? "#059669"
            : st === "Bloqueada"
            ? "#e11d48"
            : st === "En revisión"
            ? "#d97706"
            : "#0284c7",
        items: tasks.filter((t) => t.status === st),
      });
    }
  } else if (groupBy === "priority") {
    for (const pr of ["Urgente", "Alta", "Media", "Baja"] as PriorityLevel[]) {
      groups.push({
        id: pr,
        label: `Prioridad ${pr}`,
        color: pr === "Urgente" ? "#e11d48" : pr === "Alta" ? "#d97706" : "#0284c7",
        items: tasks.filter((t) => t.priority === pr),
      });
    }
  } else {
    for (const u of users.filter((usr) => usr.role !== "proveedor")) {
      const uTasks = tasks.filter((t) => t.assigneeIds.includes(u.id));
      if (uTasks.length > 0) {
        groups.push({
          id: u.id,
          label: `${u.fullName} (${u.jobTitle})`,
          color: u.avatarColor,
          items: uTasks,
        });
      }
    }
  }

  return (
    <div>
      {/* Toolbar limpia con agrupación, filtro de carpeta y botón desplegable */}
      <div className="module-toolbar">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <select
            className="select"
            style={{ width: 170, padding: "6px 10px", fontSize: 12.5 }}
            value={groupBy}
            onChange={(e) =>
              setGroupBy(e.target.value as "phase" | "status" | "priority" | "assignee")
            }
            aria-label="Agrupar por"
          >
            <option value="phase">Agrupar: Etapa</option>
            <option value="status">Agrupar: Estado</option>
            <option value="assignee">Agrupar: Responsable</option>
            <option value="priority">Agrupar: Prioridad</option>
          </select>

          <select
            className="select"
            style={{ width: 205, padding: "6px 10px", fontSize: 12.5 }}
            value={selectedFolderFilter}
            onChange={(e) =>
              setSelectedFolderFilter(e.target.value as FolderCategory | "Todas")
            }
            aria-label="Filtrar carpeta"
          >
            <option value="Todas">Todas las carpetas</option>
            {EVENT_FOLDER_CATEGORIES.map((fc) => (
              <option key={fc} value={fc}>
                {fc}
              </option>
            ))}
          </select>
        </div>

        {permissions.canCreateEdit ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowQuickAdd((v) => !v)}
          >
            <Plus size={14} /> {showQuickAdd ? "Cerrar" : "Nueva tarea"}
          </button>
        ) : null}
      </div>

      {permissions.canCreateEdit && showQuickAdd ? (
        <form
          onSubmit={handleQuickAdd}
          className="card form-grid-quick-task"
          style={{
            padding: 14,
            marginBottom: 16,
          }}
        >
          <input
            type="text"
            className="input"
            placeholder="Título de la nueva tarea..."
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            required
          />
          <select
            className="select"
            value={quickPhaseId || phases[0]?.id || ""}
            onChange={(e) => setQuickPhaseId(e.target.value)}
          >
            {phases.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={quickFolder}
            onChange={(e) => setQuickFolder(e.target.value as FolderCategory)}
          >
            {EVENT_FOLDER_CATEGORIES.map((fc) => (
              <option key={fc} value={fc}>
                {fc}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={quickAssignee}
            onChange={(e) => setQuickAssignee(e.target.value)}
            required
          >
            <option value="">Responsable *</option>
            {users
              .filter((u) => u.role !== "proveedor")
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName}
                </option>
              ))}
          </select>
          <select
            className="select"
            value={quickPriority}
            onChange={(e) => setQuickPriority(e.target.value as PriorityLevel)}
          >
            {PRIORITY_LEVELS.map((pr) => (
              <option key={pr} value={pr}>
                {pr}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="input"
            value={quickDueDate}
            onChange={(e) => setQuickDueDate(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> Crear
          </button>
        </form>
      ) : null}

      {/* Grupos estilo Monday.com */}
      <div style={{ display: "grid", gap: 16 }}>
        {groups.map((grp) => (
          <div key={grp.id} className="table-wrap">
            <div
              style={{
                padding: "10px 14px",
                borderBottom: "1px solid var(--border-subtle)",
                borderLeft: `5px solid ${grp.color}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "var(--bg-surface)",
              }}
            >
              <span style={{ fontWeight: 800, fontSize: 13.5, color: grp.color }}>
                {grp.label}
              </span>
              <span className="pill pill-slate">{grp.items.length} tareas</span>
            </div>

            {grp.items.length === 0 ? (
              <div style={{ padding: "12px 16px", fontSize: 12.5, color: "var(--text-muted)" }}>
                Sin tareas registradas en este grupo.
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: "33%" }}>Tarea / Subtareas</th>
                    <th>Carpeta (Nivel 3)</th>
                    <th>Responsables</th>
                    <th>Estado</th>
                    <th>Prioridad</th>
                    <th>Entrega & SLA</th>
                    <th>Tiempo</th>
                  </tr>
                </thead>
                <tbody>
                  {grp.items.map((t) => {
                    const sla = getTaskSla(t);
                    const doneSubs = t.subtasks.filter((s) => s.completed).length;
                    const taskComments = comments.filter(
                      (c) => c.taskId === t.id
                    ).length;

                    return (
                      <tr key={t.id}>
                        <td>
                          <button
                            type="button"
                            onClick={() => setSelectedTaskId(t.id)}
                            style={{
                              textAlign: "left",
                              fontWeight: 700,
                              fontSize: 13.5,
                              color: "var(--text-primary)",
                            }}
                          >
                            {t.title}
                          </button>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              marginTop: 4,
                              fontSize: 11.5,
                              color: "var(--text-muted)",
                            }}
                          >
                            {t.subtasks.length > 0 ? (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                                <CheckSquare size={12} /> {doneSubs}/{t.subtasks.length}
                              </span>
                            ) : null}
                            {t.attachments.length > 0 ? (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                                <Paperclip size={12} /> {t.attachments.length}
                              </span>
                            ) : null}
                            {taskComments > 0 ? (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                                <MessageSquare size={12} /> {taskComments}
                              </span>
                            ) : null}
                            {t.recurrence !== "Ninguna" ? (
                              <span className="pill pill-brand" style={{ fontSize: 10 }}>
                                ↻ {t.recurrence}
                              </span>
                            ) : null}
                          </div>
                        </td>

                        <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                          {t.folderCategory}
                        </td>

                        <td>
                          <div className="avatar-stack">
                            {t.assigneeIds.map((uid) => {
                              const usr = users.find((u) => u.id === uid);
                              if (!usr) return null;
                              return (
                                <span
                                  key={uid}
                                  className="avatar"
                                  style={{ background: usr.avatarColor }}
                                  title={usr.fullName}
                                >
                                  {usr.initials}
                                </span>
                              );
                            })}
                          </div>
                        </td>

                        <td style={{ width: 142 }}>
                          <select
                            className={`monday-status-select ${getStatusBgClass(
                              t.status
                            )}`}
                            value={t.status}
                            disabled={!permissions.canCreateEdit}
                            onChange={(e) =>
                              updateTask(t.id, {
                                status: e.target.value as TaskStatus,
                              })
                            }
                          >
                            {TASK_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                style={{ color: "#111", background: "#fff" }}
                              >
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <select
                            className="select"
                            style={{ padding: "4px 8px", fontSize: 12, width: 105 }}
                            value={t.priority}
                            disabled={!permissions.canCreateEdit}
                            onChange={(e) =>
                              updateTask(t.id, {
                                priority: e.target.value as PriorityLevel,
                              })
                            }
                          >
                            {PRIORITY_LEVELS.map((pr) => (
                              <option key={pr} value={pr}>
                                {pr}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <div style={{ fontSize: 12, fontWeight: 600 }}>
                            {formatDateShort(t.dueDate)}
                          </div>
                          <span
                            className={`pill ${
                              sla.level === "overdue"
                                ? "pill-coral"
                                : sla.level === "warning"
                                ? "pill-amber"
                                : sla.level === "done"
                                ? "pill-emerald"
                                : "pill-slate"
                            }`}
                            style={{ fontSize: 10.5, marginTop: 2 }}
                          >
                            {sla.label}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="btn btn-subtle btn-sm mono"
                            onClick={() => startTimer(t.id)}
                          >
                            <Play size={11} /> {t.loggedHours}/{t.estimatedHours}h
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
