"use client";

import React, { useMemo, useState } from "react";
import { Calendar, ChevronDown, ChevronRight, Clock, Layers } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatDateShort, getTaskSla, getTodayIso } from "@/lib/formatters";
import { TASK_STATUSES, TaskItem } from "@/types/lineup";

export interface TimelineGroup {
  id: string;
  label: string;
  subtitle?: string;
  color: string;
  tasks: TaskItem[];
}

type ScaleMode = "day" | "week" | "month";

const DAY_MS = 86_400_000;
const SHORT_MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];
const SHORT_WEEKDAYS = ["D", "L", "M", "X", "J", "V", "S"];

function parseStartMs(iso: string): number {
  return new Date(`${iso.slice(0, 10)}T00:00:00`).getTime();
}

function getDurationDays(startIso: string, endIso: string): number {
  const diff = Math.round((parseStartMs(endIso) - parseStartMs(startIso)) / DAY_MS);
  return Math.max(1, diff + 1);
}

function getTaskProgressPct(task: TaskItem): number {
  if (task.status === "Completada") return 100;
  if (task.subtasks.length > 0) {
    const done = task.subtasks.filter((s) => s.completed).length;
    return Math.round((done / task.subtasks.length) * 100);
  }
  if (task.estimatedHours > 0 && task.loggedHours > 0) {
    return Math.min(95, Math.round((task.loggedHours / task.estimatedHours) * 100));
  }
  if (task.status === "En revisión") return 80;
  if (task.status === "En proceso") return 45;
  if (task.status === "Bloqueada") return 20;
  return 0;
}

function getBarColor(task: TaskItem, fallbackColor: string): string {
  if (task.status === "Completada") return "var(--good)";
  const sla = getTaskSla(task);
  if (task.status === "Bloqueada" || sla.level === "overdue") return "var(--bad)";
  if (task.status === "En revisión" || sla.level === "warning") return "var(--warn)";
  return fallbackColor || "var(--accent)";
}

