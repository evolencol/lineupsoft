"use client";

import React, { useState } from "react";
import { BarChart3, Users } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { computeEventProgress, formatCop } from "@/lib/formatters";
import { EventPhase, TaskItem } from "@/types/lineup";
import { TaskTimelineDiagram, TimelineGroup } from "./timeline/TaskTimelineDiagram";

export function TimelineWorkloadView({
  phases,
  tasks,
}: {
  phases: EventPhase[];
  tasks: TaskItem[];
}) {
  const { users, permissions } = useLineUp();
  const [mode, setMode] = useState<"gantt" | "workload">("gantt");

  const internalTeam = users.filter(
    (u) => u.role !== "proveedor" && u.role !== "cliente_externo"
  );

  const timelineGroups: TimelineGroup[] = phases.map((ph) => ({
    id: ph.id,
    label: ph.name,
    color: ph.color,
    tasks: tasks.filter((t) => t.phaseId === ph.id),
  }));
  const orphanTasks = tasks.filter(
    (t) => !phases.some((p) => p.id === t.phaseId)
  );
  if (orphanTasks.length > 0) {
    timelineGroups.push({
      id: "other-tasks",
      label: "Otras tareas del evento",
      color: "var(--accent)",
      tasks: orphanTasks,
    });
  }

  return (
    <div className="module-stack">
      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="subtabs" role="tablist">
          <button
            type="button"
            className={`subtab ${mode === "gantt" ? "active" : ""}`}
            onClick={() => setMode("gantt")}
          >
            <BarChart3 size={14} /> Línea de tiempo (Gantt)
          </button>
          <button
            type="button"
            className={`subtab ${mode === "workload" ? "active" : ""}`}
            onClick={() => setMode("workload")}
          >
            <Users size={14} /> Carga del equipo
          </button>
        </div>
        <span style={{ fontSize: 12, color: "var(--muted)" }}>
          Avance global del evento: <strong>{computeEventProgress(tasks)}%</strong>
        </span>
      </div>

      {mode === "gantt" ? (
        <TaskTimelineDiagram groups={timelineGroups} />
      ) : (
        <div className="card card-padded module-stack" style={{ gap: 12 }}>
          {internalTeam.map((u) => {
            const assignedTasks = tasks.filter(
              (t) =>
                t.assigneeIds.includes(u.id) &&
                t.status !== "Completada" &&
                t.status !== "Cancelada"
            );
            const assignedHours = assignedTasks.reduce((acc, t) => acc + t.estimatedHours, 0);
            const loggedHours = tasks
              .filter((t) => t.assigneeIds.includes(u.id))
              .reduce((acc, t) => acc + t.loggedHours, 0);
            const loadPct = Math.round(
              (assignedHours / Math.max(1, u.weeklyCapacityHours)) * 100
            );

            return (
              <div key={u.id} className="workload-row">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="avatar" style={{ background: u.avatarColor }}>
                    {u.initials}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{u.fullName}</div>
                    <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{u.jobTitle}</div>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      marginBottom: 5,
                    }}
                  >
                    <span>
                      {assignedHours}h / {u.weeklyCapacityHours}h ({loadPct}%)
                    </span>
                    <span className="mono">{loggedHours}h reg.</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, loadPct)}%`,
                        background:
                          loadPct > 90
                            ? "var(--bad)"
                            : loadPct > 70
                            ? "var(--warn)"
                            : "var(--good)",
                      }}
                    />
                  </div>
                </div>

                {permissions.canViewCosts ? (
                  <div className="mono" style={{ fontSize: 12.5, textAlign: "right", minWidth: 120 }}>
                    <div style={{ fontWeight: 700 }}>
                      {formatCop(loggedHours * u.hourlyRateCop)}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>
                      {formatCop(u.hourlyRateCop)}/h
                    </div>
                  </div>
                ) : (
                  <span className="pill pill-slate">{assignedTasks.length} tareas</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
