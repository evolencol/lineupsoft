"use client";

import React, { useState } from "react";
import {
  Bell,
  Bot,
  LogOut,
  Menu,
  Moon,
  Palette,
  Plus,
  Search,
  Shield,
  Sun,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { ROLE_MATRIX } from "@/types/lineup";
import { WallPreset } from "./LiquidGlassFX";

const WALL_LABELS: Record<WallPreset, string> = {
  ash: "Ash",
  aurora: "Aurora",
  tide: "Tide",
  ember: "Ember",
};

export function Topbar({
  onToggleMobileSidebar,
  onOpenCommandPalette,
}: {
  onToggleMobileSidebar: () => void;
  onOpenCommandPalette: () => void;
}) {
  const {
    currentUser,
    users,
    permissions,
    theme,
    toggleTheme,
    wall,
    setWall,
    globalSearch,
    setGlobalSearch,
    notifications,
    markAllNotificationsRead,
    setIsNewEventModalOpen,
    setIsCopilotOpen,
    loginAsDemoUser,
    logout,
    setSelectedEventId,
    setActiveSection,
    setSelectedTaskId,
  } = useLineUp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [wallMenuOpen, setWallMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="topbar-floating no-print">
      <button
        type="button"
        className="icon-btn glass glass--chrome mobile-menu-toggle"
        onClick={onToggleMobileSidebar}
        aria-label="Abrir menú"
      >
        <Menu size={17} />
      </button>

      {/* Píldora flotante estilo Pane (.toolbar__tools.glass.glass--chrome) */}
      <div className="toolbar-pill glass glass--chrome">
        <div className="search-pill">
          <Search size={15} style={{ color: "var(--text-3)", flexShrink: 0 }} />
          <input
            id="global-search-input"
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Buscar evento o tarea..."
          />
          <button
            type="button"
            className="kbd-chip"
            onClick={onOpenCommandPalette}
            title="Abrir Paleta de Comando (⌘K)"
          >
            ⌘K
          </button>
        </div>

        {permissions.canCreateEdit ? (
          <button
            type="button"
            id="topbar-new-event-btn"
            className="icon-btn"
            onClick={() => setIsNewEventModalOpen(true)}
            title="Crear Nuevo Evento"
          >
            <Plus size={17} />
          </button>
        ) : null}

        <button
          type="button"
          id="topbar-copilot-btn"
          className="icon-btn"
          onClick={() => setIsCopilotOpen(true)}
          title="Copiloto IA Line Up"
          style={{ color: "var(--accent-ink)" }}
        >
          <Bot size={17} />
        </button>

        {/* Selector de Fondo / Wallpaper */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setWallMenuOpen((v) => !v);
              setNotifOpen(false);
              setRoleMenuOpen(false);
            }}
            title={`Atmósfera visual: ${WALL_LABELS[wall]}`}
          >
            <Palette size={16} />
          </button>

          {wallMenuOpen ? (
            <div
              className="glass glass--thick"
              style={{
                position: "absolute",
                right: 0,
                top: 50,
                width: 175,
                padding: 8,
                borderRadius: 18,
                zIndex: 55,
              }}
            >
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: "var(--text-3)",
                  padding: "4px 8px 6px",
                  textTransform: "uppercase",
                }}
              >
                Fondo Glass
              </div>
              {(["ash", "aurora", "tide", "ember"] as WallPreset[]).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    setWall(w);
                    setWallMenuOpen(false);
                  }}
                  className={`nav-item ${wall === w ? "active" : ""}`}
                  style={{ padding: "6px 10px", fontSize: 12.5 }}
                >
                  <span>{WALL_LABELS[w]}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Toggle Tema Claro / Oscuro */}
        <button
          type="button"
          id="topbar-theme-btn"
          className="icon-btn"
          onClick={toggleTheme}
          title={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notificaciones con indicador rojo */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            id="topbar-notifications-btn"
            className="icon-btn"
            onClick={() => {
              setNotifOpen((v) => !v);
              setRoleMenuOpen(false);
              setWallMenuOpen(false);
            }}
            title="Centro de notificaciones"
          >
            <Bell size={16} />
            {unreadCount > 0 ? (
              <span
                style={{
                  position: "absolute",
                  top: 6,
                  right: 7,
                  width: 9,
                  height: 9,
                  borderRadius: 99,
                  background: "var(--danger)",
                  boxShadow: "0 0 0 2px var(--av-ring)",
                }}
              />
            ) : null}
          </button>

          {notifOpen ? (
            <div
              className="glass glass--thick"
              style={{
                position: "absolute",
                right: 0,
                top: 52,
                width: 360,
                maxHeight: 420,
                overflowY: "auto",
                borderRadius: 22,
                zIndex: 55,
              }}
            >
              <div
                style={{
                  padding: "13px 16px",
                  borderBottom: "1px solid var(--sep)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontWeight: 750, fontSize: 13 }}>
                  Notificaciones ({unreadCount} nuevas)
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  style={{
                    fontSize: 11.5,
                    color: "var(--accent-ink)",
                    fontWeight: 650,
                  }}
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
                    padding: "11px 15px",
                    borderBottom: "1px solid var(--sep)",
                    background: n.read ? "transparent" : "var(--blue-soft)",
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
                    <span style={{ fontWeight: 700, fontSize: 12.5 }}>
                      {n.title}
                    </span>
                    <span
                      style={{ fontSize: 11, color: "var(--text-3)", flexShrink: 0 }}
                    >
                      {n.createdAt}
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--text-2)" }}>{n.body}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Avatar de Usuario & Cambiador de Rol */}
        {currentUser ? (
          <div style={{ position: "relative" }}>
            <button
              type="button"
              id="topbar-user-menu-btn"
              onClick={() => {
                setRoleMenuOpen((v) => !v);
                setNotifOpen(false);
                setWallMenuOpen(false);
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "3px 10px 3px 4px",
                borderRadius: 999,
                background: "var(--fill)",
              }}
              title="Cambiar de Rol o Cerrar Sesión"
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
              <span
                className="mobile-user-name"
                style={{
                  fontSize: 12,
                  fontWeight: 650,
                  color: "var(--text)",
                }}
              >
                {currentUser.fullName.split(" ")[0]}
              </span>
            </button>

            {roleMenuOpen ? (
              <div
                className="glass glass--thick"
                style={{
                  position: "absolute",
                  right: 0,
                  top: 52,
                  width: 315,
                  borderRadius: 22,
                  zIndex: 55,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    paddingBottom: 10,
                    marginBottom: 10,
                    borderBottom: "1px solid var(--sep)",
                  }}
                >
                  <div style={{ fontWeight: 750, fontSize: 13.5 }}>
                    {currentUser.fullName}
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--text-2)" }}>
                    {currentUser.email}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 5,
                      marginTop: 7,
                    }}
                  >
                    <span className="pill pill-blue">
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
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "var(--text-3)",
                    marginBottom: 6,
                  }}
                >
                  Cambiar Rol (Matriz 2.2)
                </div>

                <div style={{ display: "grid", gap: 3, marginBottom: 10 }}>
                  {users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        loginAsDemoUser(u.id);
                        setRoleMenuOpen(false);
                      }}
                      className={`nav-item ${u.id === currentUser.id ? "active" : ""}`}
                      style={{ padding: "6px 10px", fontSize: 12 }}
                    >
                      <span style={{ fontWeight: 650 }}>{u.fullName}</span>
                      <span style={{ fontSize: 10.5, color: "var(--text-3)" }}>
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
    </div>
  );
}
