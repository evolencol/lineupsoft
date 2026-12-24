"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Search,
  Truck,
} from "lucide-react";
import { LineUpProvider, useLineUp } from "@/context/LineUpContext";
import { AuthScreen } from "./AuthScreen";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { DashboardView } from "./views/DashboardView";
import { MyWorkView } from "./views/MyWorkView";
import { EventWorkspaceView } from "./views/EventWorkspaceView";
import { CalendarView } from "./views/CalendarView";
import { FinanceBudgetView } from "./views/FinanceBudgetView";
import { VendorsPaymentsView } from "./views/VendorsPaymentsView";
import {
  AutomationsBoardView,
  TemplatesAndIntakeView,
} from "./views/TemplatesIntakeAutomationsView";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import {
  AICopilotDrawer,
  IntakeModal,
  NewEventModal,
  ToastContainer,
} from "./Modals";
import {
  CommandPalette,
  DynamicIsland,
  PaneWallpaper,
  useLiquidGlassPointer,
} from "./LiquidGlassFX";

function WorkspaceShell() {
  const {
    isHydrated,
    currentUser,
    activeSection,
    setActiveSection,
    visibleEvents,
    visibleTasks,
    payments,
  } = useLineUp();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // Seguimiento de cursor para el glint especular sobre tarjetas .glass
  useLiquidGlassPointer();

  // Atajo global Cmd+K / Ctrl+K para Paleta de Comando
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!isHydrated) {
    return (
      <>
        <PaneWallpaper />
        <div
          style={{
            position: "relative",
            zIndex: 1,
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            color: "var(--text-2)",
          }}
        >
          Cargando Line Up Work OS...
        </div>
      </>
    );
  }

  if (!currentUser) {
    return (
      <>
        <PaneWallpaper />
        <AuthScreen />
        <ToastContainer />
      </>
    );
  }

  const visibleEventIds = new Set(visibleEvents.map((e) => e.id));
  const visiblePayments = payments.filter((p) =>
    visibleEventIds.has(p.eventId)
  );

  return (
    <>
      <PaneWallpaper />

      <div className="app-shell">
        {mobileSidebarOpen ? (
          <div
            className="sidebar-mobile-backdrop"
            onClick={() => setMobileSidebarOpen(false)}
          />
        ) : null}

        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <DynamicIsland />

        <Topbar
          onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        <div className="main-column">
          <main className="page-content">
            {activeSection === "dashboard" ? <DashboardView /> : null}
            {activeSection === "my-work" ? <MyWorkView /> : null}
            {activeSection === "event-workspace" ? (
              <EventWorkspaceView />
            ) : null}
            {activeSection === "global-calendar" ? (
              <CalendarView
                title="Calendario Maestro de Eventos, Entregas y Pagos"
                events={visibleEvents}
                tasks={visibleTasks}
                payments={visiblePayments}
              />
            ) : null}
            {activeSection === "finance-hub" ? (
              <FinanceBudgetView globalMode />
            ) : null}
            {activeSection === "vendors-hub" ? (
              <VendorsPaymentsView globalMode />
            ) : null}
            {activeSection === "templates-intake" ? (
              <TemplatesAndIntakeView />
            ) : null}
            {activeSection === "automations" ? <AutomationsBoardView /> : null}
          </main>
        </div>

        {/* Barra flotante inferior móvil estilo Pane (.mobile-bottom-dock + FAB Búsqueda) */}
        {currentUser.role !== "proveedor" ? (
          <div className="mobile-bottom-dock no-print">
            <nav className="mobile-tabbar glass glass--chrome">
              <button
                type="button"
                className={`mobile-tab-btn ${
                  activeSection === "dashboard" ? "active" : ""
                }`}
                onClick={() => setActiveSection("dashboard")}
              >
                <LayoutDashboard size={17} />
                <span>Inicio</span>
              </button>
              <button
                type="button"
                className={`mobile-tab-btn ${
                  activeSection === "my-work" ? "active" : ""
                }`}
                onClick={() => setActiveSection("my-work")}
              >
                <CheckSquare size={17} />
                <span>Tareas</span>
              </button>
              <button
                type="button"
                className={`mobile-tab-btn ${
                  activeSection === "event-workspace" ? "active" : ""
                }`}
                onClick={() => setActiveSection("event-workspace")}
              >
                <FolderKanban size={17} />
                <span>Eventos</span>
              </button>
              <button
                type="button"
                className={`mobile-tab-btn ${
                  activeSection === "global-calendar" ? "active" : ""
                }`}
                onClick={() => setActiveSection("global-calendar")}
              >
                <CalendarDays size={17} />
                <span>Agenda</span>
              </button>
              <button
                type="button"
                className={`mobile-tab-btn ${
                  activeSection === "vendors-hub" ? "active" : ""
                }`}
                onClick={() => setActiveSection("vendors-hub")}
              >
                <Truck size={17} />
                <span>Pagos</span>
              </button>
            </nav>

            <button
              type="button"
              className="mobile-search-fab glass glass--chrome"
              onClick={() => setCommandOpen(true)}
              aria-label="Buscar rápido"
            >
              <Search size={20} />
            </button>
          </div>
        ) : null}

        <TaskDetailDrawer />
        <NewEventModal />
        <IntakeModal />
        <AICopilotDrawer />
        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
        />
        <ToastContainer />
      </div>
    </>
  );
}

export function LineUpApp() {
  return (
    <LineUpProvider>
      <WorkspaceShell />
    </LineUpProvider>
  );
}
