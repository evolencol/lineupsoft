"use client";

import React, { useState } from "react";
import {
  Bell,
  Bot,
  FileInput,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Shield,
  Square,
  Sun,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { ROLE_MATRIX } from "@/types/lineup";

export function Topbar({
  onToggleMobileSidebar,
}: {
  onToggleMobileSidebar: () => void;
}) {
  const {
    currentUser,
    users,
    permissions,
    theme,
    toggleTheme,
    isOnline,
    globalSearch,
    setGlobalSearch,
    notifications,
    markAllNotificationsRead,
    activeTimer,
    timerElapsedSeconds,
    stopTimerAndLog,
    tasks,
    setIsNewEventModalOpen,
    setIsIntakeModalOpen,
    setIsCopilotOpen,
    loginAsDemoUser,
    logout,
    setSelectedEventId,
    setActiveSection,
    setSelectedTaskId,
  } = useLineUp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeTimerTask = activeTimer
    ? tasks.find((t) => t.id === activeTimer.taskId)
    : undefined;

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-toggle"
          onClick={onToggleMobileSidebar}
          aria-label="Abrir menú"
        >
          <Menu size={17} />
        </button>

        <div className="search-box">
          <Search size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input
            id="global-search-input"
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Buscar evento (EVT-2026), tarea o proveedor..."
          />
          {globalSearch ? (
            <button
              type="button"
              onClick={() => setGlobalSearch("")}
              style={{ fontSize: 11, color: "var(--text-muted)" }}
            >
              Limpiar
            </button>
          ) : null}
        </div>

        <span
          className={`pill ${isOnline ? "pill-emerald" : "pill-amber"}`}
          title={
            isOnline
              ? "Sincronización activa"
              : "Modo sin conexión (Offline) — cambios guardados localmente"
          }
        >
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          {isOnline ? "En línea" : "Modo Offline"}
        </span>
      </div>

      <div className="topbar-right">
        {/* Cronómetro en vivo */}
        {activeTimer ? (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "5px 10px",
              borderRadius: "var(--radius-sm)",
              background: "var(--accent-coral-soft)",
              color: "var(--accent-coral)",
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            <span className="mono">{formatTimer(timerElapsedSeconds)}</span>
            <span
              style={{
                maxWidth: 130,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {activeTimerTask?.title || "Tarea"}
            </span>
            <button
              type="button"
              onClick={() => stopTimerAndLog()}
              title="Detener y registrar horas"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                background: "var(--accent-coral)",
                color: "#fff",
                borderRadius: 4,
                padding: "2px 6px",
                fontSize: 11,
              }}
            >
              <Square size={10} /> Guardar
            </button>
          </div>
        ) : null}

        {currentUser?.role !== "proveedor" ? (
          <button
            type="button"
            id="topbar-intake-btn"
            className="btn btn-secondary btn-sm"
            onClick={() => setIsIntakeModalOpen(true)}
            title="Formulario de Solicitud / Intake"
          >
            <FileInput size={14} />
            <span>Solicitud Intake</span>
          </button>
        ) : null}

        {permissions.canCreateEdit ? (
          <button
            type="button"
            id="topbar-new-event-btn"
            className="btn btn-primary btn-sm"
            onClick={() => setIsNewEventModalOpen(true)}
          >
            <Plus size={14} />
            <span>Nuevo Evento</span>
          </button>
        ) : null}

        <button
          type="button"
          id="topbar-copilot-btn"
          className="btn btn-secondary btn-sm"
          onClick={() => setIsCopilotOpen(true)}
          style={{
            borderColor: "var(--brand-primary)",
            color: "var(--brand-text)",
            background: "var(--brand-soft)",
          }}
        >
          <Bot size={15} />
          <span>Copiloto IA</span>
        </button>

        {/* Selector Claro / Oscuro (Sección 8: Tema: Ambos) */}
        <button
          type="button"
          id="topbar-theme-btn"
          className="icon-btn"
          onClick={toggleTheme}
          title={theme === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {/* Centro de Notificaciones */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            id="topbar-notifications-btn"
            className="icon-btn"
            onClick={() => {
              setNotifOpen((v) => !v);
              setRoleMenuOpen(false);
            }}
            title="Centro de notificaciones"
          >
            <Bell size={16} />
            {unreadCount > 0 ? (
              <span
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  background: "var(--accent-coral)",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 800,
                  minWidth: 17,
                  height: 17,
                  borderRadius: 999,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 4px",
                }}
              >
                {unreadCount}
              </span>
            ) : null}
          </button>

          {notifOpen ? (
            <div
              className="card"
              style={{
                position: "absolute",
                right: 0,
                top: 42,
                width: 360,
                maxHeight: 430,
                overflowY: "auto",
                boxShadow: "var(--shadow-lg)",
                zIndex: 50,
              }}
            >
              <div
                style={{
                  padding: "12px 14px",
                  borderBottom: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 13 }}>
                  Centro de Notificaciones ({unreadCount} nuevas)
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  style={{ fontSize: 11.5, color: "var(--brand-primary)", fontWeight: 600 }}
                >
                  Marcar leídas
                </button>
              </div>

              {notifications.slice(0, 12).map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (n.eventId) {
                      setSelectedEventId(n.eventId);
                      setActiveSection("event-workspace");
                    }
                    if (n.taskId) {
                      setSelectedTaskId(n.taskId);
                    }
                    setNotifOpen(false);
                  }}
                  style={{
                    padding: "11px 14px",
                    borderBottom: "1px solid var(--border-subtle)",
                    background: n.read ? "transparent" : "var(--brand-soft)",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                      marginBottom: 3,
                    }}
                  >
                    <span style={{ fontWeight: 700, fontSize: 12.5 }}>{n.title}</span>
                    <span style={{ fontSize: 11, color: "var(--text-muted)", flexShrink: 0 }}>
                      {n.createdAt}
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>{n.body}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Perfil Activo + Cambiador Rápido de Rol (Matriz 2.2) + Logout */}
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
                gap: 8,
                padding: "4px 9px 4px 5px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border-subtle)",
                background: "var(--bg-surface-subtle)",
              }}
            >
              <span
                className="avatar"
                style={{
                  background: currentUser.avatarColor,
                  width: 28,
                  height: 28,
                  border: "none",
                }}
              >
                {currentUser.initials}
              </span>
              <span style={{ textAlign: "left" }}>
                <span
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 700,
                    lineHeight: 1.15,
                  }}
                >
                  {currentUser.fullName}
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: 10.5,
                    color: "var(--brand-text)",
                    fontWeight: 600,
                  }}
                >
                  {ROLE_MATRIX[currentUser.role].label}
                </span>
              </span>
            </button>

            {roleMenuOpen ? (
              <div
                className="card"
                style={{
                  position: "absolute",
                  right: 0,
                  top: 44,
                  width: 315,
                  boxShadow: "var(--shadow-lg)",
                  zIndex: 50,
                  padding: 12,
                }}
              >
                <div
                  style={{
                    paddingBottom: 10,
                    marginBottom: 10,
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    {currentUser.fullName}
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                    {currentUser.email}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 4,
                      marginTop: 7,
                    }}
                  >
                    <span className="pill pill-brand">
                      <Shield size={11} /> {permissions.label}
                    </span>
                    <span
                      className={`pill ${
                        permissions.canViewCosts ? "pill-emerald" : "pill-amber"
                      }`}
                    >
                      {permissions.canViewCosts
                        ? "Costos visibles"
                        : "Costos confidenciales ocultos"}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "var(--text-muted)",
                    marginBottom: 6,
                  }}
                >
                  Simular otro rol (Matriz 2.2)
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
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "6px 8px",
                        borderRadius: 6,
                        background:
                          u.id === currentUser.id
                            ? "var(--brand-soft)"
                            : "transparent",
                        fontSize: 12,
                        textAlign: "left",
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{u.fullName}</span>
                      <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                        {ROLE_MATRIX[u.role].label}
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