export function TaskTimelineDiagram({
  groups,
  title,
  emptyMessage = "No hay tareas con fechas para mostrar en la línea de tiempo.",
}: {
  groups: TimelineGroup[];
  title?: string;
  emptyMessage?: string;
}) {
  const { users, setSelectedTaskId } = useLineUp();
  const [scale, setScale] = useState<ScaleMode>("week");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [hovered, setHovered] = useState<{
    task: TaskItem;
    x: number;
    y: number;
  } | null>(null);

  const todayIso = getTodayIso();
  const todayMs = parseStartMs(todayIso);

  const filteredGroups = useMemo(() => {
    return groups
      .map((g) => ({
        ...g,
        tasks: g.tasks.filter((t) =>
          statusFilter === "ALL" ? true : t.status === statusFilter
        ),
      }))
      .filter((g) => g.tasks.length > 0);
  }, [groups, statusFilter]);

  const allTasks = useMemo(
    () => filteredGroups.flatMap((g) => g.tasks),
    [filteredGroups]
  );

  // Rango temporal con padding de 2 días para que las etiquetas respiren
  const { minMs, maxMs, totalDays } = useMemo(() => {
    if (allTasks.length === 0) {
      const start = todayMs - 3 * DAY_MS;
      const end = todayMs + 14 * DAY_MS;
      return { minMs: start, maxMs: end, totalDays: 18 };
    }
    const rawMin = Math.min(
      todayMs - 2 * DAY_MS,
      ...allTasks.map((t) => parseStartMs(t.startDate || t.dueDate))
    );
    const rawMax = Math.max(
      todayMs + 4 * DAY_MS,
      ...allTasks.map((t) => parseStartMs(t.dueDate || t.startDate))
    );
    const start = rawMin - 1 * DAY_MS;
    const end = rawMax + 3 * DAY_MS;
    const days = Math.max(10, Math.ceil((end - start) / DAY_MS));
    return { minMs: start, maxMs: start + days * DAY_MS, totalDays: days };
  }, [allTasks, todayMs]);

  const spanMs = Math.max(DAY_MS, maxMs - minMs);

  // Ancho dinámico del lienzo según escala de zoom
  const boardTrackMinWidth =
    scale === "day"
      ? Math.max(560, totalDays * 36)
      : scale === "week"
      ? Math.max(460, totalDays * 14)
      : Math.max(360, totalDays * 6);

  const getPct = (ms: number) => ((ms - minMs) / spanMs) * 100;

  const getRangePos = (startIso: string, endIso: string) => {
    const s = parseStartMs(startIso || endIso);
    const e = parseStartMs(endIso || startIso) + DAY_MS;
    const safeEnd = Math.max(s + DAY_MS, e);
    const leftPct = Math.max(0, Math.min(98, getPct(s)));
    const widthPct = Math.max(1.8, Math.min(100 - leftPct, getPct(safeEnd) - leftPct));
    return { leftPct, widthPct };
  };

  // Marcas del eje horizontal (ruler) sin colisiones de texto
  const ticks = useMemo(() => {
    const result: Array<{ ms: number; label: string; strong: boolean; leftPct: number }> = [];
    const minGapDays = scale === "day" ? 1 : scale === "week" ? 4 : 10;
    let lastTickDay = -999;

    for (let i = 0; i <= totalDays; i++) {
      const ms = minMs + i * DAY_MS;
      const d = new Date(ms);
      const day = d.getDate();
      const wd = d.getDay();
      const leftPct = getPct(ms);

      if (scale === "day") {
        result.push({
          ms,
          label: `${SHORT_WEEKDAYS[wd]} ${day} ${day === 1 || i === 0 ? SHORT_MONTHS[d.getMonth()] : ""}`,
          strong: wd === 1 || day === 1,
          leftPct,
        });
      } else if (scale === "week") {
        if ((i === 0 || wd === 1 || day === 1) && i - lastTickDay >= minGapDays) {
          result.push({
            ms,
            label: `${day} ${SHORT_MONTHS[d.getMonth()]}`,
            strong: day === 1 || i === 0,
            leftPct,
          });
          lastTickDay = i;
        }
      } else {
        if ((i === 0 || day === 1 || day === 15) && i - lastTickDay >= minGapDays) {
          result.push({
            ms,
            label: `${day} ${SHORT_MONTHS[d.getMonth()]}`,
            strong: day === 1,
            leftPct,
          });
          lastTickDay = i;
        }
      }
    }
    return result;
  }, [minMs, totalDays, scale, spanMs]);

  // Bandas de fin de semana (solo en Día / Semana)
  const weekends = useMemo(() => {
    if (scale === "month") return [];
    const bands: Array<{ leftPct: number; widthPct: number; key: number }> = [];
    for (let i = 0; i < totalDays; i++) {
      const ms = minMs + i * DAY_MS;
      const wd = new Date(ms).getDay();
      if (wd === 0 || wd === 6) {
        bands.push({
          key: ms,
          leftPct: getPct(ms),
          widthPct: (DAY_MS / spanMs) * 100,
        });
      }
    }
    return bands;
  }, [minMs, totalDays, scale, spanMs]);

  const todayLeftPct = getPct(todayMs + DAY_MS * 0.5);
  const showToday = todayLeftPct >= 0 && todayLeftPct <= 100;

  // Resumen didáctico
  const totalEstHours = allTasks.reduce((a, t) => a + t.estimatedHours, 0);
  const totalLoggedHours = allTasks.reduce((a, t) => a + t.loggedHours, 0);
  const avgPct =
    allTasks.length > 0
      ? Math.round(
          allTasks.reduce((a, t) => a + getTaskProgressPct(t), 0) / allTasks.length
        )
      : 0;

  const toggleGroup = (id: string) =>
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="module-stack" style={{ gap: 14 }}>
      {/* Barra superior limpia: resumen + zoom + filtro */}
      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="tl-summary-strip">
          {title ? (
            <span style={{ fontWeight: 700, fontSize: 15, marginRight: 6 }}>{title}</span>
          ) : null}
          <span className="tl-stat-chip">
            <Layers size={13} /> <strong>{allTasks.length}</strong> tareas
          </span>
          <span className="tl-stat-chip">
            <Clock size={13} /> <strong className="mono">{totalLoggedHours}h</strong> /{" "}
            <span className="mono">{totalEstHours}h</span>
          </span>
          <span className="tl-stat-chip">
            <Calendar size={13} /> <strong>{avgPct}%</strong> avance
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <select
            className="select"
            style={{ width: 155, padding: "6px 10px", fontSize: 12.5 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrar estado"
          >
            <option value="ALL">Estado: Todos</option>
            {TASK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <div className="seg" role="group" aria-label="Escala temporal">
            <button
              type="button"
              className={`seg-btn ${scale === "day" ? "active" : ""}`}
              onClick={() => setScale("day")}
            >
              Días
            </button>
            <button
              type="button"
              className={`seg-btn ${scale === "week" ? "active" : ""}`}
              onClick={() => setScale("week")}
            >
              Semanas
            </button>
            <button
              type="button"
              className={`seg-btn ${scale === "month" ? "active" : ""}`}
              onClick={() => setScale("month")}
            >
              Meses
            </button>
          </div>
        </div>
      </div>

      {/* Tarjeta principal del Diagrama */}
      <div className="card" style={{ overflow: "hidden" }}>
        {/* Leyenda compacta */}
        <div
          style={{
            padding: "10px 16px",
            borderBottom: "1px solid var(--line)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div className="tl-legend">
            <span className="tl-legend-item">
              <span className="tl-swatch" style={{ background: "var(--accent)" }} />
              En curso
            </span>
            <span className="tl-legend-item">
              <span className="tl-swatch" style={{ background: "var(--warn)" }} />
              Por vencer / Revisión
            </span>
            <span className="tl-legend-item">
              <span className="tl-swatch" style={{ background: "var(--bad)" }} />
              Atrasada / Bloqueada
            </span>
            <span className="tl-legend-item">
              <span className="tl-swatch" style={{ background: "var(--good)" }} />
              Completada
            </span>
            <span className="tl-legend-item">
              <span className="tl-swatch-line" />
              Hoy ({formatDateShort(todayIso)})
            </span>
          </div>

          <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
            Haz clic en cualquier barra para ver o editar fechas y horas.
          </span>
        </div>

        {allTasks.length === 0 ? (
          <div className="empty-state-clean">{emptyMessage}</div>
        ) : (
          <div className="tl-scroll">
            <div
              className="tl-board"
              style={{ minWidth: `calc(${boardTrackMinWidth}px + var(--tl-left-w, 270px))` }}
            >
              {/* Eje temporal superior */}
              <div className="tl-row-grid tl-header-row">
                <div className="tl-left-sticky">Tarea · Duración</div>
                <div className="tl-axis-track">
                  {ticks.map((tk) => (
                    <div
                      key={tk.ms}
                      className={`tl-tick ${tk.strong ? "tl-tick-strong" : ""}`}
                      style={{ left: `${tk.leftPct}%` }}
                    >
                      {tk.label}
                    </div>
                  ))}
                  {showToday ? (
                    <span className="tl-today-badge" style={{ left: `${todayLeftPct}%` }}>
                      Hoy
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Filas agrupadas */}
              {filteredGroups.map((group) => {
                const isCollapsed = Boolean(collapsed[group.id]);
                const gStart = group.tasks.reduce(
                  (min, t) => ((t.startDate || t.dueDate) < min ? t.startDate || t.dueDate : min),
                  group.tasks[0].startDate || group.tasks[0].dueDate
                );
                const gEnd = group.tasks.reduce(
                  (max, t) => ((t.dueDate || t.startDate) > max ? t.dueDate || t.startDate : max),
                  group.tasks[0].dueDate || group.tasks[0].startDate
                );
                const gDays = getDurationDays(gStart, gEnd);
                const gPos = getRangePos(gStart, gEnd);
                const gPct = Math.round(
                  group.tasks.reduce((a, t) => a + getTaskProgressPct(t), 0) /
                    group.tasks.length
                );

                return (
                  <React.Fragment key={group.id}>
                    {/* Encabezado de grupo / etapa */}
                    <div
                      className="tl-row-grid tl-group-row"
                      onClick={() => toggleGroup(group.id)}
                    >
                      <div className="tl-left-sticky">
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: 99,
                            background: group.color,
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 13,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {group.label}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--muted)" }}>
                            {group.tasks.length} tareas · {gDays}d · {gPct}%
                          </div>
                        </div>
                      </div>

                      <div className="tl-track-area" style={{ minHeight: 42 }}>
                        {weekends.map((wk) => (
                          <div
                            key={wk.key}
                            className="tl-weekend-band"
                            style={{ left: `${wk.leftPct}%`, width: `${wk.widthPct}%` }}
                          />
                        ))}
                        {showToday ? (
                          <div className="tl-today-line" style={{ left: `${todayLeftPct}%` }} />
                        ) : null}
                        <div
                          className="tl-group-summary-bar"
                          style={{
                            left: `${gPos.leftPct}%`,
                            width: `${gPos.widthPct}%`,
                            background: group.color,
                          }}
                        />
                      </div>
                    </div>

                    {/* Filas de tareas */}
                    {!isCollapsed
                      ? group.tasks.map((task, taskIdx) => {
                          const startIso = task.startDate || task.dueDate;
                          const endIso = task.dueDate || task.startDate;
                          const days = getDurationDays(startIso, endIso);
                          const pos = getRangePos(startIso, endIso);
                          const pct = getTaskProgressPct(task);
                          const color = getBarColor(task, group.color);
                          const owner = users.find((u) => u.id === task.assigneeIds[0]);
                          const isMilestone = days === 1;
                          const narrowBar = pos.widthPct < 13;

                          return (
                            <div
                              key={task.id}
                              className="tl-row-grid tl-task-row"
                              style={{ animationDelay: `${Math.min(taskIdx, 8) * 35}ms` }}
                            >
                              <div className="tl-left-sticky">
                                {owner ? (
                                  <span
                                    className="avatar"
                                    style={{
                                      background: owner.avatarColor,
                                      width: 24,
                                      height: 24,
                                      fontSize: 9.5,
                                    }}
                                    title={owner.fullName}
                                  >
                                    {owner.initials}
                                  </span>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={() => setSelectedTaskId(task.id)}
                                  style={{ textAlign: "left", minWidth: 0, flex: 1 }}
                                >
                                  <div
                                    style={{
                                      fontWeight: 650,
                                      fontSize: 12.5,
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    }}
                                  >
                                    {task.title}
                                  </div>
                                  <div
                                    className="mono"
                                    style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 1 }}
                                  >
                                    {days}d · {task.loggedHours}/{task.estimatedHours}h · {pct}%
                                  </div>
                                </button>
                              </div>

                              <div className="tl-track-area">
                                {weekends.map((wk) => (
                                  <div
                                    key={wk.key}
                                    className="tl-weekend-band"
                                    style={{ left: `${wk.leftPct}%`, width: `${wk.widthPct}%` }}
                                  />
                                ))}
                                {ticks.map((tk) => (
                                  <div
                                    key={tk.ms}
                                    style={{
                                      position: "absolute",
                                      top: 0,
                                      bottom: 0,
                                      left: `${tk.leftPct}%`,
                                      borderLeft: tk.strong
                                        ? "1px solid var(--edge)"
                                        : "1px dashed color-mix(in srgb, var(--line) 45%, transparent)",
                                      pointerEvents: "none",
                                    }}
                                  />
                                ))}
                                {showToday ? (
                                  <div
                                    className="tl-today-line"
                                    style={{ left: `${todayLeftPct}%` }}
                                  />
                                ) : null}

                                {/* Barra interactiva o hito diamante */}
                                <button
                                  type="button"
                                  className="tl-bar-btn"
                                  onClick={() => setSelectedTaskId(task.id)}
                                  onMouseEnter={(e) =>
                                    setHovered({ task, x: e.clientX, y: e.clientY })
                                  }
                                  onMouseMove={(e) =>
                                    setHovered({ task, x: e.clientX, y: e.clientY })
                                  }
                                  onMouseLeave={() => setHovered(null)}
                                  style={{
                                    left: `${pos.leftPct}%`,
                                    width: isMilestone ? "auto" : `${pos.widthPct}%`,
                                    background: isMilestone ? "transparent" : color,
                                    boxShadow: isMilestone ? "none" : undefined,
                                    padding: isMilestone ? 0 : undefined,
                                  }}
                                >
                                  {isMilestone ? (
                                    <span
                                      className="tl-milestone-diamond"
                                      style={{ background: color }}
                                    />
                                  ) : (
                                    <>
                                      <span
                                        className="tl-bar-progress"
                                        style={{ width: `${pct}%` }}
                                      />
                                      {!narrowBar ? (
                                        <span className="tl-bar-label">
                                          <span>
                                            {days}d · {task.estimatedHours}h
                                          </span>
                                          <span style={{ opacity: 0.85, fontWeight: 500 }}>
                                            ({pct}%)
                                          </span>
                                        </span>
                                      ) : null}
                                    </>
                                  )}
                                </button>

                                {(narrowBar || isMilestone) ? (
                                  <span
                                    className="tl-bar-outside-tag"
                                    style={{
                                      left: `calc(${Math.min(
                                        84,
                                        pos.leftPct + (isMilestone ? 2.4 : pos.widthPct)
                                      )}% + 8px)`,
                                    }}
                                  >
                                    {days}d · {task.estimatedHours}h · {formatDateShort(endIso).slice(0, 6)}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          );
                        })
                      : null}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Tooltip didáctico flotante */}
      {hovered ? (
        <div
          className="tl-tooltip"
          style={{
            left: Math.min(
              typeof window !== "undefined" ? window.innerWidth - 290 : 800,
              hovered.x + 14
            ),
            top: Math.max(12, hovered.y - 115),
          }}
        >
          <strong>{hovered.task.title}</strong>
          <div style={{ opacity: 0.82 }}>
            {hovered.task.status} · {getTaskSla(hovered.task).label}
          </div>
          <div className="tl-tooltip-grid">
            <div>
              <span className="tl-tooltip-k">Inicio</span>
              <span className="tl-tooltip-v">{formatDateShort(hovered.task.startDate)}</span>
            </div>
            <div>
              <span className="tl-tooltip-k">Entrega</span>
              <span className="tl-tooltip-v">{formatDateShort(hovered.task.dueDate)}</span>
            </div>
            <div>
              <span className="tl-tooltip-k">Duración</span>
              <span className="tl-tooltip-v mono">
                {getDurationDays(hovered.task.startDate, hovered.task.dueDate)} días
              </span>
            </div>
            <div>
              <span className="tl-tooltip-k">Tiempo</span>
              <span className="tl-tooltip-v mono">
                {hovered.task.loggedHours}h / {hovered.task.estimatedHours}h
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
