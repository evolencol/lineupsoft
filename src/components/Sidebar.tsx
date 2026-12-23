"use client";

import React from "react";
import {
  CalendarDays,
  CheckSquare,
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  Plus,
  RotateCcw,
  Truck,
  Wallet,
  Zap,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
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
    onCloseMobile();
  };

  return (
    <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-brand">
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div className="brand-logo">LU</div>
          <div className="brand-titles">
            <span className="brand-name">Line Up Entretenimiento</span>
            <span className="brand-sub">Nivel 1 · Workspace Central</span>
          </div>
        </div>
      </div>

      {/* Vistas Globales */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">
          <span>Operación Central</span>
        </div>

        {currentUser?.role !== "proveedor" ? (
          <>
            <button
              type="button"
              id="nav-dashboard"
              className={`nav-item ${activeSection === "dashboard" ? "active" : ""}`}
              onClick={() => goSection("dashboard")}
            >
              <span className="nav-item-left">
                <LayoutDashboard size={16} />
                <span className="nav-item-text">Dashboard Gerencial</span>
              </span>
            </button>

            <button
              type="button"
              id="nav-my-work"
              className={`nav-item ${activeSection === "my-work" ? "active" : ""}`}
              onClick={() => goSection("my-work")}
            >
              <span className="nav-item-left">
                <CheckSquare size={16} />
                <span className="nav-item-text">Mi Trabajo</span>
              </span>
              {myActionCount > 0 ? (
                <span
                  className="nav-badge"
                  style={
                    myOverdueCount > 0
                      ? { background: "hsl(352, 78%, 50%)" }
                      : undefined
                  }
                >
                  {myActionCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              id="nav-global-calendar"
              className={`nav-item ${activeSection === "global-calendar" ? "active" : ""}`}
              onClick={() => goSection("global-calendar")}
            >
              <span className="nav-item-left">
                <CalendarDays size={16} />
                <span className="nav-item-text">Calendario Maestro</span>
              </span>
            </button>
          </>
        ) : null}

        {permissions.canViewCosts ? (
          <button
            type="button"
            id="nav-finance-hub"
            className={`nav-item ${activeSection === "finance-hub" ? "active" : ""}`}
            onClick={() => goSection("finance-hub")}
          >
            <span className="nav-item-left">
              <Wallet size={16} />
              <span className="nav-item-text">Finanzas & Pagos COP</span>
            </span>
          </button>
        ) : null}

        <button
          type="button"
          id="nav-vendors-hub"
          className={`nav-item ${activeSection === "vendors-hub" ? "active" : ""}`}
          onClick={() => goSection("vendors-hub")}
        >
          <span className="nav-item-left">
            <Truck size={16} />
            <span className="nav-item-text">Proveedores & Soportes</span>
          </span>
        </button>

        {currentUser?.role !== "proveedor" ? (
          <>
            <button
              type="button"
              id="nav-templates-intake"
              className={`nav-item ${activeSection === "templates-intake" ? "active" : ""}`}
              onClick={() => goSection("templates-intake")}
            >
              <span className="nav-item-left">
                <FileSpreadsheet size={16} />
                <span className="nav-item-text">Plantillas & Intake</span>
              </span>
            </button>

            <button
              type="button"
              id="nav-automations"
              className={`nav-item ${activeSection === "automations" ? "active" : ""}`}
              onClick={() => goSection("automations")}
            >
              <span className="nav-item-left">
                <Zap size={16} />
                <span className="nav-item-text">Automatizaciones</span>
              </span>
              <span className="nav-badge">{enabledAutomations}/10</span>
            </button>
          </>
        ) : null}
      </div>

      {/* Nivel 2: Espacios / Departamentos */}
      {currentUser?.role !== "proveedor" ? (
        <div className="sidebar-section">
          <div className="sidebar-section-label">
            <span>Nivel 2 · Espacios / Áreas</span>
          </div>

          <button
            type="button"
            className={`nav-item ${selectedSpaceSlug === "all" ? "active" : ""}`}
            style={{ padding: "6px 10px", fontSize: 12.5 }}
            onClick={() => setSelectedSpaceSlug("all")}
          >
            <span className="nav-item-left">
              <span
                className="space-dot"
                style={{ background: "hsl(174, 72%, 45%)" }}
              />
              <span className="nav-item-text">Todas las áreas</span>
            </span>
          </button>

          {spaces.map((sp) => (
            <button
              key={sp.id}
              type="button"
              className={`nav-item ${selectedSpaceSlug === sp.slug ? "active" : ""}`}
              style={{ padding: "6px 10px", fontSize: 12.5 }}
              onClick={() => setSelectedSpaceSlug(sp.slug)}
            >
              <span className="nav-item-left">
                <span className="space-dot" style={{ background: sp.color }} />
                <span className="nav-item-text">{sp.name}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Nivel 4: Proyectos / Eventos */}
      <div className="sidebar-section" style={{ flex: 1 }}>
        <div className="sidebar-section-label">
          <span>Nivel 4 · Eventos ({visibleEvents.length})</span>
          {permissions.canCreateEdit ? (
            <button
              type="button"
              id="sidebar-new-event-btn"
              onClick={() => setIsNewEventModalOpen(true)}
              style={{
                color: "#fff",
                background: "rgba(255,255,255,0.14)",
                borderRadius: 5,
                padding: "2px 6px",
                fontSize: 11,
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
              }}
              title="Crear nuevo evento"
            >
              <Plus size={12} /> Nuevo
            </button>
          ) : null}
        </div>

        {visibleEvents.map((ev) => {
          const evTasks = tasks.filter((t) => t.eventId === ev.id);
          const pct = computeEventProgress(evTasks);
          const isSelected =
            activeSection === "event-workspace" && selectedEventId === ev.id;

          return (
            <button
              key={ev.id}
              type="button"
              id={`sidebar-event-${ev.id}`}
              className={`nav-item ${isSelected ? "active" : ""}`}
              onClick={() => {
                setSelectedEventId(ev.id);
                setActiveSection(
                  currentUser?.role === "proveedor"
                    ? "vendors-hub"
                    : "event-workspace"
                );
                onCloseMobile();
              }}
            >
              <span className="nav-item-left">
                <FolderKanban size={15} style={{ flexShrink: 0 }} />
                <span style={{ minWidth: 0 }}>
                  <span
                    className="mono"
                    style={{
                      display: "block",
                      fontSize: 10,
                      opacity: 0.78,
                    }}
                  >
                    {ev.code} · {ev.status}
                  </span>
                  <span
                    className="nav-item-text"
                    style={{ display: "block", fontSize: 12.5 }}
                  >
                    {ev.name}
                  </span>
                </span>
              </span>
              <span className="nav-badge mono" style={{ fontSize: 10.5 }}>
                {pct}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Pie de Sidebar: Restaurar demo */}
      <div
        style={{
          padding: "10px 12px 14px",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 11.5,
          color: "var(--text-sidebar-muted)",
        }}
      >
        <span>GMT-5 · COP</span>
        <button
          type="button"
          onClick={resetDemoWorkspace}
          style={{
            color: "var(--text-sidebar-muted)",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11.5,
          }}
          title="Restaurar datos iniciales de demostración"
        >
          <RotateCcw size={12} /> Restaurar demo
        </button>
      </div>
    </aside>
  );
}
