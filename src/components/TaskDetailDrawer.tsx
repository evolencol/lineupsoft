"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Paperclip,
  Play,
  Plus,
  Send,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatDateShort, getTaskSla } from "@/lib/formatters";
import {
  PRIORITY_LEVELS,
  PriorityLevel,
  RecurrenceType,
  TASK_STATUSES,
  TaskStatus,
} from "@/types/lineup";

export function TaskDetailDrawer() {
  const {
    selectedTaskId,
    setSelectedTaskId,
    tasks,
    events,
    users,
    comments,
    timeEntries,
    activityLogs,
    customFields,
    permissions,
    currentUser,
    updateTask,
    deleteTask,
    toggleSubtask,
    addSubtask,
    approveTaskDeliverable,
    addTaskAttachment,
    addComment,
    updateTaskCustomValue,
    activeTimer,
    startTimer,
    stopTimerAndLog,
    addManualTimeEntry,
  } = useLineUp();

  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [commentText, setCommentText] = useState("");
  const [manualHours, setManualHours] = useState("1.5");
  const [manualNote, setManualNote] = useState("");

  useEffect(() => {
    if (!selectedTaskId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedTaskId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedTaskId, setSelectedTaskId]);

  if (!selectedTaskId) return null;
  const task = tasks.find((t) => t.id === selectedTaskId);
  if (!task) return null;

  const ev = events.find((e) => e.id === task.eventId);
  const sla = getTaskSla(task);
  const taskComments = comments.filter((c) => c.taskId === task.id);
  const taskTimeLogs = timeEntries.filter((tm) => tm.taskId === task.id);
  const taskAuditLogs = activityLogs.filter((l) => l.taskId === task.id);
  const isTimerHere = activeTimer?.taskId === task.id;
  const approver = task.approvedById
    ? users.find((u) => u.id === task.approvedById)
    : undefined;

  const doneSubs = task.subtasks.filter((s) => s.completed).length;
  const subPct =
    task.subtasks.length > 0
      ? Math.round((doneSubs / task.subtasks.length) * 100)
      : 0;

  const toggleAssignee = (uid: string) => {
    const exists = task.assigneeIds.includes(uid);
    const next = exists
      ? task.assigneeIds.filter((id) => id !== uid)
      : [...task.assigneeIds, uid];
    updateTask(task.id, { assigneeIds: next }, "Asignados");
  };

  return (
    <div className="drawer-backdrop" onClick={() => setSelectedTaskId(null)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={task.title}
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 6,
              minWidth: 0,
              flex: 1,
            }}
          >
            <span className="pill pill-brand mono">{ev?.code}</span>
            <span className="pill pill-slate">{task.folderCategory}</span>
            <span
              className={`pill ${
                sla.level === "overdue"
                  ? "pill-coral"
                  : sla.level === "warning"
                  ? "pill-amber"
                  : "pill-emerald"
              }`}
            >
              {sla.label}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            {permissions.canDelete ? (
              <button
                type="button"
                className="icon-btn"
                title="Eliminar tarea"
                onClick={() => deleteTask(task.id)}
              >
                <Trash2 size={15} />
              </button>
            ) : null}
            <button
              type="button"
              className="icon-btn"
              aria-label="Cerrar"
              onClick={() => setSelectedTaskId(null)}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="drawer-body" style={{ display: "grid", gap: 18 }}>
          {/* Título y Descripción Enriquecida */}
          <div>
            <input
              type="text"
              className="input"
              style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}
              value={task.title}
              disabled={!permissions.canCreateEdit}
              onChange={(e) => updateTask(task.id, { title: e.target.value })}
            />
            <textarea
              className="textarea"
              placeholder="Descripción detallada de la actividad, especificaciones técnicas o notas..."
              value={task.description}
              disabled={!permissions.canCreateEdit}
              onChange={(e) =>
                updateTask(task.id, { description: e.target.value })
              }
            />
          </div>

          {/* Flujo de Aprobación / Firma Digital de Entregables (Sección 4.B) */}
          {task.requiresApproval || task.status === "En revisión" || approver ? (
            <div
              style={{
                padding: 12,
                borderRadius: "var(--radius-sm)",
                background: approver
                  ? "var(--accent-emerald-soft)"
                  : "var(--accent-amber-soft)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>
                  {approver
                    ? `Entregable firmado por ${approver.fullName} (${formatDateShort(
                        task.approvedAt
                      )})`
                    : "Esta tarea requiere flujo de aprobación / firma de entregable"}
                </div>
                <div style={{ fontSize: 11.5, opacity: 0.85 }}>
                  Trazabilidad auditable de cambios de alcance, artes o riders técnicos.
                </div>
              </div>

              {!approver &&
              currentUser &&
              ["super_admin", "gerencia", "lider_pm"].includes(
                currentUser.role
              ) ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => approveTaskDeliverable(task.id)}
                >
                  <CheckCircle2 size={14} /> Firmar y Aprobar
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Campos estándar obligatorios (Sección 3.3 & Regla 5.3.2) */}
          <div className="modal-grid-2">
            <div>
              <label className="field-label">Estado</label>
              <select
                className="select"
                value={task.status}
                disabled={!permissions.canCreateEdit}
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
            </div>

            <div>
              <label className="field-label">Prioridad</label>
              <select
                className="select"
                value={task.priority}
                disabled={!permissions.canCreateEdit}
                onChange={(e) =>
                  updateTask(task.id, {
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
            </div>

            <div>
              <label className="field-label">Fecha Inicio</label>
              <input
                type="date"
                className="input"
                value={task.startDate}
                disabled={!permissions.canCreateEdit}
                onChange={(e) =>
                  updateTask(task.id, { startDate: e.target.value })
                }
              />
            </div>

            <div>
              <label className="field-label">Fecha Vencimiento * (Regla 5.3.2)</label>
              <input
                type="date"
                className="input"
                value={task.dueDate}
                disabled={!permissions.canCreateEdit}
                onChange={(e) =>
                  updateTask(task.id, { dueDate: e.target.value })
                }
              />
            </div>

            <div>
              <label className="field-label">Recurrencia Automática</label>
              <select
                className="select"
                value={task.recurrence}
                disabled={!permissions.canCreateEdit}
                onChange={(e) =>
                  updateTask(task.id, {
                    recurrence: e.target.value as RecurrenceType,
                  })
                }
              >
                {(["Ninguna", "Diaria", "Semanal", "Mensual"] as const).map(
                  (rec) => (
                    <option key={rec} value={rec}>
                      {rec}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="field-label">Horas Estimadas</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                className="input mono"
                value={task.estimatedHours}
                disabled={!permissions.canCreateEdit}
                onChange={(e) =>
                  updateTask(task.id, {
                    estimatedHours: Number(e.target.value) || 1,
                  })
                }
              />
            </div>
          </div>

          {/* Múltiples Asignados (Sección 3.3) */}
          <div>
            <label className="field-label">
              Responsables Asignados * (Uno o múltiples · Regla 5.3.2)
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {users
                .filter((u) => u.role !== "proveedor")
                .map((u) => {
                  const selected = task.assigneeIds.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      disabled={!permissions.canCreateEdit}
                      onClick={() => toggleAssignee(u.id)}
                      className={`btn btn-sm ${
                        selected ? "btn-primary" : "btn-secondary"
                      }`}
                      style={{ padding: "4px 9px", fontSize: 12 }}
                    >
                      {u.fullName}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Campos Personalizados Dinámicos */}
          {customFields.length > 0 ? (
            <div
              style={{
                padding: 12,
                borderRadius: "var(--radius-sm)",
                background: "var(--bg-surface-subtle)",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: 10,
              }}
            >
              {customFields.map((cf) => (
                <div key={cf.id}>
                  <label className="field-label">✦ {cf.name}</label>
                  {cf.type === "checkbox" ? (
                    <input
                      type="checkbox"
                      checked={Boolean(task.customValues[cf.key])}
                      disabled={!permissions.canCreateEdit}
                      onChange={(e) =>
                        updateTaskCustomValue(task.id, cf.key, e.target.checked)
                      }
                    />
                  ) : cf.type === "select" ? (
                    <select
                      className="select"
                      value={String(task.customValues[cf.key] ?? "")}
                      disabled={!permissions.canCreateEdit}
                      onChange={(e) =>
                        updateTaskCustomValue(task.id, cf.key, e.target.value)
                      }
                    >
                      <option value="">—</option>
                      {(cf.options || []).map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={cf.type === "date" ? "date" : "text"}
                      className="input"
                      value={String(task.customValues[cf.key] ?? "")}
                      disabled={!permissions.canCreateEdit}
                      onChange={(e) =>
                        updateTaskCustomValue(task.id, cf.key, e.target.value)
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          ) : null}

          {/* Nivel 7: Subtareas & Checklists */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 6,
              }}
            >
              <span style={{ fontWeight: 800, fontSize: 13.5 }}>
                Nivel 7 · Subtareas & Checklist ({doneSubs}/{task.subtasks.length})
              </span>
              <span className="mono" style={{ fontSize: 12 }}>
                {subPct}%
              </span>
            </div>
            <div className="progress-track" style={{ marginBottom: 10 }}>
              <div className="progress-fill" style={{ width: `${subPct}%` }} />
            </div>

            <div style={{ display: "grid", gap: 6, marginBottom: 8 }}>
              {task.subtasks.map((sub) => (
                <label
                  key={sub.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 10px",
                    borderRadius: 6,
                    background: "var(--bg-surface-subtle)",
                    cursor: "pointer",
                    textDecoration: sub.completed ? "line-through" : "none",
                    opacity: sub.completed ? 0.68 : 1,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={sub.completed}
                    disabled={!permissions.canCreateEdit}
                    onChange={() => toggleSubtask(task.id, sub.id)}
                  />
                  <span>{sub.title}</span>
                </label>
              ))}
            </div>

            {permissions.canCreateEdit ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addSubtask(task.id, newSubtaskTitle, currentUser?.id);
                  setNewSubtaskTitle("");
                }}
                style={{ display: "flex", gap: 8 }}
              >
                <input
                  type="text"
                  className="input"
                  placeholder="+ Agregar ítem al checklist..."
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-sm">
                  <Plus size={14} /> Añadir
                </button>
              </form>
            ) : null}
          </div>

          {/* Control de Tiempo (Time Tracking) */}
          <div
            style={{
              padding: 12,
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <span style={{ fontWeight: 800, fontSize: 13.5 }}>
                <Clock size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Control de Tiempo ({task.loggedHours}h registradas)
              </span>
              {isTimerHere ? (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => stopTimerAndLog()}
                >
                  <Square size={12} /> Detener y Guardar
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => startTimer(task.id)}
                >
                  <Play size={12} /> Iniciar Cronómetro
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addManualTimeEntry(
                  task.id,
                  Number(manualHours) || 0,
                  manualNote
                );
                setManualNote("");
              }}
              className="drawer-time-form"
            >
              <input
                type="number"
                step={0.25}
                min={0.25}
                className="input mono"
                value={manualHours}
                onChange={(e) => setManualHours(e.target.value)}
              />
              <input
                type="text"
                className="input"
                placeholder="Nota de horas trabajadas..."
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                Registrar Horas
              </button>
            </form>

            {taskTimeLogs.length > 0 ? (
              <div style={{ marginTop: 8, fontSize: 11.5, color: "var(--text-secondary)" }}>
                {taskTimeLogs.slice(0, 3).map((tm) => {
                  const u = users.find((x) => x.id === tm.userId);
                  return (
                    <div key={tm.id}>
                      • {u?.fullName}: <strong>{tm.hours}h</strong> — {tm.note} ({tm.date})
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Archivos Adjuntos */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <span style={{ fontWeight: 800, fontSize: 13.5 }}>
                Archivos Adjuntos ({task.attachments.length})
              </span>
              <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }}>
                <Paperclip size={13} /> Adjuntar archivo
                <input
                  type="file"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const mb = `${Math.max(0.1, f.size / (1024 * 1024)).toFixed(1)} MB`;
                      addTaskAttachment(task.id, f.name, mb);
                    }
                  }}
                />
              </label>
            </div>
            {task.attachments.map((att) => (
              <div
                key={att.id}
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: "var(--bg-surface-subtle)",
                  fontSize: 12,
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "4px 10px",
                  marginBottom: 6,
                }}
              >
                <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  <Paperclip size={12} style={{ marginRight: 5, verticalAlign: "middle" }} />
                  <strong>{att.fileName}</strong> ({att.fileSize})
                </span>
                <span style={{ color: "var(--text-muted)", fontSize: 11.5, flexShrink: 0 }}>
                  {att.uploadedBy}
                </span>
              </div>
            ))}
          </div>

          {/* Comentarios y @Menciones */}
          <div>
            <div style={{ fontWeight: 800, fontSize: 13.5, marginBottom: 8 }}>
              Hilo de Conversación & @Menciones ({taskComments.length})
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                Mencionar rápido:
              </span>
              {users.slice(0, 5).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="pill pill-slate"
                  onClick={() =>
                    setCommentText((prev) => `${prev}@${u.fullName} `)
                  }
                >
                  @{u.fullName.split(" ")[0]}
                </button>
              ))}
            </div>

            <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
              {taskComments.map((c) => {
                const author = users.find((u) => u.id === c.authorId);
                return (
                  <div
                    key={c.id}
                    style={{
                      padding: "9px 11px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-surface-subtle)",
                      fontSize: 12.5,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 3,
                      }}
                    >
                      <strong>{author?.fullName || "Equipo"}</strong>
                      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        {c.createdAt}
                      </span>
                    </div>
                    <div>{c.body}</div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addComment(task.eventId, commentText, task.id);
                setCommentText("");
              }}
              style={{ display: "flex", gap: 8 }}
            >
              <input
                type="text"
                className="input"
                placeholder="Escribe un comentario o usa @Nombre para notificar..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <Send size={13} /> Enviar
              </button>
            </form>
          </div>

          {/* Historial de Actividad exacto de la tarea */}
          {taskAuditLogs.length > 0 ? (
            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 12 }}>
              <div style={{ fontWeight: 800, fontSize: 12.5, marginBottom: 6 }}>
                Historial de Cambios (Audit Log)
              </div>
              {taskAuditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  style={{ fontSize: 11.5, color: "var(--text-secondary)", marginBottom: 4 }}
                >
                  • <strong>{log.actorName}</strong>: {log.action}{" "}
                  {log.newValue ? `(${log.oldValue || ""} → ${log.newValue})` : ""} ·{" "}
                  {log.timestamp}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
