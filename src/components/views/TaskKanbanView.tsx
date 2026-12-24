"use client";

import React, { useState } from "react";
import { CheckSquare, Clock, Paperclip } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatDateShort, getTaskSla } from "@/lib/formatters";
import {
  EVENT_FOLDER_CATEGORIES,
  FolderCategory,
  TASK_STATUSES,
  TaskItem,
  TaskStatus,
} from "@/types/lineup";

const COLUMN_COLORS: Record<TaskStatus, string> = {
  Pendiente: "hsl(215, 16%, 52%)",
  "En proceso": "hsl(201, 86%, 43%)",
  Bloqueada: "hsl(352, 78%, 50%)",
  "En revisión": "hsl(34, 90%, 46%)",
  Completada: "hsl(156, 74%, 35%)",
  Cancelada: "hsl(215, 14%, 38%)",
};

export function TaskKanbanView({ tasks }: { tasks: TaskItem[] }) {
  const {
    users,
    updateTask,
    setSelectedTaskId,
    permissions,
    selectedFolderFilter,
    setSelectedFolderFilter,
  } = useLineUp();
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  const handleDrop = (targetStatus: TaskStatus) => {
    if (draggedTaskId && permissions.canCreateEdit) {
      updateTask(draggedTaskId, { status: targetStatus });
    }
    setDraggedTaskId(null);
    setDragOverCol(null);
  };

  return (
    <div>
      <div className="module-toolbar">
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

        <span style={{ fontSize: 12, color: "var(--muted)" }}>
          Arrastra tarjetas entre columnas para cambiar estado.
        </span>
      </div>

      <div className="kanban-board">
        {TASK_STATUSES.map((status) => {
          const colTasks = tasks.filter((t) => t.status === status);
          return (
            <div
              key={status}
              className={`kanban-col ${dragOverCol === status ? "drag-over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCol(status);
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={() => handleDrop(status)}
            >
              <div className="kanban-col-header">
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 99,
                      background: COLUMN_COLORS[status],
                    }}
                  />
                  <span style={{ fontWeight: 800, fontSize: 13 }}>{status}</span>
                </div>
                <span className="pill pill-slate">{colTasks.length}</span>
              </div>

              {colTasks.map((t) => {
                const sla = getTaskSla(t);
                const doneSub = t.subtasks.filter((s) => s.completed).length;

                return (
                  <div
                    key={t.id}
                    draggable={permissions.canCreateEdit}
                    onDragStart={() => setDraggedTaskId(t.id)}
                    onClick={() => setSelectedTaskId(t.id)}
                    className="kanban-card"
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 6,
                      }}
                    >
                      <span
                        className={`pill ${
                          t.priority === "Urgente"
                            ? "pill-coral"
                            : t.priority === "Alta"
                            ? "pill-amber"
                            : "pill-blue"
                        }`}
                        style={{ fontSize: 10.5 }}
                      >
                        {t.priority}
                      </span>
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
                        style={{ fontSize: 10.5 }}
                      >
                        {sla.label}
                      </span>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.38 }}>
                      {t.title}
                    </div>

                    <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                      {t.folderCategory}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: 6,
                        borderTop: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div className="avatar-stack">
                        {t.assigneeIds.map((uid) => {
                          const u = users.find((usr) => usr.id === uid);
                          if (!u) return null;
                          return (
                            <span
                              key={uid}
                              className="avatar"
                              style={{
                                background: u.avatarColor,
                                width: 24,
                                height: 24,
                                fontSize: 10,
                              }}
                              title={u.fullName}
                            >
                              {u.initials}
                            </span>
                          );
                        })}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 11,
                          color: "var(--text-secondary)",
                        }}
                      >
                        {t.subtasks.length > 0 ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                            <CheckSquare size={12} /> {doneSub}/{t.subtasks.length}
                          </span>
                        ) : null}
                        {t.attachments.length > 0 ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                            <Paperclip size={11} /> {t.attachments.length}
                          </span>
                        ) : null}
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                          <Clock size={11} /> {formatDateShort(t.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
