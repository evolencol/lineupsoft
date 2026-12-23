"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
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

        {/* Barra flotante inferior móvil estilo Pane (.tabbar) */}
        {currentUser.role !== "proveedor" ? (
          <nav className="mobile-tabbar glass glass--chrome no-print">
            <button
              type="button"
              className={`nav-item ${
                activeSection === "dashboard" ? "active" : ""
              }`}
              style={{ width: "auto", padding: "7px 12px" }}
              onClick={() => setActiveSection("dashboard")}
            >
              <LayoutDashboard size={17} />
            </button>
            <button
              type="button"
              className={`nav-item ${
                activeSection === "my-work" ? "active" : ""
              }`}
              style={{ width: "auto", padding: "7px 12px" }}
              onClick={() => setActiveSection("my-work")}
            >
              <CheckSquare size={17} />
            </button>
            <button
              type="button"
              className={`nav-item ${
                activeSection === "event-workspace" ? "active" : ""
              }`}
              style={{ width: "auto", padding: "7px 12px" }}
              onClick={() => setActiveSection("event-workspace")}
            >
              <FolderKanban size={17} />
            </button>
            <button
              type="button"
              className={`nav-item ${
                activeSection === "global-calendar" ? "active" : ""
              }`}
              style={{ width: "auto", padding: "7px 12px" }}
              onClick={() => setActiveSection("global-calendar")}
            >
              <CalendarDays size={17} />
            </button>
            <button
              type="button"
              className={`nav-item ${
                activeSection === "vendors-hub" ? "active" : ""
              }`}
              style={{ width: "auto", padding: "7px 12px" }}
              onClick={() => setActiveSection("vendors-hub")}
            >
              <Truck size={17} />
            </button>
          </nav>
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
