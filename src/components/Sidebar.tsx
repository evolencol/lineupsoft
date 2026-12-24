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
    onCloseMobile();
  };

  return (
    <aside className={`sidebar glass glass--chrome ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-brand" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div className="brand-logo">LU</div>
          <div className="brand-titles">
            <span className="brand-name">Line Up OS</span>
            <span className="brand-sub">Entretenimiento S.A.S.</span>
          </div>
        </div>
        <button
          type="button"
          className="icon-btn sidebar-mobile-close"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          style={{ width: 32, height: 32 }}
        >
          <X size={15} />
        </button>
      </div>

      {/* Navegación principal con lente líquido deslizante */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">
          <span>Operación</span>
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
                <LayoutDashboard size={15} />
                <span className="nav-item-text">Inicio</span>
              </span>
            </button>

            <button
              type="button"
              id="nav-my-work"
              className={`nav-item ${activeSection === "my-work" ? "active" : ""}`}
              onClick={() => goSection("my-work")}
            >
              <span className="nav-item-left">
                <CheckSquare size={15} />
                <span className="nav-item-text">Mi Trabajo</span>
              </span>
              {myActionCount > 0 ? (
                <span
                  className="nav-badge"
                  style={
                    myOverdueCount > 0
                      ? { background: "var(--danger)", color: "#fff" }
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
                <CalendarDays size={15} />
                <span className="nav-item-text">Calendario</span>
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
              <Wallet size={15} />
              <span className="nav-item-text">Finanzas COP</span>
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
            <Truck size={15} />
            <span className="nav-item-text">Proveedores & Pagos</span>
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
                <FileSpreadsheet size={15} />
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
                <Zap size={15} />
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
            <span>Espacios / Áreas</span>
          </div>

          <button
            type="button"
            className={`nav-item ${selectedSpaceSlug === "all" ? "active" : ""}`}
            style={{ padding: "6px 11px", fontSize: 12.5 }}
            onClick={() => setSelectedSpaceSlug("all")}
          >
            <span className="nav-item-left">
              <span className="space-dot" style={{ background: "var(--teal)" }} />
              <span className="nav-item-text">Todas las áreas</span>
            </span>
          </button>

          {spaces.map((sp) => (
            <button
              key={sp.id}
              type="button"
              className={`nav-item ${selectedSpaceSlug === sp.slug ? "active" : ""}`}
              style={{ padding: "6px 11px", fontSize: 12.5 }}
              onClick={() => setSelectedSpaceSlug(sp.slug)}
            >
              <span className="nav-item-left">
                <span className="space-dot" style={{ background: sp.color }} />
                <span className="nav-item-text">{sp.shortName}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Nivel 4: Eventos Fijados */}
      <div className="sidebar-section" style={{ flex: 1 }}>
        <div className="sidebar-section-label">
          <span>Eventos ({visibleEvents.length})</span>
          {permissions.canCreateEdit ? (
            <button
              type="button"
              id="sidebar-new-event-btn"
              onClick={() => setIsNewEventModalOpen(true)}
              style={{
                color: "var(--text)",
                background: "var(--fill)",
                borderRadius: 999,
                padding: "2px 8px",
                fontSize: 11,
                fontWeight: 650,
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
              }}
              title="Crear nuevo evento"
            >
              <Plus size={11} /> Nuevo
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
                <FolderKanban
                  size={14}
                  style={{ flexShrink: 0, color: "var(--accent-ink)" }}
                />
                <span style={{ minWidth: 0 }}>
                  <span
                    className="mono"
                    style={{
                      display: "block",
                      fontSize: 10,
                      color: "var(--text-3)",
                    }}
                  >
                    {ev.code}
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

      {/* Pie del Sidebar estilo Pane (.side__me) */}
      <div
        style={{
          paddingTop: 10,
          borderTop: "1px solid var(--sep)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {currentUser ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "6px 8px",
              borderRadius: 16,
              background: "var(--fill-hover)",
            }}
          >
            <span
              className="avatar"
              style={{
                background: currentUser.avatarColor,
                width: 32,
                height: 32,
              }}
            >
              {currentUser.initials}
            </span>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentUser.fullName}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-3)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {ROLE_MATRIX[currentUser.role].label}
              </div>
            </div>
          </div>
        ) : null}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 6px",
            fontSize: 11,
            color: "var(--text-3)",
          }}
        >
          <span>COP · GMT-5</span>
          <button
            type="button"
            onClick={resetDemoWorkspace}
            style={{
              color: "var(--text-3)",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: 11,
            }}
          >
            <RotateCcw size={11} /> Restaurar
          </button>
        </div>
      </div>
    </aside>
  );
}
