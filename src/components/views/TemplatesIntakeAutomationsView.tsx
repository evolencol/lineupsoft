"use client";

import React, { useState } from "react";
import { CopyPlus, FileInput, Link2, Sparkles, Zap } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatCop, getTodayIso } from "@/lib/formatters";
import {
  EVENT_FOLDER_CATEGORIES,
  FolderCategory,
  PRIORITY_LEVELS,
  PriorityLevel,
} from "@/types/lineup";

export function TemplatesAndIntakeView() {
  const {
    templates,
    visibleEvents,
    users,
    permissions,
    createEvent,
    submitIntakeRequest,
    pushToast,
  } = useLineUp();

  const [reqEventId, setReqEventId] = useState(visibleEvents[0]?.id || "");
  const [requesterName, setRequesterName] = useState("Área Comercial Line Up");
  const [reqDept, setReqDept] = useState<FolderCategory>(
    "Mercadeo y comunicaciones"
  );
  const [reqTitle, setReqTitle] = useState("");
  const [reqDesc, setReqDesc] = useState("");
  const [reqPriority, setReqPriority] = useState<PriorityLevel>("Alta");
  const [reqDate, setReqDate] = useState("2026-12-30");

  const handleCloneTemplateOneClick = (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;
    const defaultLeader = users.find((u) => u.role === "lider_pm") || users[0];
    const start = getTodayIso();
    const endMs = new Date(`${start}T12:00:00`).getTime() + 30 * 86400000;
    const end = new Date(endMs).toISOString().slice(0, 10);

    createEvent({
      name: `${tpl.name} — Nuevo Proyecto`,
      description: tpl.description,
      spaceSlug: "produccion",
      clientName: "Cliente Corporativo Line Up",
      cityVenue: "Bogotá D.C.",
      attendeesEstimate: 2500,
      leaderId: defaultLeader.id,
      teamIds: users.slice(0, 5).map((u) => u.id),
      startDate: start,
      endDate: end,
      priority: "Alta",
      contractValueCop: tpl.defaultContractCop,
      approvedBudgetCop: tpl.defaultBudgetCop,
      templateId: tpl.id,
    });
  };

  const handleIntakeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitIntakeRequest({
      eventId: reqEventId || visibleEvents[0]?.id || "",
      requesterName,
      department: reqDept,
      title: reqTitle,
      description: reqDesc,
      priority: reqPriority,
      neededByDate: reqDate,
    });
    setReqTitle("");
    setReqDesc("");
  };

  return (
    <div style={{ display: "grid", gap: 22 }}>
      {/* Plantillas en 1 Clic (Sección 4.B) */}
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.025em" }}>
          Plantillas Maestras de Eventos (Clonación en 1 Clic)
        </h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 14 }}>
          Estandariza la operación de Line Up clonando fases, tareas, aprobaciones y distribución
          presupuestal en segundos.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 14,
          }}
        >
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="card card-padded"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <span className="pill pill-brand" style={{ marginBottom: 8 }}>
                  <Sparkles size={12} /> {tpl.category}
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 5 }}>
                  {tpl.name}
                </h3>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginBottom: 10 }}>
                  {tpl.description}
                </p>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  Incluye <strong>{tpl.phases.length} etapas</strong>,{" "}
                  <strong>{tpl.tasks.length} tareas base</strong> y{" "}
                  <strong>{tpl.budgetCategories.length} rubros</strong>
                  {permissions.canViewCosts
                    ? ` (Base sugerida: ${formatCop(tpl.defaultBudgetCop)})`
                    : ""}
                  .
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!permissions.canCreateEdit}
                onClick={() => handleCloneTemplateOneClick(tpl.id)}
              >
                <CopyPlus size={15} /> Clonar Evento desde Plantilla
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Formulario de Solicitud (Intake — Sección 4.C) */}
      <div className="card card-padded">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800 }}>
              Formulario de Solicitudes Operativas (Intake Automático)
            </h2>
            <p style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
              Cualquier área puede radicar requerimientos (piezas gráficas, compras, permisos,
              contrataciones) que se convierten automáticamente en tareas asignadas.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              if (typeof navigator !== "undefined" && navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href);
              }
              pushToast({
                type: "info",
                title: "Enlace del formulario Intake copiado",
              });
            }}
          >
            <Link2 size={14} /> Copiar enlace formulario
          </button>
        </div>

        <form onSubmit={handleIntakeSubmit} style={{ display: "grid", gap: 12 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 12,
            }}
          >
            <div>
              <label className="field-label">Evento destino *</label>
              <select
                className="select"
                value={reqEventId || visibleEvents[0]?.id || ""}
                onChange={(e) => setReqEventId(e.target.value)}
              >
                {visibleEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.code} — {ev.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Carpeta / Área responsable *</label>
              <select
                className="select"
                value={reqDept}
                onChange={(e) => setReqDept(e.target.value as FolderCategory)}
              >
                {EVENT_FOLDER_CATEGORIES.map((fc) => (
                  <option key={fc} value={fc}>
                    {fc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Solicitante *</label>
              <input
                type="text"
                required
                className="input"
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Prioridad & Fecha requerida *</label>
              <div style={{ display: "flex", gap: 6 }}>
                <select
                  className="select"
                  value={reqPriority}
                  onChange={(e) =>
                    setReqPriority(e.target.value as PriorityLevel)
                  }
                >
                  {PRIORITY_LEVELS.map((pr) => (
                    <option key={pr} value={pr}>
                      {pr}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  required
                  className="input"
                  value={reqDate}
                  onChange={(e) => setReqDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="field-label">Título del requerimiento *</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Ej. Diseñar backing de prensa 4x2.5m con logos actualizados de patrocinadores"
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label">Especificaciones y entregables esperados</label>
            <textarea
              className="textarea"
              placeholder="Incluye medidas, formatos, contactos o referencias..."
              value={reqDesc}
              onChange={(e) => setReqDesc(e.target.value)}
            />
          </div>

          <div>
            <button type="submit" className="btn btn-primary">
              <FileInput size={15} /> Enviar Solicitud y Crear Tarea Automática
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AutomationsBoardView() {
  const { automations, toggleAutomation, permissions } = useLineUp();

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.025em" }}>
          Motor de Automatizaciones de Flujo (Disparador → Acción)
        </h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
          Las 10 reglas automáticas definidas en la Sección 6.1 del levantamiento de Line Up
          Entretenimiento operando en tiempo real sobre eventos, tareas, gastos y pagos.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 12,
        }}
      >
        {automations.map((rule) => (
          <div
            key={rule.id}
            className="card card-padded"
            style={{
              opacity: rule.enabled ? 1 : 0.62,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <span className="pill pill-brand">
                  <Zap size={12} /> Regla #{rule.number}
                </span>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    disabled={!permissions.canManageCustomFields}
                    onChange={() => toggleAutomation(rule.id)}
                  />
                  {rule.enabled ? "Activa" : "Pausada"}
                </label>
              </div>

              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)" }}>
                CUANDO OCURRA ESTO (TRIGGER):
              </div>
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 6 }}>
                {rule.trigger}
              </div>

              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)" }}>
                EL SISTEMA EJECUTA (ACCIÓN):
              </div>
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                {rule.action}
              </div>
            </div>

            <div
              style={{
                paddingTop: 8,
                borderTop: "1px solid var(--border-subtle)",
                fontSize: 11.5,
                color: "var(--text-muted)",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Prioridad MVP</span>
              <span className="mono">{rule.executionsCount} ejecuciones registradas</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
