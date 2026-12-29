"use client";

import React, { useState } from "react";
import {
  Bell,
  Download,
  FolderKanban,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings2,
  Shield,
  Sun,
  Truck,
  Wallet,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { ROLE_MATRIX } from "@/types/lineup";
import { computeEventProgress, downloadCsvFile } from "@/lib/formatters";

export function Topbar({
  onToggleMobileSidebar,
  onOpenCommandPalette,
  onOpenAppearance,
}: {
  onToggleMobileSidebar: () => void;
  onOpenCommandPalette: () => void;
  onOpenAppearance: () => void;
}) {
  const {
    currentUser,
    users,
    permissions,
    theme,
    setThemeMode,
    visibleEvents,
    visibleTasks,
    expenses,
    notifications,
    markAllNotificationsRead,
    activeSection,
    setActiveSection,
    setSelectedEventId,
    setSelectedTaskId,
    setIsNewEventModalOpen,
    loginAsDemoUser,
    logout,
    pushToast,
  } = useLineUp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleQuickExportCsv = () => {
    if (!permissions.canExport) {
      pushToast({
        type: "error",
        title: "Exportación restringida",
        detail: "Tu rol no tiene habilitado el permiso de exportación (Matriz 2.2).",
      });
      return;
    }
    const headers = [
      "Codigo",
      "Evento",
      "Cliente",
      "Estado",
      "Avance %",
      "Fecha Fin",
      ...(permissions.canViewCosts ? ["Presupuesto COP", "Gasto Real COP"] : []),
    ];
    const rows = visibleEvents.map((ev) => {
      const pct = computeEventProgress(
        visibleTasks.filter((t) => t.eventId === ev.id)
      );
      const spent = expenses
        .filter((x) => x.eventId === ev.id && x.approvalStatus !== "Rechazado")
        .reduce((a, b) => a + b.amountCop, 0);
      return [
        ev.code,
        ev.name,
        ev.clientName,
        ev.status,
        pct,
        ev.endDate,
        ...(permissions.canViewCosts ? [ev.approvedBudgetCop, spent] : []),
      ];
    });
    downloadCsvFile("LineUp_Eventos_Resumen.csv", headers, rows);
    pushToast({
      type: "success",
      title: "Datos exportados (.csv)",
      detail: "Compatible con Excel y Alegra ERP.",
    });
  };

  return (
    <header className="echora-top no-print">
      {/* Izquierda: Menú móvil + Pestañas editoriales subrayadas estilo Echora */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleMobileSidebar}
          aria-label="Abrir espacios y eventos"
          title="Espacios, Departamentos y Lista de Eventos"
        >
          <Menu size={17} />
        </button>

        <span className="topbar-brand">
          <img
            src="/brand/lineup-logo-dark.png"
            alt="Line Up Entertainment"
            className="logo-light-only"
            style={{ height: 20, width: "auto", objectFit: "contain" }}
          />
          <img
            src="/brand/lineup-logo-white.png"
            alt="Line Up Entertainment"
            className="logo-dark-only"
            style={{ height: 20, width: "auto", objectFit: "contain" }}
          />
        </span>

        <nav className="top-nav-links" aria-label="Secciones principales">
          {currentUser?.role !== "proveedor" ? (
            <>
              <button
                type="button"
                className={`pnav-btn ${activeSection === "dashboard" ? "active" : ""}`}
                onClick={() => setActiveSection("dashboard")}
              >
                <LayoutGrid size={15} /> Dashboard
              </button>
              <button
                type="button"
                className={`pnav-btn ${activeSection === "event-workspace" ? "active" : ""}`}
                onClick={() => setActiveSection("event-workspace")}
              >
                <FolderKanban size={15} /> Eventos
              </button>
            </>
          ) : null}

          {permissions.canViewCosts ? (
            <button
              type="button"
              className={`pnav-btn ${activeSection === "finance-hub" ? "active" : ""}`}
              onClick={() => setActiveSection("finance-hub")}
            >
              <Wallet size={15} /> Finanzas
            </button>
          ) : null}

          <button
            type="button"
            className={`pnav-btn ${activeSection === "vendors-hub" ? "active" : ""}`}
            onClick={() => setActiveSection("vendors-hub")}
          >
            <Truck size={15} /> Proveedores
          </button>
        </nav>
      </div>

      {/* Derecha: Buscar, Switch Light/Dark, Notificaciones, Apariencia, Export CSV, + Nuevo Evento, Usuario */}
      <div className="top-right-tools">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenCommandPalette}
          title="Buscar rápido (⌘K)"
          aria-label="Buscar"
        >
          <Search size={16} />
        </button>

        {/* Interruptor Light / Dark con View Transitions circular */}
        <div className="thm-switch hide-mobile" role="group" aria-label="Tema">
          <button
            type="button"
            className={`thm-opt ${theme === "light" ? "active" : ""}`}
            onClick={(e) =>
              setThemeMode("light", { x: e.clientX, y: e.clientY })
            }
          >
            <Sun size={13} /> Claro
          </button>
          <button
            type="button"
            className={`thm-opt ${theme === "dark" ? "active" : ""}`}
            onClick={(e) =>
              setThemeMode("dark", { x: e.clientX, y: e.clientY })
            }
          >
            <Moon size={13} /> Oscuro
          </button>
        </div>

        {/* Notificaciones */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            id="topbar-notifications-btn"
            className="icon-btn"
            onClick={() => {
              setNotifOpen((v) => !v);
              setRoleMenuOpen(false);
            }}
            title="Notificaciones"
          >
            <Bell size={16} />
            {unreadCount > 0 ? (
              <span
                style={{
                  position: "absolute",
                  top: 7,
                  right: 7,
                  width: 8,
                  height: 8,
                  borderRadius: 99,
                  background: "var(--bad)",
                }}
              />
            ) : null}
          </button>

          {notifOpen ? (
            <div
              className="card topbar-popover"
              style={{
                position: "absolute",
                right: 0,
                top: 46,
                width: "min(350px, calc(100vw - 24px))",
                maxHeight: 420,
                overflowY: "auto",
                boxShadow: "var(--shadow-lg)",
              }}
            >
              <div
                style={{
                  padding: "13px 16px",
                  borderBottom: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                  Notificaciones ({unreadCount})
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  style={{ fontSize: 12, color: "var(--accent)", fontWeight: 600 }}
                >
                  Marcar leídas
                </button>
              </div>
              {notifications.slice(0, 10).map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (n.eventId) {
                      setSelectedEventId(n.eventId);
                      setActiveSection("event-workspace");
                    }
                    if (n.taskId) setSelectedTaskId(n.taskId);
                    setNotifOpen(false);
                  }}
                  style={{
                    padding: "11px 15px",
                    borderBottom: "1px solid var(--line)",
                    background: n.read ? "transparent" : "var(--panel)",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <strong style={{ fontSize: 12.5 }}>{n.title}</strong>
                    <span style={{ fontSize: 11, color: "var(--muted)", flexShrink: 0 }}>
                      {n.createdAt}
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 2 }}>
                    {n.body}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Botón Apariencia Echora */}
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenAppearance}
          title="Personalizar apariencia (Paletas, Fondos, Cristal)"
        >
          <Settings2 size={16} />
        </button>

        {/* Exportar CSV estilo Echora */}
        {permissions.canExport ? (
          <button
            type="button"
            className="btn btn-secondary hide-mobile"
            onClick={handleQuickExportCsv}
          >
            <Download size={14} />
            <span>Exportar</span>
            <span
              className="mono"
              style={{
                background: "var(--accent)",
                color: "var(--accent-ink)",
                fontSize: 10,
                fontWeight: 700,
                padding: "2px 6px",
                borderRadius: 6,
              }}
            >
              .csv
            </span>
          </button>
        ) : null}

        {/* CTA Principal estilo Echora (+ Nuevo evento) */}
        {permissions.canCreateEdit ? (
          <button
            type="button"
            id="topbar-new-event-btn"
            className="btn btn-primary"
            onClick={() => setIsNewEventModalOpen(true)}
          >
            <Plus size={15} />
            <span className="hide-mobile">Nuevo evento</span>
          </button>
        ) : null}

        {/* Avatar & Selector de Rol */}
        {currentUser ? (
          <div style={{ position: "relative" }}>
            <button
              type="button"
              id="topbar-user-menu-btn"
              onClick={() => {
                setRoleMenuOpen((v) => !v);
                setNotifOpen(false);
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: 3,
                borderRadius: 999,
                background: "var(--card)",
                boxShadow: "inset 0 0 0 1px var(--line)",
              }}
              title={`${currentUser.fullName} · Cambiar rol`}
            >
              <span
                className="avatar"
                style={{ background: currentUser.avatarColor, width: 32, height: 32 }}
              >
                {currentUser.initials}
              </span>
            </button>

            {roleMenuOpen ? (
              <div
                className="card topbar-popover"
                style={{
                  position: "absolute",
                  right: 0,
                  top: 46,
                  width: "min(305px, calc(100vw - 24px))",
                  padding: 14,
                  boxShadow: "var(--shadow-lg)",
                }}
              >
                <div
                  style={{
                    paddingBottom: 10,
                    marginBottom: 10,
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 14 }}>
                    {currentUser.fullName}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {currentUser.email}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 7 }}>
                    <span className="pill pill-brand">
                      <Shield size={11} /> {permissions.label}
                    </span>
                    <span
                      className={`pill ${
                        permissions.canViewCosts ? "pill-emerald" : "pill-amber"
                      }`}
                    >
                      {permissions.canViewCosts ? "Costos visibles" : "Costos ocultos"}
                    </span>
                  </div>
                </div>

                <div
                  className="field-label"
                  style={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
                >
                  Simular Rol (Matriz 2.2)
                </div>

                <div style={{ display: "grid", gap: 4, marginBottom: 10 }}>
                  {users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        loginAsDemoUser(u.id);
                        setRoleMenuOpen(false);
                      }}
                      className={`btn btn-sm ${
                        u.id === currentUser.id ? "btn-primary" : "btn-subtle"
                      }`}
                      style={{ justifyContent: "space-between" }}
                    >
                      <span>{u.fullName}</span>
                      <span style={{ fontSize: 10.5, opacity: 0.78 }}>
                        {ROLE_MATRIX[u.role].label.split(" ")[0]}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  id="btn-logout"
                  onClick={() => {
                    setRoleMenuOpen(false);
                    logout();
                  }}
                  className="btn btn-danger btn-sm"
                  style={{ width: "100%" }}
                >
                  <LogOut size={13} /> Cerrar sesión
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}
