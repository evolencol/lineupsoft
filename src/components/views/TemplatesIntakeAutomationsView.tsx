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

  const [tab, setTab] = useState<"templates" | "intake">("templates");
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
    <div className="module-stack">
      <div className="module-header" style={{ marginBottom: 0 }}>
        <div>
          <h1>Plantillas e Intake</h1>
          <p>Clona eventos base en 1 clic o radica solicitudes operativas.</p>
        </div>

        <div className="subtabs" role="tablist">
          <button
            type="button"
            className={`subtab ${tab === "templates" ? "active" : ""}`}
            onClick={() => setTab("templates")}
          >
            <CopyPlus size={14} /> Plantillas
            <span className="subtab-count">{templates.length}</span>
          </button>
          <button
            type="button"
            className={`subtab ${tab === "intake" ? "active" : ""}`}
            onClick={() => setTab("intake")}
          >
            <FileInput size={14} /> Solicitud Intake
          </button>
        </div>
      </div>

      {tab === "templates" ? (
        <div className="grid-auto-cards">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="card card-padded"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14,
              }}
            >
              <div>
                <span className="pill pill-brand" style={{ marginBottom: 10 }}>
                  <Sparkles size={12} /> {tpl.category}
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                  {tpl.name}
                </h3>
                <p style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 10 }}>
                  {tpl.description}
                </p>
                <div style={{ fontSize: 12, color: "var(--ink-2)" }}>
                  {tpl.phases.length} etapas · {tpl.tasks.length} tareas base
                  {permissions.canViewCosts ? ` · ${formatCop(tpl.defaultBudgetCop)}` : ""}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={!permissions.canCreateEdit}
                onClick={() => handleCloneTemplateOneClick(tpl.id)}
              >
                <CopyPlus size={14} /> Clonar plantilla
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card card-padded module-stack">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10 }}>
            <div style={{ fontSize: 13.5, color: "var(--muted)" }}>
              Las solicitudes se convierten automáticamente en tareas asignadas.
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
              <Link2 size={14} /> Copiar enlace
            </button>
          </div>

          <form onSubmit={handleIntakeSubmit} style={{ display: "grid", gap: 14 }}>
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
                <label className="field-label">Área responsable *</label>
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
                <label className="field-label">Prioridad y fecha *</label>
                <div style={{ display: "flex", gap: 6 }}>
                  <select
                    className="select"
                    value={reqPriority}
                    onChange={(e) => setReqPriority(e.target.value as PriorityLevel)}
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
                placeholder="Ej. Diseñar backing de prensa 4x2.5m"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Especificaciones</label>
              <textarea
                className="textarea"
                placeholder="Medidas, formatos, contactos o referencias..."
                value={reqDesc}
                onChange={(e) => setReqDesc(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary">
                <FileInput size={15} /> Enviar solicitud
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AutomationsBoardView() {
  const { automations, toggleAutomation, permissions } = useLineUp();
  const [filter, setFilter] = useState<"all" | "active" | "paused">("all");

  const filtered = automations.filter((r) =>
    filter === "active" ? r.enabled : filter === "paused" ? !r.enabled : true
  );
  const activeCount = automations.filter((r) => r.enabled).length;

  return (
    <div className="module-stack">
      <div className="module-header" style={{ marginBottom: 0 }}>
        <div>
          <h1>Automatizaciones</h1>
          <p>Reglas activas entre eventos, tareas, gastos y pagos.</p>
        </div>
        <div className="subtabs">
          <button
            type="button"
            className={`subtab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            Todas <span className="subtab-count">{automations.length}</span>
          </button>
          <button
            type="button"
            className={`subtab ${filter === "active" ? "active" : ""}`}
            onClick={() => setFilter("active")}
          >
            Activas <span className="subtab-count">{activeCount}</span>
          </button>
          <button
            type="button"
            className={`subtab ${filter === "paused" ? "active" : ""}`}
            onClick={() => setFilter("paused")}
          >
            Pausadas
          </button>
        </div>
      </div>

      <div className="grid-auto-cards">
        {filtered.map((rule) => (
          <div
            key={rule.id}
            className="card card-padded"
            style={{
              opacity: rule.enabled ? 1 : 0.65,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 10,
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
                    fontWeight: 600,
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
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
                {rule.trigger}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{rule.action}</div>
            </div>

            <div
              style={{
                paddingTop: 10,
                borderTop: "1px solid var(--line)",
                fontSize: 11.5,
                color: "var(--muted)",
              }}
            >
              <span className="mono">{rule.executionsCount}</span> ejecuciones
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
