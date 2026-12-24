"use client";

import React, { useState } from "react";
import { BellRing, Calendar, LayoutGrid } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { getTaskSla } from "@/lib/formatters";
import { DashboardOverviewTab } from "./dashboard/DashboardOverviewTab";
import { DashboardAgendaTab } from "./dashboard/DashboardAgendaTab";
import { DashboardAlertsTab } from "./dashboard/DashboardAlertsTab";

type DashboardTab = "overview" | "agenda" | "alerts";

export function DashboardView() {
  const { visibleEvents, visibleTasks, expenses, notifications } = useLineUp();
  const [tab, setTab] = useState<DashboardTab>("overview");

  const eventIds = new Set(visibleEvents.map((e) => e.id));
  const pendingOverBudgets = expenses.filter(
    (x) => eventIds.has(x.eventId) && x.approvalStatus === "Pendiente Gerencia"
  ).length;
  const overdueTasks = visibleTasks.filter(
    (t) => getTaskSla(t).level === "overdue"
  ).length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const totalAlerts = pendingOverBudgets + overdueTasks + unreadNotifs;

  return (
    <div className="module-stack">
      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="subtabs" role="tablist" aria-label="Secciones del dashboard">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "overview"}
            className={`subtab ${tab === "overview" ? "active" : ""}`}
            onClick={() => setTab("overview")}
          >
            <LayoutGrid size={14} /> Resumen
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "agenda"}
            className={`subtab ${tab === "agenda" ? "active" : ""}`}
            onClick={() => setTab("agenda")}
          >
            <Calendar size={14} /> Agenda semanal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "alerts"}
            className={`subtab ${tab === "alerts" ? "active" : ""}`}
            onClick={() => setTab("alerts")}
          >
            <BellRing size={14} /> Alertas y decisiones
            {totalAlerts > 0 ? (
              <span className={`subtab-count ${pendingOverBudgets > 0 ? "warn" : ""}`}>
                {totalAlerts}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {tab === "overview" ? <DashboardOverviewTab /> : null}
      {tab === "agenda" ? <DashboardAgendaTab /> : null}
      {tab === "alerts" ? <DashboardAlertsTab /> : null}
    </div>
  );
}
