"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  Command,
  FolderKanban,
  LayoutDashboard,
  Pause,
  Plus,
  Search,
  Sparkles,
  Square,
  Timer,
  X,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";

export type WallPreset = "ash" | "aurora" | "tide" | "ember";

// ============================================================================
// 1. WALLPAPER SVG LAYER (.wall) — Curvas orgánicas estilo Pane
// ============================================================================
export function PaneWallpaper() {
  return (
    <div className="wall" aria-hidden="true">
      <svg
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="wa" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--wa1)" />
            <stop offset="100%" stopColor="var(--wa2)" />
          </linearGradient>
          <linearGradient id="wb" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--wb1)" />
            <stop offset="100%" stopColor="var(--wb2)" />
          </linearGradient>
          <linearGradient id="wc" x1="20%" y1="100%" x2="80%" y2="0%">
            <stop offset="0%" stopColor="var(--wc1)" />
            <stop offset="100%" stopColor="var(--wc2)" />
          </linearGradient>
        </defs>
        <path
          d="M-120,260 C240,120 560,420 960,230 C1280,80 1480,260 1720,160 L1720,1040 L-120,1040 Z"
          fill="url(#wa)"
        />
        <path
          d="M-120,540 C300,380 620,670 1020,460 C1340,290 1510,500 1720,410 L1720,1040 L-120,1040 Z"
          fill="url(#wb)"
        />
        <path
          d="M-120,760 C280,620 680,880 1120,690 C1380,580 1540,740 1720,670 L1720,1040 L-120,1040 Z"
          fill="url(#wc)"
        />
      </svg>
    </div>
  );
}

// ============================================================================
// 2. HOOK DE GLINT ESPECULAR SIGUIENDO EL CURSOR EN TARJETAS .glass / .card
// ============================================================================
export function useLiquidGlassPointer() {
  useEffect(() => {
    let raf = 0;
    const handleMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const target = (e.target as HTMLElement | null)?.closest(
          ".glass, .card, .kpi-card"
        ) as HTMLElement | null;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        target.style.setProperty("--gx", `${e.clientX - rect.left}px`);
        target.style.setProperty("--gy", `${e.clientY - rect.top}px`);
      });
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}

