"use client";

import React, { useState } from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  Kanban,
  List,
  Table2,
  Truck,
  Wallet,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { computeEventProgress } from "@/lib/formatters";
import { EventLifecycleStatus, EventWorkspaceTab } from "@/types/lineup";
import { EventHeader } from "./event/EventHeader";
import { TaskListView } from "./TaskListView";
import { TaskKanbanView } from "./TaskKanbanView";
import { TaskTableView } from "./TaskTableView";
import { CalendarView } from "./CalendarView";
import { TimelineWorkloadView } from "./TimelineWorkloadView";
import { FinanceBudgetView } from "./FinanceBudgetView";
import { VendorsPaymentsView } from "./VendorsPaymentsView";
import { DocsWikiView } from "./DocsWikiView";

export function EventWorkspaceView() {
  const {
    selectedEvent,
    phases,
    tasks,
    payments,
    users,
    spaces,
    permissions,
    activeEventTab,
    setActiveEventTab,
    selectedFolderFilter,
    globalSearch,
    updateEventStatus,
    deleteEvent,
  } = useLineUp();

  const [closureModalOpen, setClosureModalOpen] = useState(false);
  const [closureExceptionNote, setClosureExceptionNote] = useState("");

  if (!selectedEvent) {
    return (
      <div className="card card-padded empty-state-clean">
        Selecciona o crea un evento desde la barra lateral.
      </div>
    );
  }

  const eventPhases = phases
    .filter((p) => p.eventId === selectedEvent.id)
    .sort((a, b) => a.order - b.order);

  const allEventTasks = tasks.filter((t) => t.eventId === selectedEvent.id);
  const progressPct = computeEventProgress(allEventTasks);

  const filteredTasks = allEventTasks.filter((t) => {
    if (
      selectedFolderFilter !== "Todas" &&
      t.folderCategory !== selectedFolderFilter
    ) {
      return false;
    }
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.folderCategory.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const eventPayments = payments.filter((p) => p.eventId === selectedEvent.id);
  const leader = users.find((u) => u.id === selectedEvent.leaderId);
  const space = spaces.find((s) => s.slug === selectedEvent.spaceSlug);

  const handleLifecycleChange = (next: EventLifecycleStatus) => {
    if (next === "Finalizado") {
      const ok = updateEventStatus(selectedEvent.id, "Finalizado");
      if (!ok && permissions.canApproveEvents) {
        setClosureModalOpen(true);
      }
      return;
    }
    updateEventStatus(selectedEvent.id, next);
  };

  const tabs: Array<{
    id: EventWorkspaceTab;
    label: string;
    icon: React.ReactNode;
    hidden?: boolean;
  }> = [
    { id: "timeline", label: "Línea de tiempo", icon: <BarChart3 size={14} /> },
    { id: "list", label: "Lista", icon: <List size={14} /> },
    { id: "kanban", label: "Kanban", icon: <Kanban size={14} /> },
    { id: "table", label: "Tabla", icon: <Table2 size={14} /> },
    { id: "calendar", label: "Calendario", icon: <Calendar size={14} /> },
    {
      id: "budget",
      label: "Presupuesto",
      icon: <Wallet size={14} />,
      hidden: !permissions.canViewCosts,
    },
    { id: "vendors", label: "Proveedores", icon: <Truck size={14} /> },
    { id: "docs", label: "Docs", icon: <BookOpen size={14} /> },
  ];

  return (
    <div>
      <EventHeader
        event={selectedEvent}
        space={space}
        leader={leader}
        users={users}
        permissions={permissions}
        progressPct={progressPct}
        onLifecycleChange={handleLifecycleChange}
        onApprove={() => updateEventStatus(selectedEvent.id, "Aprobado")}
        onDelete={() => deleteEvent(selectedEvent.id)}
      />

      {/* Pestañas limpias y cortas */}
      <div className="view-tabs" role="tablist" aria-label="Vistas del evento">
        {tabs
          .filter((t) => !t.hidden)
          .map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeEventTab === tab.id}
              id={`event-tab-${tab.id}`}
              className={`view-tab ${activeEventTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveEventTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
      </div>

      {activeEventTab === "list" ? (
        <TaskListView
          eventId={selectedEvent.id}
          tasks={filteredTasks}
          phases={eventPhases}
        />
      ) : null}
      {activeEventTab === "kanban" ? (
        <TaskKanbanView tasks={filteredTasks} />
      ) : null}
      {activeEventTab === "table" ? (
        <TaskTableView tasks={filteredTasks} eventCode={selectedEvent.code} />
      ) : null}
      {activeEventTab === "calendar" ? (
        <CalendarView
          events={[selectedEvent]}
          tasks={allEventTasks}
          payments={eventPayments}
        />
      ) : null}
      {activeEventTab === "timeline" ? (
        <TimelineWorkloadView phases={eventPhases} tasks={allEventTasks} />
      ) : null}
      {activeEventTab === "budget" ? (
        <FinanceBudgetView eventId={selectedEvent.id} />
      ) : null}
      {activeEventTab === "vendors" ? (
        <VendorsPaymentsView eventId={selectedEvent.id} />
      ) : null}
      {activeEventTab === "docs" ? (
        <DocsWikiView eventId={selectedEvent.id} />
      ) : null}

      {/* Modal de Excepción Gerencial (Regla 5.3.8) */}
      {closureModalOpen ? (
        <div className="overlay-backdrop" onClick={() => setClosureModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>
                Regla 5.3.8 · Excepción para cierre del evento
              </h3>
            </div>
            <div className="modal-body" style={{ display: "grid", gap: 10 }}>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>
                Aún hay tareas abiertas o soportes pendientes. Registra la justificación
                aprobada por Gerencia para cerrar este evento:
              </p>
              <textarea
                className="textarea"
                placeholder="Justificación formal aprobada por Gerencia..."
                value={closureExceptionNote}
                onChange={(e) => setClosureExceptionNote(e.target.value)}
              />
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setClosureModalOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!closureExceptionNote.trim()}
                onClick={() => {
                  const ok = updateEventStatus(
                    selectedEvent.id,
                    "Finalizado",
                    closureExceptionNote
                  );
                  if (ok) {
                    setClosureExceptionNote("");
                    setClosureModalOpen(false);
                  }
                }}
              >
                Aprobar excepción y cerrar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
