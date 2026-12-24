"use client";

import React, { useState } from "react";
import { Calendar, ArrowRight, GanttChart } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatCompactCop, formatDateShort } from "@/lib/formatters";
import { TaskTimelineDiagram, TimelineGroup } from "../timeline/TaskTimelineDiagram";

const WEEK_DAYS = [
  { key: "2026-12-21", day: "Lun", num: "21" },
  { key: "2026-12-22", day: "Mar", num: "22" },
  { key: "2026-12-23", day: "Mié", num: "23" },
  { key: "2026-12-24", day: "Jue", num: "24" },
  { key: "2026-12-25", day: "Vie", num: "25" },
  { key: "2026-12-26", day: "Sáb", num: "26" },
  { key: "2026-12-27", day: "Dom", num: "27" },
];

export function DashboardAgendaTab() {
  const {
    visibleEvents,
    visibleTasks,
    payments,
    permissions,
    setSelectedEventId,
    setActiveSection,
    setActiveEventTab,
    setSelectedTaskId,
  } = useLineUp();

  const [selectedDay, setSelectedDay] = useState("2026-12-24");
  const [viewMode, setViewMode] = useState<"timeline" | "week">("timeline");
  const eventIds = new Set(visibleEvents.map((e) => e.id));
  const scopedPayments = payments.filter((p) => eventIds.has(p.eventId));

  const timelineGroups: TimelineGroup[] = visibleEvents
    .map((ev, idx) => ({
      id: ev.id,
      label: `${ev.code} · ${ev.name}`,
      color: ["#1f3a4a", "#2b5ea8", "#b47805", "#1f7440"][idx % 4],
      tasks: visibleTasks.filter((t) => t.eventId === ev.id),
    }))
    .filter((g) => g.tasks.length > 0);

  const weekItems = [
    ...visibleTasks
      .filter((t) => t.dueDate >= "2026-12-21" && t.dueDate <= "2026-12-31")
      .map((t) => ({
        id: t.id,
        date: t.dueDate,
        title: t.title,
        meta: `${t.folderCategory} · ${t.status}`,
        type: "tarea" as const,
        taskId: t.id,
        eventId: t.eventId,
      })),
    ...(permissions.canViewCosts
      ? scopedPayments
          .filter(
            (p) => p.scheduledDate >= "2026-12-21" && p.scheduledDate <= "2026-12-31"
          )
          .map((p) => ({
            id: p.id,
            date: p.scheduledDate,
            title: `Pago: ${p.beneficiaryName}`,
            meta: `${formatCompactCop(p.netAmountCop)} · ${p.status}`,
            type: "pago" as const,
            taskId: undefined,
            eventId: p.eventId,
          }))
      : []),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const filtered = weekItems.filter((w) => w.date === selectedDay);
  const shownItems = filtered.length > 0 ? filtered : weekItems;

  return (
    <div className="module-stack" style={{ gap: 14 }}>
      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="seg" role="group" aria-label="Modo de agenda">
          <button
            type="button"
            className={`seg-btn ${viewMode === "timeline" ? "active" : ""}`}
            onClick={() => setViewMode("timeline")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <GanttChart size={13} /> Línea de tiempo
          </button>
          <button
            type="button"
            className={`seg-btn ${viewMode === "week" ? "active" : ""}`}
            onClick={() => setViewMode("week")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Calendar size={13} /> Agenda 7 días
          </button>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setActiveSection("global-calendar")}
        >
          Calendario completo <ArrowRight size={13} />
        </button>
      </div>

      {viewMode === "timeline" ? (
        <TaskTimelineDiagram
          groups={timelineGroups}
          title="Línea de tiempo por evento"
        />
      ) : (
        <div className="card card-padded module-stack">
          <div>
            <h2 style={{ fontSize: 16.5, fontWeight: 700 }}>Diciembre 2026</h2>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>
              {filtered.length > 0
                ? `${filtered.length} hito(s) para el ${formatDateShort(selectedDay)}`
                : "Mostrando todos los próximos hitos de la semana"}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gap: 8,
            }}
          >
            {WEEK_DAYS.map((d) => {
              const active = d.key === selectedDay;
              const count = weekItems.filter((w) => w.date === d.key).length;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setSelectedDay(d.key)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    padding: "12px 6px",
                    borderRadius: 16,
                    background: active ? "var(--accent)" : "var(--card-2)",
                    color: active ? "var(--accent-ink)" : "var(--ink)",
                    transition: "all 0.2s var(--ease)",
                  }}
                >
                  <span style={{ fontSize: 11.5, opacity: active ? 0.85 : 0.65 }}>
                    {d.day}
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>{d.num}</span>
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 99,
                      background:
                        count > 0
                          ? active
                            ? "var(--accent-ink)"
                            : "var(--accent2)"
                          : "transparent",
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            {shownItems.length === 0 ? (
              <div className="empty-state-clean">
                Sin hitos ni pagos programados para esta ventana.
              </div>
            ) : (
              shownItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.taskId) {
                      setSelectedTaskId(item.taskId);
                    } else {
                      setSelectedEventId(item.eventId);
                      setActiveSection("event-workspace");
                      setActiveEventTab("vendors");
                    }
                  }}
                  className="tt-item"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    textAlign: "left",
                    width: "100%",
                  }}
                >
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 12,
                      background: item.type === "pago" ? "var(--h1)" : "var(--h4)",
                      color: item.type === "pago" ? "var(--hi1)" : "var(--hi4)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Calendar size={16} />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{item.title}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                      {formatDateShort(item.date)} · {item.meta}
                    </div>
                  </div>
                  <span className={`pill ${item.type === "pago" ? "pill-amber" : "pill-blue"}`}>
                    {item.type === "pago" ? "Pago" : "Tarea"}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
