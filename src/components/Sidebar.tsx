"use client";

import React from "react";
import {
  Bot,
  CalendarDays,
  CheckSquare,
  FileSpreadsheet,
  FolderKanban,
  LayoutGrid,
  Plus,
  RotateCcw,
  Truck,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { ROLE_MATRIX } from "@/types/lineup";
import { computeEventProgress, getTaskSla } from "@/lib/formatters";

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const {
    currentUser,
    permissions,
    spaces,
    visibleEvents,
    visibleTasks,
    automations,
    activeSection,
    setActiveSection,
    selectedSpaceSlug,
    setSelectedSpaceSlug,
    selectedEventId,
    setSelectedEventId,
    setIsNewEventModalOpen,
    setIsCopilotOpen,
    tasks,
    resetDemoWorkspace,
  } = useLineUp();

  const myActionCount = visibleTasks.filter(
    (t) =>
      currentUser &&
      t.assigneeIds.includes(currentUser.id) &&
      t.status !== "Completada" &&
      t.status !== "Cancelada"
  ).length;

  const myOverdueCount = visibleTasks.filter(
    (t) =>
      currentUser &&
      t.assigneeIds.includes(currentUser.id) &&
      getTaskSla(t).level === "overdue"
  ).length;

  const enabledAutomations = automations.filter((a) => a.enabled).length;

  const goSection = (sec: typeof activeSection) => {
    setActiveSection(sec);
    onCloseMobile();
  };

  return (
    <>
      {/* RIEL CURVO ORGÁNICO DE ESCRITORIO (ESTILO ECHORA .rail) */}
      <aside className="rail-wrap no-print" aria-label="Navegación principal">
        <div className="rail">
          <div className="rail__body">
            {/* Curva orgánica superior (tangente continua y simétrica al riel) */}
            <svg
              className="rail__cap-top"
              viewBox="0 0 84 56"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 0 C0 24 84 18 84 56 L84 58 L0 58 Z"
                fill="currentColor"
              />
            </svg>
            {/* Curva orgánica inferior (espejo exacto de la superior) */}
            <svg
              className="rail__cap-bottom"
              viewBox="0 0 84 56"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 56 C0 32 84 38 84 0 L84 -2 L0 -2 Z"
                fill="currentColor"
              />
            </svg>

            {/* Logo Line Up (UP ↗) sobre el riel negro */}
            <button
              type="button"
              onClick={() => goSection(currentUser?.role === "proveedor" ? "vendors-hub" : "dashboard")}
              title="Line Up Entertainment · Inicio"
              style={{
                width: 48,
                height: 40,
                borderRadius: 12,
                background: "rgba(255,255,255,0.08)",
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
                display: "inline-flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                padding: "4px 5px",
              }}
            >
              <img
                src="/brand/lineup-mark-white.png"
                alt="Line Up"
                style={{ width: 38, height: "auto", display: "block", objectFit: "contain" }}
              />
              <span
                style={{
                  width: 14,
                  height: 2,
                  borderRadius: 99,
                  background: "var(--brand-red)",
                }}
              />
            </button>

            {/* Íconos principales del riel */}
            <nav className="rail__nav">
              {currentUser?.role !== "proveedor" ? (
                <>
                  <button
                    type="button"
                    id="nav-dashboard"
                    className={`rail__btn ${activeSection === "dashboard" ? "active" : ""}`}
                    onClick={() => goSection("dashboard")}
                    title="Dashboard Gerencial"
                  >
                    <LayoutGrid size={19} />
                  </button>

                  <button
                    type="button"
                    id="nav-my-work"
                    className={`rail__btn ${activeSection === "my-work" ? "active" : ""}`}
                    onClick={() => goSection("my-work")}
                    title="Mi Trabajo & Aprobaciones"
                  >
                    <CheckSquare size={19} />
                    {myActionCount > 0 ? (
                      <span
                        className="rail__dot-badge"
                        style={
                          myOverdueCount > 0
                            ? { background: "var(--bad)", color: "#fff" }
                            : undefined
                        }
                      >
                        {myActionCount}
                      </span>
                    ) : null}
                  </button>

                  <button
                    type="button"
                    id="nav-events-rail"
                    className={`rail__btn ${activeSection === "event-workspace" ? "active" : ""}`}
                    onClick={() => goSection("event-workspace")}
                    title="Espacio de Eventos (Lista, Kanban, Excel)"
                  >
                    <FolderKanban size={19} />
                  </button>

                  <button
                    type="button"
                    id="nav-global-calendar"
                    className={`rail__btn ${activeSection === "global-calendar" ? "active" : ""}`}
                    onClick={() => goSection("global-calendar")}
                    title="Calendario Maestro"
                  >
                    <CalendarDays size={19} />
                  </button>
                </>
              ) : null}

              {permissions.canViewCosts ? (
                <button
                  type="button"
                  id="nav-finance-hub"
                  className={`rail__btn ${activeSection === "finance-hub" ? "active" : ""}`}
                  onClick={() => goSection("finance-hub")}
                  title="Finanzas COP & Alegra"
                >
                  <Wallet size={19} />
                </button>
              ) : null}

              <button
                type="button"
                id="nav-vendors-hub"
                className={`rail__btn ${activeSection === "vendors-hub" ? "active" : ""}`}
                onClick={() => goSection("vendors-hub")}
                title="Proveedores, Artistas y Pagos (5 Soportes)"
              >
                <Truck size={19} />
              </button>

              {currentUser?.role !== "proveedor" ? (
                <>
                  <button
                    type="button"
                    id="nav-templates-intake"
                    className={`rail__btn ${activeSection === "templates-intake" ? "active" : ""}`}
                    onClick={() => goSection("templates-intake")}
                    title="Plantillas 1-Clic & Solicitudes Intake"
                  >
                    <FileSpreadsheet size={19} />
                  </button>

                  <button
                    type="button"
                    id="nav-automations"
                    className={`rail__btn ${activeSection === "automations" ? "active" : ""}`}
                    onClick={() => goSection("automations")}
                    title={`Automatizaciones (${enabledAutomations}/10 activas)`}
                  >
                    <Zap size={19} />
                  </button>
                </>
              ) : null}
            </nav>

            {/* Acción inferior: Copiloto IA + Restaurar */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
              <button
                type="button"
                className="rail__btn"
                onClick={() => setIsCopilotOpen(true)}
                title="Abrir Copiloto IA Line Up"
              >
                <Bot size={19} />
              </button>
              <button
                type="button"
                className="rail__btn"
                onClick={resetDemoWorkspace}
                title="Restaurar datos de demostración"
                style={{ width: 38, height: 38, opacity: 0.78 }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* DRAWER DESLIZABLE DE ESPACIOS, EVENTOS Y MENÚ MÓVIL */}
      {mobileOpen ? (
        <div className="drawer-backdrop" onClick={onCloseMobile}>
          <aside
            className="drawer-panel"
            style={{ width: "min(340px, 100vw)", margin: 10 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <img
                  src="/brand/lineup-logo-dark.png"
                  alt="Line Up Entertainment"
                  className="logo-light-only"
                  style={{ height: 24, width: "auto", maxWidth: 165, objectFit: "contain" }}
                />
                <img
                  src="/brand/lineup-logo-white.png"
                  alt="Line Up Entertainment"
                  className="logo-dark-only"
                  style={{ height: 24, width: "auto", maxWidth: 165, objectFit: "contain" }}
                />
                <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>
                  {currentUser ? ROLE_MATRIX[currentUser.role].label : "Workspace"}
                </div>
              </div>
              <button type="button" className="icon-btn" onClick={onCloseMobile}>
                <X size={16} />
              </button>
            </div>

            <div className="drawer-body" style={{ display: "grid", gap: 18 }}>
              {/* Módulos */}
              <div style={{ display: "grid", gap: 4 }}>
                <div className="field-label" style={{ textTransform: "uppercase", letterSpacing: "0.07em" }}>
                  Módulos de Operación
                </div>
                {[
                  { id: "dashboard" as const, label: "Dashboard Gerencial", hide: currentUser?.role === "proveedor" },
                  { id: "my-work" as const, label: `Mi Trabajo (${myActionCount})`, hide: currentUser?.role === "proveedor" },
                  { id: "event-workspace" as const, label: "Espacio de Eventos", hide: currentUser?.role === "proveedor" },
                  { id: "global-calendar" as const, label: "Calendario Maestro", hide: currentUser?.role === "proveedor" },
                  { id: "finance-hub" as const, label: "Finanzas COP & Alegra", hide: !permissions.canViewCosts },
                  { id: "vendors-hub" as const, label: "Proveedores, Artistas y Pagos", hide: false },
                  { id: "templates-intake" as const, label: "Plantillas & Intake", hide: currentUser?.role === "proveedor" },
                  { id: "automations" as const, label: `Automatizaciones (${enabledAutomations}/10)`, hide: currentUser?.role === "proveedor" },
                ]
                  .filter((i) => !i.hide)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goSection(item.id)}
                      className={`btn btn-sm ${
                        activeSection === item.id ? "btn-primary" : "btn-subtle"
                      }`}
                      style={{ justifyContent: "flex-start" }}
                    >
                      {item.label}
                    </button>
                  ))}
              </div>

              {/* Nivel 2: Espacios */}
              {currentUser?.role !== "proveedor" ? (
                <div style={{ display: "grid", gap: 6 }}>
                  <div className="field-label" style={{ textTransform: "uppercase", letterSpacing: "0.07em" }}>
                    Nivel 2 · Espacios / Áreas
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${selectedSpaceSlug === "all" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => setSelectedSpaceSlug("all")}
                    >
                      Todas
                    </button>
                    {spaces.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        className={`btn btn-sm ${selectedSpaceSlug === sp.slug ? "btn-primary" : "btn-secondary"}`}
                        onClick={() => setSelectedSpaceSlug(sp.slug)}
                      >
                        <span className="space-dot" style={{ background: sp.color }} />
                        {sp.shortName}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Nivel 4: Eventos */}
              <div style={{ display: "grid", gap: 6 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span className="field-label" style={{ margin: 0, textTransform: "uppercase", letterSpacing: "0.07em" }}>
                    Nivel 4 · Eventos ({visibleEvents.length})
                  </span>
                  {permissions.canCreateEdit ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        onCloseMobile();
                        setIsNewEventModalOpen(true);
                      }}
                    >
                      <Plus size={12} /> Nuevo
                    </button>
                  ) : null}
                </div>

                {visibleEvents.map((ev) => {
                  const pct = computeEventProgress(
                    tasks.filter((t) => t.eventId === ev.id)
                  );
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        setSelectedEventId(ev.id);
                        setActiveSection(
                          currentUser?.role === "proveedor"
                            ? "vendors-hub"
                            : "event-workspace"
                        );
                        onCloseMobile();
                      }}
                      className="tt-item"
                      style={{
                        textAlign: "left",
                        border:
                          activeSection === "event-workspace" && selectedEventId === ev.id
                            ? "1.5px solid var(--accent)"
                            : "none",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted)" }}>
                        <span className="mono">{ev.code}</span>
                        <span className="mono" style={{ fontWeight: 700 }}>{pct}%</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 13, marginTop: 2 }}>
                        {ev.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
