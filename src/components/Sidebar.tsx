"use client";

import React from "react";
import {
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
    if (typeof window !== "undefined" && window.innerWidth <= 760) {
      onCloseMobile();
    }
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

            {/* Acción inferior: Restaurar */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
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

      {/* BARRA LATERAL INTEGRADA JUNTO AL RIEL NEGRO (PUSH EN ESCRITORIO · DRAWER EN MÓVIL) */}
      <div
        className={`sidebar-backdrop ${mobileOpen ? "is-open" : ""}`}
        aria-hidden={!mobileOpen}
        onClick={onCloseMobile}
      >
        <aside
          className="sidebar-panel"
          aria-label="Menú de navegación por secciones"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sidebar-header">
            <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
              <img
                src="/brand/lineup-logo-dark.png"
                alt="Line Up Entertainment"
                className="sidebar-mobile-logo"
                style={{ height: 20, width: "auto", maxWidth: 146, objectFit: "contain" }}
              />
              <span className="sidebar-desktop-title">Navegación</span>
              <div style={{ fontSize: 11.5, color: "var(--muted)", fontWeight: 600 }}>
                {currentUser ? ROLE_MATRIX[currentUser.role].label : "Workspace"}
              </div>
            </div>
            <button type="button" className="icon-btn" style={{ width: 32, height: 32, flexShrink: 0 }} onClick={onCloseMobile} title="Cerrar menú">
              <X size={15} />
            </button>
          </div>

          <div className="sidebar-body">
              {/* Sección: Principal */}
              {currentUser?.role !== "proveedor" ? (
                <section className="snav-section">
                  <div className="snav-heading">Principal</div>
                  <div className="snav-list">
                    <button
                      type="button"
                      className={`snav-item ${activeSection === "dashboard" ? "active" : ""}`}
                      onClick={() => goSection("dashboard")}
                    >
                      <LayoutGrid size={16} />
                      <span>Dashboard</span>
                    </button>
                    <button
                      type="button"
                      className={`snav-item ${activeSection === "my-work" ? "active" : ""}`}
                      onClick={() => goSection("my-work")}
                    >
                      <CheckSquare size={16} />
                      <span>Mi Trabajo</span>
                      {myActionCount > 0 ? (
                        <span className={`snav-badge ${myOverdueCount > 0 ? "is-alert" : ""}`}>
                          {myActionCount}
                        </span>
                      ) : null}
                    </button>
                    <button
                      type="button"
                      className={`snav-item ${activeSection === "event-workspace" ? "active" : ""}`}
                      onClick={() => goSection("event-workspace")}
                    >
                      <FolderKanban size={16} />
                      <span>Eventos</span>
                    </button>
                    <button
                      type="button"
                      className={`snav-item ${activeSection === "global-calendar" ? "active" : ""}`}
                      onClick={() => goSection("global-calendar")}
                    >
                      <CalendarDays size={16} />
                      <span>Calendario</span>
                    </button>
                  </div>
                </section>
              ) : null}

              {/* Sección: Finanzas y Proveedores */}
              <section className="snav-section">
                <div className="snav-heading">Finanzas y Proveedores</div>
                <div className="snav-list">
                  {permissions.canViewCosts ? (
                    <button
                      type="button"
                      className={`snav-item ${activeSection === "finance-hub" ? "active" : ""}`}
                      onClick={() => goSection("finance-hub")}
                    >
                      <Wallet size={16} />
                      <span>Finanzas & Alegra</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={`snav-item ${activeSection === "vendors-hub" ? "active" : ""}`}
                    onClick={() => goSection("vendors-hub")}
                  >
                    <Truck size={16} />
                    <span>Proveedores y Pagos</span>
                  </button>
                </div>
              </section>

              {/* Sección: Herramientas */}
              {currentUser?.role !== "proveedor" ? (
                <section className="snav-section">
                  <div className="snav-heading">Herramientas</div>
                  <div className="snav-list">
                    <button
                      type="button"
                      className={`snav-item ${activeSection === "templates-intake" ? "active" : ""}`}
                      onClick={() => goSection("templates-intake")}
                    >
                      <FileSpreadsheet size={16} />
                      <span>Plantillas & Intake</span>
                    </button>
                    <button
                      type="button"
                      className={`snav-item ${activeSection === "automations" ? "active" : ""}`}
                      onClick={() => goSection("automations")}
                    >
                      <Zap size={16} />
                      <span>Automatizaciones</span>
                      <span className="snav-badge">{enabledAutomations}/10</span>
                    </button>
                  </div>
                </section>
              ) : null}

              {/* Sección: Áreas */}
              {currentUser?.role !== "proveedor" ? (
                <section className="snav-section">
                  <div className="snav-heading">Áreas</div>
                  <div className="snav-chips">
                    <button
                      type="button"
                      className={`snav-chip ${selectedSpaceSlug === "all" ? "active" : ""}`}
                      onClick={() => setSelectedSpaceSlug("all")}
                    >
                      Todas
                    </button>
                    {spaces.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        className={`snav-chip ${selectedSpaceSlug === sp.slug ? "active" : ""}`}
                        onClick={() => setSelectedSpaceSlug(sp.slug)}
                      >
                        <span className="space-dot" style={{ background: sp.color }} />
                        {sp.shortName}
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Sección: Eventos activos */}
              <section className="snav-section">
                <div className="snav-heading-row">
                  <span className="snav-heading" style={{ margin: 0 }}>
                    Eventos activos ({visibleEvents.length})
                  </span>
                  {permissions.canCreateEdit ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ height: 26, padding: "0 9px", fontSize: 11, borderRadius: 9 }}
                      onClick={() => {
                        onCloseMobile();
                        setIsNewEventModalOpen(true);
                      }}
                    >
                      <Plus size={11} /> Nuevo
                    </button>
                  ) : null}
                </div>

                <div className="snav-list">
                  {visibleEvents.map((ev) => {
                    const pct = computeEventProgress(
                      tasks.filter((t) => t.eventId === ev.id)
                    );
                    const isActive =
                      activeSection === "event-workspace" && selectedEventId === ev.id;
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
                          if (typeof window !== "undefined" && window.innerWidth <= 760) {
                            onCloseMobile();
                          }
                        }}
                        className={`snav-event ${isActive ? "active" : ""}`}
                      >
                        <div className="snav-event__meta">
                          <span className="mono">{ev.code}</span>
                          <span className="mono" style={{ fontWeight: 700 }}>{pct}%</span>
                        </div>
                        <div className="snav-event__title">{ev.name}</div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </aside>
        </div>
    </>
  );
}
