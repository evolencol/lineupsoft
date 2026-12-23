"use client";

import React, { useState } from "react";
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

function WorkspaceShell() {
  const {
    isHydrated,
    currentUser,
    activeSection,
    visibleEvents,
    visibleTasks,
    payments,
  } = useLineUp();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (!isHydrated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          color: "var(--text-secondary)",
        }}
      >
        Cargando Line Up Entretenimiento Work OS...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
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
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="main-column">
        <Topbar
          onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        />

        <main className="page-content">
          {activeSection === "dashboard" ? <DashboardView /> : null}
          {activeSection === "my-work" ? <MyWorkView /> : null}
          {activeSection === "event-workspace" ? <EventWorkspaceView /> : null}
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

      <TaskDetailDrawer />
      <NewEventModal />
      <IntakeModal />
      <AICopilotDrawer />
      <ToastContainer />
    </div>
  );
}

export function LineUpApp() {
  return (
    <LineUpProvider>
      <WorkspaceShell />
    </LineUpProvider>
  );
}