// ============================================================================
// 3. DYNAMIC ISLAND INTERACTIVA (Cronómetro en vivo & Notificaciones críticas)
// ============================================================================
export function DynamicIsland() {
  const {
    activeTimer,
    timerElapsedSeconds,
    stopTimerAndLog,
    tasks,
    setSelectedTaskId,
    notifications,
    setSelectedEventId,
    setActiveSection,
  } = useLineUp();

  const [expanded, setExpanded] = useState(false);

  const timerTask = activeTimer
    ? tasks.find((t) => t.id === activeTimer.taskId)
    : undefined;

  const latestUnread = notifications.find((n) => !n.read);

  if (!activeTimer && !latestUnread) return null;

  const fmtTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  return (
    <div className="dynamic-island-wrap">
      {!expanded ? (
        <button
          type="button"
          className="dynamic-island compact"
          onClick={() => setExpanded(true)}
          title="Expandir Dynamic Island"
        >
          {activeTimer ? (
            <>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 99,
                  background: "#f59e0b",
                  boxShadow: "0 0 10px #f59e0b",
                }}
              />
              <span style={{ fontSize: 12.5, fontWeight: 700 }}>En Foco</span>
              <span
                className="mono"
                style={{ fontSize: 12.5, fontWeight: 800, color: "#fbbf24" }}
              >
                {fmtTime(timerElapsedSeconds)}
              </span>
            </>
          ) : (
            <>
              <Sparkles size={13} style={{ color: "#7db4ff" }} />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 650,
                  maxWidth: 230,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {latestUnread?.title}
              </span>
            </>
          )}
        </button>
      ) : (
        <div className="dynamic-island expanded">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Timer size={16} style={{ color: "#fbbf24" }} />
              <span style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.9 }}>
                {activeTimer ? "Sesión de Foco Activa" : "Alerta Operativa"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              style={{
                width: 24,
                height: 24,
                borderRadius: 99,
                background: "rgba(255,255,255,0.12)",
                color: "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={13} />
            </button>
          </div>

          {activeTimer ? (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div
                  className="mono"
                  style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em" }}
                >
                  {fmtTime(timerElapsedSeconds)}
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    opacity: 0.82,
                    textAlign: "right",
                    maxWidth: 230,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {timerTask?.title || "Tarea operativa"}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                {timerTask ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTaskId(timerTask.id);
                      setExpanded(false);
                    }}
                    style={{
                      flex: 1,
                      padding: "7px 12px",
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.14)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 650,
                    }}
                  >
                    Abrir tarea
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    stopTimerAndLog();
                    setExpanded(false);
                  }}
                  style={{
                    flex: 1,
                    padding: "7px 12px",
                    borderRadius: 999,
                    background: "#ef4444",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 5,
                  }}
                >
                  <Square size={11} /> Guardar Horas
                </button>
              </div>
            </div>
          ) : latestUnread ? (
            <div>
              <div style={{ fontWeight: 750, fontSize: 14, marginBottom: 4 }}>
                {latestUnread.title}
              </div>
              <p style={{ fontSize: 12.5, opacity: 0.78, marginBottom: 12 }}>
                {latestUnread.body}
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                {latestUnread.eventId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEventId(latestUnread.eventId!);
                      setActiveSection("event-workspace");
                      setExpanded(false);
                    }}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 999,
                      background: "#1f6fe6",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    Ir al Evento
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  style={{
                    padding: "7px 12px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.14)",
                    color: "#fff",
                    fontSize: 12,
                  }}
                >
                  Cerrar
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. PALETA DE COMANDO RÁPIDA (⌘K / Ctrl+K)
// ============================================================================
export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    visibleEvents,
    visibleTasks,
    setSelectedEventId,
    setActiveSection,
    setSelectedTaskId,
    setIsNewEventModalOpen,
    setIsCopilotOpen,
  } = useLineUp();

  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const evs = visibleEvents
      .filter(
        (e) =>
          !q ||
          e.name.toLowerCase().includes(q) ||
          e.code.toLowerCase().includes(q)
      )
      .slice(0, 4);
    const tsks = visibleTasks
      .filter((t) => !q || t.title.toLowerCase().includes(q))
      .slice(0, 5);
    return { evs, tsks };
  }, [query, visibleEvents, visibleTasks]);

  if (!open) return null;

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 560 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 18px",
            borderBottom: "1px solid var(--sep)",
          }}
        >
          <Search size={17} style={{ color: "var(--text-3)" }} />
          <input
            autoFocus
            type="text"
            placeholder="Ir a evento, tarea, tablero o ejecutar acción..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: 14.5,
            }}
          />
          <span className="kbd-chip">ESC</span>
        </div>

        <div style={{ padding: 12, maxHeight: 400, overflowY: "auto", display: "grid", gap: 10 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button
              type="button"
              className="btn btn-glass btn-sm"
              onClick={() => {
                setActiveSection("dashboard");
                onClose();
              }}
            >
              <LayoutDashboard size={13} /> Inicio
            </button>
            <button
              type="button"
              className="btn btn-glass btn-sm"
              onClick={() => {
                setActiveSection("global-calendar");
                onClose();
              }}
            >
              <CalendarDays size={13} /> Calendario
            </button>
            <button
              type="button"
              className="btn btn-glass btn-sm"
              onClick={() => {
                setIsNewEventModalOpen(true);
                onClose();
              }}
            >
              <Plus size={13} /> Nuevo Evento
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setIsCopilotOpen(true);
                onClose();
              }}
            >
              <Bot size={13} /> Copiloto IA
            </button>
          </div>

          {results.evs.length > 0 ? (
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--text-3)",
                  padding: "4px 6px",
                  textTransform: "uppercase",
                }}
              >
                Eventos
              </div>
              {results.evs.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelectedEventId(ev.id);
                    setActiveSection("event-workspace");
                    onClose();
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 10px",
                    borderRadius: 10,
                    textAlign: "left",
                  }}
                  className="nav-item"
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <FolderKanban size={14} style={{ color: "var(--accent-ink)" }} />
                    <span>{ev.name}</span>
                  </span>
                  <span className="pill pill-slate mono">{ev.code}</span>
                </button>
              ))}
            </div>
          ) : null}

          {results.tsks.length > 0 ? (
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--text-3)",
                  padding: "4px 6px",
                  textTransform: "uppercase",
                }}
              >
                Tareas
              </div>
              {results.tsks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTaskId(t.id);
                    onClose();
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 10px",
                    borderRadius: 10,
                    textAlign: "left",
                  }}
                  className="nav-item"
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle2 size={14} style={{ color: "var(--green)" }} />
                    <span>{t.title}</span>
                  </span>
                  <span className="pill pill-blue">{t.status}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
