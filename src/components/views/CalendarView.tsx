"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatCop, formatDateShort } from "@/lib/formatters";
import { EventProject, PaymentOrder, TaskItem } from "@/types/lineup";
import { TaskTimelineDiagram, TimelineGroup } from "./timeline/TaskTimelineDiagram";

interface CalendarEntry {
  id: string;
  date: string;
  kind: "evento" | "tarea" | "pago";
  title: string;
  subtitle: string;
  taskId?: string;
  eventId?: string;
}

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export function CalendarView({
  events,
  tasks,
  payments,
  title,
}: {
  events: EventProject[];
  tasks: TaskItem[];
  payments: PaymentOrder[];
  title?: string;
}) {
  const {
    permissions,
    setSelectedTaskId,
    setSelectedEventId,
    setActiveSection,
  } = useLineUp();

  // Arrancamos en Diciembre 2026 (fecha activa del portafolio)
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // 0-indexed: 11 = Diciembre
  const [mode, setMode] = useState<"month" | "agenda" | "timeline">("month");

  const entries = useMemo<CalendarEntry[]>(() => {
    const list: CalendarEntry[] = [];

    for (const ev of events) {
      list.push({
        id: `cal-ev-${ev.id}`,
        date: ev.actualDate || ev.endDate,
        kind: "evento",
        title: `★ ${ev.code}: ${ev.name}`,
        subtitle: ev.cityVenue,
        eventId: ev.id,
      });
    }

    for (const t of tasks) {
      list.push({
        id: `cal-tsk-${t.id}`,
        date: t.dueDate,
        kind: "tarea",
        title: t.title,
        subtitle: `${t.status} · ${t.priority}`,
        taskId: t.id,
        eventId: t.eventId,
      });
    }

    if (permissions.canViewCosts) {
      for (const p of payments) {
        list.push({
          id: `cal-pay-${p.id}`,
          date: p.scheduledDate,
          kind: "pago",
          title: `$ Pago: ${p.beneficiaryName}`,
          subtitle: `${formatCop(p.netAmountCop)} · ${p.status}`,
          eventId: p.eventId,
        });
      }
    }

    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [events, tasks, payments, permissions.canViewCosts]);

  const changeMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  // Construcción de cuadrícula mensual (Lunes a Domingo)
  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Lunes = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const grid: Array<{ iso: string; dayNum: number; inMonth: boolean }> = [];

    for (let i = startWeekday - 1; i >= 0; i--) {
      const prevD = new Date(year, month, -i);
      grid.push({
        iso: prevD.toISOString().slice(0, 10),
        dayNum: prevD.getDate(),
        inMonth: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;
      grid.push({ iso, dayNum: d, inMonth: true });
    }

    while (grid.length % 7 !== 0) {
      const nextIdx = grid.length - (startWeekday + daysInMonth) + 1;
      const nextD = new Date(year, month + 1, nextIdx);
      grid.push({
        iso: nextD.toISOString().slice(0, 10),
        dayNum: nextD.getDate(),
        inMonth: false,
      });
    }
    return grid;
  }, [year, month]);

  const handleEntryClick = (entry: CalendarEntry) => {
    if (entry.taskId) {
      setSelectedTaskId(entry.taskId);
      return;
    }
    if (entry.eventId) {
      setSelectedEventId(entry.eventId);
      setActiveSection("event-workspace");
    }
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
          marginBottom: 14,
        }}
      >
        <div>
          {title ? (
            <h1 style={{ fontSize: 21, fontWeight: 800, marginBottom: 2 }}>
              {title}
            </h1>
          ) : null}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
            <span className="pill pill-brand">★ Eventos</span>
            <span className="pill pill-blue">● Tareas</span>
            {permissions.canViewCosts ? (
              <span className="pill pill-amber">$ Pagos</span>
            ) : null}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => changeMonth(-1)}
          >
            <ChevronLeft size={16} />
          </button>
          <span
            style={{
              fontWeight: 800,
              fontSize: 14.5,
              minWidth: 145,
              textAlign: "center",
            }}
          >
            {MONTH_NAMES[month]} {year}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => changeMonth(1)}
          >
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            className={`btn btn-sm ${mode === "month" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setMode("month")}
          >
            Mensual
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === "agenda" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setMode("agenda")}
          >
            Agenda / Semanal
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === "timeline" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setMode("timeline")}
          >
            Línea de tiempo
          </button>
        </div>
      </div>

      {mode === "timeline" ? (
        <TaskTimelineDiagram
          groups={events
            .map((ev, idx): TimelineGroup => ({
              id: ev.id,
              label: `${ev.code} · ${ev.name}`,
              color: ["#1f3a4a", "#2b5ea8", "#b47805", "#1f7440"][idx % 4],
              tasks: tasks.filter((t) => t.eventId === ev.id),
            }))
            .filter((g) => g.tasks.length > 0)}
        />
      ) : mode === "month" ? (
        <div style={{ overflowX: "auto" }}>
          <div className="calendar-grid">
            {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((wd) => (
              <div key={wd} className="calendar-weekday">
                {wd}
              </div>
            ))}

            {cells.map((c) => {
              const dayItems = entries.filter((e) => e.date === c.iso);
              const isToday = c.iso === "2026-12-23";
              return (
                <div
                  key={c.iso}
                  className={`calendar-cell ${c.inMonth ? "" : "muted"}`}
                  style={
                    isToday
                      ? { boxShadow: "inset 0 0 0 2px var(--brand-primary)" }
                      : undefined
                  }
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      fontWeight: isToday ? 800 : 600,
                      color: isToday
                        ? "var(--brand-primary)"
                        : "var(--text-secondary)",
                    }}
                  >
                    <span>{c.dayNum}</span>
                    {isToday ? (
                      <span style={{ fontSize: 10, fontWeight: 800 }}>HOY</span>
                    ) : null}
                  </div>

                  {dayItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleEntryClick(item)}
                      title={`${item.title} (${item.subtitle})`}
                      className="calendar-chip"
                      style={{
                        background:
                          item.kind === "evento"
                            ? "var(--brand-soft)"
                            : item.kind === "pago"
                            ? "var(--accent-amber-soft)"
                            : "var(--accent-blue-soft)",
                        color:
                          item.kind === "evento"
                            ? "var(--brand-text)"
                            : item.kind === "pago"
                            ? "var(--accent-amber)"
                            : "var(--accent-blue)",
                      }}
                    >
                      {item.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="card">
          {entries.length === 0 ? (
            <div style={{ padding: 18, color: "var(--text-muted)" }}>
              No hay hitos registrados.
            </div>
          ) : (
            entries.map((item) => (
              <div
                key={item.id}
                onClick={() => handleEntryClick(item)}
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="mono" style={{ fontWeight: 700, width: 96 }}>
                    {formatDateShort(item.date)}
                  </span>
                  <span
                    className={`pill ${
                      item.kind === "evento"
                        ? "pill-brand"
                        : item.kind === "pago"
                        ? "pill-amber"
                        : "pill-blue"
                    }`}
                  >
                    {item.kind.toUpperCase()}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{item.title}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
