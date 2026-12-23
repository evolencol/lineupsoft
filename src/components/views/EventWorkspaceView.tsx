"use client";

import React, { useState } from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Kanban,
  List,
  Table2,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import {
  computeEventProgress,
  formatCop,
  formatDateShort,
} from "@/lib/formatters";
import {
  EVENT_FOLDER_CATEGORIES,
  EVENT_LIFECYCLE_STATUSES,
  EventLifecycleStatus,
  EventWorkspaceTab,
} from "@/types/lineup";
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
    setSelectedFolderFilter,
    globalSearch,
    updateEventStatus,
    deleteEvent,
  } = useLineUp();

  const [closureModalOpen, setClosureModalOpen] = useState(false);
  const [closureExceptionNote, setClosureExceptionNote] = useState("");

  if (!selectedEvent) {
    return (
      <div className="card card-padded">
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
    { id: "list", label: "Lista", icon: <List size={15} /> },
    { id: "kanban", label: "Tablero Kanban", icon: <Kanban size={15} /> },
    { id: "table", label: "Tabla (Excel)", icon: <Table2 size={15} /> },
    { id: "calendar", label: "Calendario", icon: <Calendar size={15} /> },
    {
      id: "timeline",
      label: "Cronograma & Workload",
      icon: <BarChart3 size={15} />,
    },
    {
      id: "budget",
      label: "Presupuesto & Costos",
      icon: <Wallet size={15} />,
      hidden: !permissions.canViewCosts,
    },
    {
      id: "vendors",
      label: "Proveedores, Soportes & Pagos",
      icon: <Truck size={15} />,
    },
    {
      id: "docs",
      label: "Wiki & Google Drive",
      icon: <BookOpen size={15} />,
    },
  ];

  return (
    <div>
      {/* Encabezado completo del Evento (Nivel 4 — Campos obligatorios Sección 3.2) */}
      <div className="card card-padded" style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 14,
            marginBottom: 12,
          }}
        >
          <div style={{ flex: 1, minWidth: 280 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 8,
                marginBottom: 6,
              }}
            >
              <span className="pill pill-brand mono">{selectedEvent.code}</span>
              {space ? (
                <span className="pill pill-slate">Espacio: {space.name}</span>
              ) : null}
              <span
                className={`pill ${
                  selectedEvent.priority === "Urgente"
                    ? "pill-coral"
                    : selectedEvent.priority === "Alta"
                    ? "pill-amber"
                    : "pill-blue"
                }`}
              >
                Prioridad {selectedEvent.priority}
              </span>
              <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {selectedEvent.cityVenue} · Cliente:{" "}
                <strong>{selectedEvent.clientName}</strong>
              </span>
            </div>

            <h1
              style={{
                fontSize: 21,
                fontWeight: 800,
                letterSpacing: "-0.025em",
                marginBottom: 4,
              }}
            >
              {selectedEvent.name}
            </h1>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 820 }}>
              {selectedEvent.description}
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            {selectedEvent.status === "En evaluación" &&
            permissions.canApproveEvents ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => updateEventStatus(selectedEvent.id, "Aprobado")}
              >
                <CheckCircle2 size={14} /> Autorizar Evento (Gerencia)
              </button>
            ) : null}

            <select
              className="select"
              style={{ width: 165, fontWeight: 700 }}
              value={selectedEvent.status}
              onChange={(e) =>
                handleLifecycleChange(e.target.value as EventLifecycleStatus)
              }
            >
              {EVENT_LIFECYCLE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {selectedEvent.driveFolderUrl ? (
              <a
                href={selectedEvent.driveFolderUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={13} /> Drive
              </a>
            ) : null}

            {permissions.canDelete ? (
              <button
                type="button"
                className="icon-btn"
                title="Eliminar evento (Solo Gerencia / Super Admin)"
                onClick={() => deleteEvent(selectedEvent.id)}
              >
                <Trash2 size={15} />
              </button>
            ) : null}
          </div>
        </div>

        {/* Metadatos obligatorios Sección 3.2 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12,
            paddingTop: 12,
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700 }}>
              LÍDER & EQUIPO
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <div className="avatar-stack">
                {selectedEvent.teamIds.slice(0, 5).map((uid) => {
                  const u = users.find((x) => x.id === uid);
                  if (!u) return null;
                  return (
                    <span
                      key={uid}
                      className="avatar"
                      style={{ background: u.avatarColor }}
                      title={u.fullName}
                    >
                      {u.initials}
                    </span>
                  );
                })}
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                {leader?.fullName}
              </span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700 }}>
              CRONOGRAMA (INICIO / FIN / REAL)
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 5 }}>
              {formatDateShort(selectedEvent.startDate)} →{" "}
              {formatDateShort(selectedEvent.endDate)}
              {selectedEvent.actualDate
                ? ` · Show: ${formatDateShort(selectedEvent.actualDate)}`
                : ""}
            </div>
          </div>

          {permissions.canViewCosts ? (
            <div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700 }}>
                CONTRATO / PRESUPUESTO COP
              </div>
              <div className="mono" style={{ fontSize: 12.5, fontWeight: 700, marginTop: 5 }}>
                {formatCop(selectedEvent.contractValueCop)} /{" "}
                <span style={{ color: "var(--brand-text)" }}>
                  {formatCop(selectedEvent.approvedBudgetCop)}
                </span>
              </div>
            </div>
          ) : null}

          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11,
                color: "var(--text-muted)",
                fontWeight: 700,
              }}
            >
              <span>% AVANCE AUTOMÁTICO</span>
              <span className="mono" style={{ color: "var(--text-primary)" }}>
                {progressPct}%
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 8 }}>
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Nivel 3: Filtro de las 6 Carpetas Funcionales del Evento (para vistas de tareas) */}
      {["list", "kanban", "table"].includes(activeEventTab) ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: "var(--text-secondary)",
              marginRight: 4,
            }}
          >
            Nivel 3 · Carpetas:
          </span>
          {(["Todas", ...EVENT_FOLDER_CATEGORIES] as const).map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => setSelectedFolderFilter(folder)}
              className={`btn btn-sm ${
                selectedFolderFilter === folder ? "btn-primary" : "btn-subtle"
              }`}
              style={{ fontSize: 11.5, padding: "4px 10px" }}
            >
              {folder}
            </button>
          ))}
        </div>
      ) : null}

      {/* Pestañas de Trabajo del Evento */}
      <div className="view-tabs">
        {tabs
          .filter((t) => !t.hidden)
          .map((tab) => (
            <button
              key={tab.id}
              type="button"
              id={`event-tab-${tab.id}`}
              className={`view-tab ${activeEventTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveEventTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
      </div>

      {/* Contenido de la vista activa */}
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

      {/* Modal de Excepción Aprobada por Gerencia para Cierre (Regla 5.3.8) */}
      {closureModalOpen ? (
        <div className="overlay-backdrop" onClick={() => setClosureModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 800 }}>
                Regla 5.3.8 · Excepción Gerencial para Cierre del Evento
              </h3>
            </div>
            <div className="modal-body" style={{ display: "grid", gap: 10 }}>
              <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                Este evento aún presenta tareas abiertas, soportes sin verificar o pagos
                pendientes. Conforme a la Regla 5.3.8, solo Gerencia puede autorizar su cierre
                dejando registrada y aprobada la justificación de excepción:
              </p>
              <textarea
                className="textarea"
                placeholder="Justificación formal aprobada por Gerencia Administrativa..."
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
                Aprobar Excepción y Finalizar Evento
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
