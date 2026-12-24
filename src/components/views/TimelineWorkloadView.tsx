"use client";

import React, { useState } from "react";
import { BarChart3, Users } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { computeEventProgress, formatCop, formatDateShort } from "@/lib/formatters";
import { EventPhase, TaskItem } from "@/types/lineup";

export function TimelineWorkloadView({
  phases,
  tasks,
}: {
  phases: EventPhase[];
  tasks: TaskItem[];
}) {
  const { users, permissions, setSelectedTaskId } = useLineUp();
  const [mode, setMode] = useState<"gantt" | "workload">("gantt");

  const allDates = [
    ...phases.flatMap((p) => [p.startDate, p.endDate]),
    ...tasks.flatMap((t) => [t.startDate, t.dueDate]),
  ].filter(Boolean);

  const minMs =
    allDates.length > 0
      ? Math.min(...allDates.map((d) => new Date(`${d}T00:00:00`).getTime()))
      : Date.now();
  const maxMs =
    allDates.length > 0
      ? Math.max(...allDates.map((d) => new Date(`${d}T23:59:59`).getTime()))
      : Date.now() + 86400000 * 30;
  const spanMs = Math.max(86400000 * 7, maxMs - minMs);

  const getBarPos = (startIso: string, endIso: string) => {
    const s = new Date(`${startIso}T00:00:00`).getTime();
    const e = new Date(`${endIso}T23:59:59`).getTime();
    const leftPct = Math.max(0, Math.min(92, ((s - minMs) / spanMs) * 100));
    const widthPct = Math.max(8, Math.min(100 - leftPct, ((e - s) / spanMs) * 100));
    return { leftPct, widthPct };
  };

  const internalTeam = users.filter(
    (u) => u.role !== "proveedor" && u.role !== "cliente_externo"
  );

  return (
    <div className="module-stack">
      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="subtabs" role="tablist">
          <button
            type="button"
            className={`subtab ${mode === "gantt" ? "active" : ""}`}
            onClick={() => setMode("gantt")}
          >
            <BarChart3 size={14} /> Cronograma Gantt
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
          {formatDateShort(new Date(minMs).toISOString())} →{" "}
          {formatDateShort(new Date(maxMs).toISOString())}
        </span>
      </div>

      {mode === "gantt" ? (
        <div className="card card-padded module-stack" style={{ gap: 14 }}>
          {phases.map((ph) => {
            const phTasks = tasks.filter((t) => t.phaseId === ph.id);
            const pct = computeEventProgress(phTasks);
            return (
              <div
                key={ph.id}
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: 16,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13.5,
                    fontWeight: 700,
                    marginBottom: 10,
                  }}
                >
                  <span style={{ color: ph.color }}>{ph.name}</span>
                  <span className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                    {pct}%
                  </span>
                </div>

                <div style={{ display: "grid", gap: 7 }}>
                  {phTasks.map((t) => {
                    const { leftPct, widthPct } = getBarPos(t.startDate, t.dueDate);
                    return (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTaskId(t.id)}
                        className="gantt-row"
                        style={{ cursor: "pointer" }}
                      >
                        <span
                          style={{
                            fontSize: 12.5,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {t.title}
                        </span>
                        <div
                          style={{
                            position: "relative",
                            height: 24,
                            background: "var(--card-2)",
                            borderRadius: 7,
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              left: `${leftPct}%`,
                              width: `${widthPct}%`,
                              top: 3,
                              bottom: 3,
                              background:
                                t.status === "Completada"
                                  ? "var(--good)"
                                  : t.status === "Bloqueada"
                                  ? "var(--bad)"
                                  : ph.color,
                              borderRadius: 5,
                              padding: "0 8px",
                              color: "#fff",
                              fontSize: 10.5,
                              fontWeight: 700,
                              display: "flex",
                              alignItems: "center",
                              overflow: "hidden",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {t.status}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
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
