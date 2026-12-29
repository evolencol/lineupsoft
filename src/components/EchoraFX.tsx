"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Search,
  Square,
  Timer,
  X,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";

// ============================================================================
// 1. FONDO EXTERIOR VECTORIAL ECHORA (.ground-canvas)
// ============================================================================
export function EchoraGroundBackdrop() {
  return (
    <div className="ground-canvas" aria-hidden="true">
      <svg
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-80,180 C280,40 620,340 1040,170 C1300,65 1480,180 1680,110"
          fill="none"
          stroke="var(--ground-line)"
          strokeWidth="1.6"
        />
        <path
          d="M-80,460 C320,320 680,580 1120,420 C1380,325 1520,470 1680,390"
          fill="none"
          stroke="var(--ground-line)"
          strokeWidth="1.4"
        />
        <path
          d="M-80,790 C360,640 740,910 1180,730 C1400,640 1540,760 1680,690"
          fill="none"
          stroke="var(--ground-line)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

// ============================================================================
// 2. MOTOR DE APARIENCIA ECHORA (5 Paletas, 6 Fondos, Solid/Glass, Full/Calm)
// ============================================================================
const PALETTES = [
  { id: "slate", label: "Line Up (Negro & Rojo)", swatch: "#111113" },
  { id: "tide", label: "Carbón & Rojo", swatch: "#1f1f23" },
  { id: "harbour", label: "Grafito", swatch: "#3f3f46" },
  { id: "fern", label: "Ceniza", swatch: "#52525b" },
  { id: "ember", label: "Rojo Editorial", swatch: "#dc2626" },
] as const;

const GROUNDS = [
  { id: "seafoam", label: "Estudio", swatch: "#ebebed" },
  { id: "stone", label: "Piedra", swatch: "#e5e5e7" },
  { id: "sand", label: "Blanco", swatch: "#f3f3f4" },
  { id: "sage", label: "Plata", swatch: "#e2e2e5" },
  { id: "sky", label: "Humo", swatch: "#dcdce0" },
  { id: "clay", label: "Rubor", swatch: "#efe9e9" },
] as const;

export function AppearanceModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    theme,
    setThemeMode,
    palette,
    setPalette,
    ground,
    setGround,
    surface,
    setSurface,
    motion,
    setMotion,
  } = useLineUp();

  if (!open) return null;

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 480 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Apariencia del Estudio</h3>
            <p style={{ fontSize: 12.5, color: "var(--muted)" }}>
              Personaliza paleta, fondo exterior, superficies y animaciones
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ display: "grid", gap: 18 }}>
          <div>
            <div className="field-label">Modo de color</div>
            <div className="seg" style={{ width: "100%" }}>
              <button
                type="button"
                className={`seg-btn ${theme === "light" ? "active" : ""}`}
                style={{ flex: 1 }}
                onClick={(e) =>
                  setThemeMode("light", { x: e.clientX, y: e.clientY })
                }
              >
                Claro
              </button>
              <button
                type="button"
                className={`seg-btn ${theme === "dark" ? "active" : ""}`}
                style={{ flex: 1 }}
                onClick={(e) =>
                  setThemeMode("dark", { x: e.clientX, y: e.clientY })
                }
              >
                Oscuro
              </button>
            </div>
          </div>

          <div>
            <div className="field-label">Paleta de color (Riel y Acento)</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPalette(p.id)}
                  className={`btn btn-sm ${
                    palette === p.id ? "btn-primary" : "btn-secondary"
                  }`}
                >
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 99,
                      background: p.swatch,
                      border: "1.5px solid rgba(255,255,255,0.7)",
                    }}
                  />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="field-label">Tinte del lienzo exterior</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {GROUNDS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGround(g.id)}
                  className={`btn btn-sm ${
                    ground === g.id ? "btn-primary" : "btn-secondary"
                  }`}
                >
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 99,
                      background: g.swatch,
                      border: "1px solid rgba(0,0,0,0.16)",
                    }}
                  />
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-grid-2">
            <div>
              <div className="field-label">Superficie de tarjetas</div>
              <div className="seg" style={{ width: "100%" }}>
                <button
                  type="button"
                  className={`seg-btn ${surface === "solid" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => setSurface("solid")}
                >
                  Sólida
                </button>
                <button
                  type="button"
                  className={`seg-btn ${surface === "glass" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => setSurface("glass")}
                >
                  Cristal
                </button>
              </div>
            </div>

            <div>
              <div className="field-label">Movimiento y transiciones</div>
              <div className="seg" style={{ width: "100%" }}>
                <button
                  type="button"
                  className={`seg-btn ${motion === "full" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => setMotion("full")}
                >
                  Completo
                </button>
                <button
                  type="button"
                  className={`seg-btn ${motion === "calm" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => setMotion("calm")}
                >
                  Calmado
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. PÍLDORA ACTIVA DE CRONÓMETRO EN VIVO
// ============================================================================
export function LiveTimerPill() {
  const {
    activeTimer,
    timerElapsedSeconds,
    stopTimerAndLog,
    tasks,
    setSelectedTaskId,
  } = useLineUp();

  if (!activeTimer) return null;
  const task = tasks.find((t) => t.id === activeTimer.taskId);
  const mins = Math.floor(timerElapsedSeconds / 60);
  const secs = timerElapsedSeconds % 60;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 55,
        background: "var(--tip-bg)",
        color: "var(--tip-ink)",
        borderRadius: 999,
        padding: "8px 10px 8px 16px",
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        boxShadow: "var(--shadow-lg)",
      }}
    >
      <Timer size={15} />
      <span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>
        {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
      </span>
      <button
        type="button"
        onClick={() => task && setSelectedTaskId(task.id)}
        style={{
          fontSize: 12.5,
          maxWidth: 180,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          opacity: 0.9,
        }}
      >
        {task?.title || "Sesión de tiempo"}
      </button>
      <button
        type="button"
        onClick={() => stopTimerAndLog()}
        style={{
          background: "var(--bad)",
          color: "#fff",
          borderRadius: 999,
          padding: "5px 11px",
          fontSize: 11.5,
          fontWeight: 700,
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        <Square size={10} /> Guardar
      </button>
    </div>
  );
}

// ============================================================================
// 4. PALETA DE COMANDO RÁPIDA ECHORA (.finder · ⌘K)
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
        style={{ maxWidth: 590 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 18px",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <Search size={17} style={{ color: "var(--muted)" }} />
          <input
            autoFocus
            type="text"
            placeholder="Buscar evento (EVT-2026), tarea, vista o acción..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: 15,
            }}
          />
          <span className="pill pill-slate mono" style={{ fontSize: 10.5 }}>
            ESC
          </span>
        </div>

        <div
          style={{
            padding: 14,
            maxHeight: 410,
            overflowY: "auto",
            display: "grid",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() => {
                setActiveSection("dashboard");
                onClose();
              }}
            >
              <LayoutDashboard size={13} /> Dashboard
            </button>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() => {
                setActiveSection("global-calendar");
                onClose();
              }}
            >
              <CalendarDays size={13} /> Calendario
            </button>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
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
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                  color: "var(--muted)",
                  marginBottom: 6,
                }}
              >
                Eventos / Tableros
              </div>
              <div style={{ display: "grid", gap: 4 }}>
                {results.evs.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      setSelectedEventId(ev.id);
                      setActiveSection("event-workspace");
                      onClose();
                    }}
                    className="tt-item"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      textAlign: "left",
                      padding: "9px 12px",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                      <FolderKanban size={15} style={{ color: "var(--accent)" }} />
                      <span>{ev.name}</span>
                    </span>
                    <span className="pill pill-brand mono">{ev.code}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {results.tsks.length > 0 ? (
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                  color: "var(--muted)",
                  marginBottom: 6,
                }}
              >
                Tareas
              </div>
              <div style={{ display: "grid", gap: 4 }}>
                {results.tsks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedTaskId(t.id);
                      onClose();
                    }}
                    className="tt-item"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      textAlign: "left",
                      padding: "9px 12px",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                      <CheckCircle2 size={15} style={{ color: "var(--good)" }} />
                      <span>{t.title}</span>
                    </span>
                    <span className="pill pill-blue">{t.status}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
