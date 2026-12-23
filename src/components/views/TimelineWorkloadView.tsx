"use client";

import React from "react";
import { useLineUp } from "@/context/LineUpContext";
import {
  computeEventProgress,
  formatCop,
  formatDateShort,
} from "@/lib/formatters";
import { EventPhase, TaskItem } from "@/types/lineup";

export function TimelineWorkloadView({
  phases,
  tasks,
}: {
  phases: EventPhase[];
  tasks: TaskItem[];
}) {
  const { users, permissions, setSelectedTaskId } = useLineUp();

  // Cálculo de rango temporal para barras estilo Gantt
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
    const widthPct = Math.max(
      8,
      Math.min(100 - leftPct, ((e - s) / spanMs) * 100)
    );
    return { leftPct, widthPct };
  };

  const internalTeam = users.filter(
    (u) => u.role !== "proveedor" && u.role !== "cliente_externo"
  );

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* Cronograma / Diagrama Gantt por Etapas e Hitos */}
      <div className="card card-padded">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <div>
            <h3 style={{ fontSize: 15.5, fontWeight: 800 }}>
              Cronograma Visual (Gantt) por Etapas del Evento
            </h3>
            <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Ventana operativa: {formatDateShort(new Date(minMs).toISOString())} →{" "}
              {formatDateShort(new Date(maxMs).toISOString())}
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {phases.map((ph) => {
            const phTasks = tasks.filter((t) => t.phaseId === ph.id);
            const pct = computeEventProgress(phTasks);
            return (
              <div
                key={ph.id}
                style={{
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-sm)",
                  padding: 12,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  <span style={{ color: ph.color }}>{ph.name}</span>
                  <span className="mono" style={{ fontSize: 12 }}>
                    {pct}% · {formatDateShort(ph.startDate)} →{" "}
                    {formatDateShort(ph.endDate)}
                  </span>
                </div>

                <div style={{ display: "grid", gap: 6 }}>
                  {phTasks.map((t) => {
                    const { leftPct, widthPct } = getBarPos(
                      t.startDate,
                      t.dueDate
                    );
                    return (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTaskId(t.id)}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "240px 1fr",
                          gap: 12,
                          alignItems: "center",
                          cursor: "pointer",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12,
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
                            height: 22,
                            background: "var(--bg-surface-subtle)",
                            borderRadius: 6,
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
                                  ? "var(--accent-emerald)"
                                  : t.status === "Bloqueada"
                                  ? "var(--accent-coral)"
                                  : ph.color,
                              borderRadius: 4,
                              padding: "0 6px",
                              color: "#fff",
                              fontSize: 10.5,
                              fontWeight: 700,
                              display: "flex",
                              alignItems: "center",
                              overflow: "hidden",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {t.status} ({formatDateShort(t.dueDate)})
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
      </div>

      {/* Carga de Trabajo (Workload) y Costo Hora por Persona */}
      <div className="card card-padded">
        <h3 style={{ fontSize: 15.5, fontWeight: 800, marginBottom: 4 }}>
          Carga de Trabajo del Equipo (Workload · Horas Asignadas vs. Capacidad)
        </h3>
        <p style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 14 }}>
          Balanceo de capacidad operativa para evitar cuellos de botella en montaje y cierre.
        </p>

        <div style={{ display: "grid", gap: 11 }}>
          {internalTeam.map((u) => {
            const assignedTasks = tasks.filter(
              (t) =>
                t.assigneeIds.includes(u.id) &&
                t.status !== "Completada" &&
                t.status !== "Cancelada"
            );
            const assignedHours = assignedTasks.reduce(
              (acc, t) => acc + t.estimatedHours,
              0
            );
            const loggedHours = tasks
              .filter((t) => t.assigneeIds.includes(u.id))
              .reduce((acc, t) => acc + t.loggedHours, 0);
            const loadPct = Math.round(
              (assignedHours / Math.max(1, u.weeklyCapacityHours)) * 100
            );

            return (
              <div
                key={u.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "230px 1fr auto",
                  gap: 14,
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span
                    className="avatar"
                    style={{ background: u.avatarColor }}
                  >
                    {u.initials}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                      {u.fullName}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                      {u.jobTitle}
                    </div>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 11.5,
                      marginBottom: 4,
                    }}
                  >
                    <span>
                      {assignedHours}h activas / {u.weeklyCapacityHours}h sem. ({loadPct}%)
                    </span>
                    <span className="mono">{loggedHours}h ejecutadas</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, loadPct)}%`,
                        background:
                          loadPct > 90
                            ? "var(--accent-coral)"
                            : loadPct > 70
                            ? "var(--accent-amber)"
                            : "var(--accent-emerald)",
                      }}
                    />
                  </div>
                </div>

                {permissions.canViewCosts ? (
                  <div
                    className="mono"
                    style={{ fontSize: 12, textAlign: "right", minWidth: 125 }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      {formatCop(loggedHours * u.hourlyRateCop)}
                    </div>
                    <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                      {formatCop(u.hourlyRateCop)}/h
                    </div>
                  </div>
                ) : (
                  <span className="pill pill-slate">
                    {assignedTasks.length} tareas
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
