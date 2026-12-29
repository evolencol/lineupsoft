"use client";

import React, { useState } from "react";
import { Bot, CheckCircle2, Send, Sparkles, Wand2, X } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import {
  computeEventProgress,
  formatCop,
  getTaskSla,
  getTodayIso,
  getVendorCompliance,
} from "@/lib/formatters";
import {
  EVENT_FOLDER_CATEGORIES,
  FolderCategory,
  PRIORITY_LEVELS,
  PriorityLevel,
  SpaceSlug,
} from "@/types/lineup";

// ============================================================================
// 1. MODAL NUEVO EVENTO (Manual / Plantilla 1-Clic / Generador IA desde Brief)
// ============================================================================
export function NewEventModal() {
  const {
    isNewEventModalOpen,
    setIsNewEventModalOpen,
    spaces,
    users,
    templates,
    createEvent,
  } = useLineUp();

  const [mode, setMode] = useState<"manual" | "ai">("manual");
  const [templateId, setTemplateId] = useState<string>("tpl-concierto");
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [cityVenue, setCityVenue] = useState("Bogotá D.C. · Movistar Arena");
  const [spaceSlug, setSpaceSlug] = useState<SpaceSlug>("produccion");
  const [leaderId, setLeaderId] = useState(users[2]?.id || users[0]?.id || "");
  const [startDate, setStartDate] = useState(getTodayIso());
  const [endDate, setEndDate] = useState("2027-02-15");
  const [priority, setPriority] = useState<PriorityLevel>("Alta");
  const [contractCop, setContractCop] = useState("350000000");
  const [budgetCop, setBudgetCop] = useState("240000000");
  const [description, setDescription] = useState("");

  // IA Brief Generator (Sección 6.2)
  const [briefText, setBriefText] = useState(
    "Producir festival corporativo de aniversario para 3.500 asistentes en Medellín (Plaza Mayor) en febrero 2027, con 2 artistas nacionales, tarima LED de 14m, catering VIP y patrocinadores."
  );
  const [aiLoading, setAiLoading] = useState(false);

  if (!isNewEventModalOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEvent({
      name,
      description:
        description ||
        "Evento gestionado centralizadamente en Line Up Entretenimiento S.A.S.",
      spaceSlug,
      clientName,
      cityVenue,
      attendeesEstimate: 2500,
      leaderId,
      teamIds: users.slice(0, 5).map((u) => u.id),
      startDate,
      endDate,
      priority,
      contractValueCop: Number(contractCop) || 0,
      approvedBudgetCop: Number(budgetCop) || 0,
      templateId: templateId || undefined,
    });
    setName("");
    setIsNewEventModalOpen(false);
  };

  const handleAiGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "generate_event",
          brief: briefText,
        }),
      });
      const data = await res.json();
      createEvent({
        name: data.name || "Evento Generado desde Brief IA",
        description: data.description || briefText,
        spaceSlug: "produccion",
        clientName: data.clientName || "Cliente Corporativo",
        cityVenue: data.cityVenue || "Medellín · Plaza Mayor",
        attendeesEstimate: data.attendees || 3000,
        leaderId,
        teamIds: users.slice(0, 5).map((u) => u.id),
        startDate,
        endDate,
        priority: "Alta",
        contractValueCop: data.contractCop || 320_000_000,
        approvedBudgetCop: data.budgetCop || 215_000_000,
        generatedTasks: data.tasks,
      });
      setIsNewEventModalOpen(false);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className="overlay-backdrop"
      onClick={() => setIsNewEventModalOpen(false)}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: 16.5, fontWeight: 800 }}>
              Crear Nuevo Evento (Código Consecutivo Automático)
            </h3>
            <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Dispara Automatización #1 creando fases, carpetas, presupuesto y control de pagos.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsNewEventModalOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <button
              type="button"
              className={`btn btn-sm ${
                mode === "manual" ? "btn-primary" : "btn-secondary"
              }`}
              onClick={() => setMode("manual")}
            >
              Plantilla / Configuración Directa
            </button>
            <button
              type="button"
              className={`btn btn-sm ${
                mode === "ai" ? "btn-primary" : "btn-secondary"
              }`}
              onClick={() => setMode("ai")}
            >
              <Wand2 size={14} /> Generador IA desde Brief (Sec. 6.2)
            </button>
          </div>

          {mode === "manual" ? (
            <form
              id="form-new-event"
              onSubmit={handleManualSubmit}
              style={{ display: "grid", gap: 11 }}
            >
              <div>
                <label className="field-label">
                  Plantilla base (Clona etapas, tareas y rubros)
                </label>
                <select
                  className="select"
                  value={templateId}
                  onChange={(e) => {
                    setTemplateId(e.target.value);
                    const found = templates.find((t) => t.id === e.target.value);
                    if (found) {
                      setBudgetCop(String(found.defaultBudgetCop));
                      setContractCop(String(found.defaultContractCop));
                    }
                  }}
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.tasks.length} tareas tipo)
                    </option>
                  ))}
                  <option value="">En blanco (Estructura estándar)</option>
                </select>
              </div>

              <div>
                <label className="field-label">Nombre del Evento *</label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="Ej. Concierto Noche Estelar Bogotá 2027"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="modal-grid-2">
                <div>
                  <label className="field-label">Cliente / Marca Asociada</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Ej. Bavaria / Propio"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">Ciudad y Venue *</label>
                  <input
                    type="text"
                    required
                    className="input"
                    value={cityVenue}
                    onChange={(e) => setCityVenue(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-grid-3">
                <div>
                  <label className="field-label">Espacio / Área *</label>
                  <select
                    className="select"
                    value={spaceSlug}
                    onChange={(e) => setSpaceSlug(e.target.value as SpaceSlug)}
                  >
                    {spaces.map((s) => (
                      <option key={s.id} value={s.slug}>
                        {s.shortName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="field-label">Líder Responsable *</label>
                  <select
                    className="select"
                    value={leaderId}
                    onChange={(e) => setLeaderId(e.target.value)}
                  >
                    {users
                      .filter((u) => u.role !== "proveedor")
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.fullName}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="field-label">Prioridad *</label>
                  <select
                    className="select"
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as PriorityLevel)
                    }
                  >
                    {PRIORITY_LEVELS.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-grid-4">
                <div>
                  <label className="field-label">Fecha Inicio *</label>
                  <input
                    type="date"
                    required
                    className="input"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">Fecha Cierre *</label>
                  <input
                    type="date"
                    required
                    className="input"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">Valor Contrato COP *</label>
                  <input
                    type="number"
                    required
                    className="input mono"
                    value={contractCop}
                    onChange={(e) => setContractCop(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">Presupuesto COP *</label>
                  <input
                    type="number"
                    required
                    className="input mono"
                    value={budgetCop}
                    onChange={(e) => setBudgetCop(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Alcance y descripción</label>
                <textarea
                  className="textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Objetivo del evento, requerimientos técnicos y comerciales..."
                />
              </div>
            </form>
          ) : (
            <form
              id="form-ai-event"
              onSubmit={handleAiGenerateSubmit}
              style={{ display: "grid", gap: 12 }}
            >
              <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                Describe el brief comercial o pega el resumen del cliente. La IA estructurará
                automáticamente el evento con sus etapas, tareas por área y presupuesto estimado en
                COP.
              </p>
              <textarea
                className="textarea"
                style={{ minHeight: 140 }}
                required
                value={briefText}
                onChange={(e) => setBriefText(e.target.value)}
              />
            </form>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsNewEventModalOpen(false)}
          >
            Cancelar
          </button>
          {mode === "manual" ? (
            <button
              type="submit"
              form="form-new-event"
              className="btn btn-primary"
            >
              Crear Evento y Espacio
            </button>
          ) : (
            <button
              type="submit"
              form="form-ai-event"
              disabled={aiLoading}
              className="btn btn-primary"
            >
              <Sparkles size={14} />
              {aiLoading
                ? "Estructurando fases y tareas..."
                : "Generar Evento Completo con IA"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. MODAL RÁPIDO FORMULARIO INTAKE DESDE TOPBAR
// ============================================================================
export function IntakeModal() {
  const {
    isIntakeModalOpen,
    setIsIntakeModalOpen,
    visibleEvents,
    submitIntakeRequest,
    currentUser,
  } = useLineUp();

  const [eventId, setEventId] = useState(visibleEvents[0]?.id || "");
  const [dept, setDept] = useState<FolderCategory>("Planeación y producción");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<PriorityLevel>("Alta");
  const [dueDate, setDueDate] = useState("2026-12-29");

  if (!isIntakeModalOpen) return null;

  return (
    <div
      className="overlay-backdrop"
      onClick={() => setIsIntakeModalOpen(false)}
    >
      <form
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          submitIntakeRequest({
            eventId: eventId || visibleEvents[0]?.id || "",
            requesterName: currentUser?.fullName || "Solicitante Interno",
            department: dept,
            title,
            description: desc,
            priority,
            neededByDate: dueDate,
          });
          setTitle("");
          setDesc("");
          setIsIntakeModalOpen(false);
        }}
      >
        <div className="modal-header">
          <h3 style={{ fontSize: 16, fontWeight: 800 }}>
            Radicar Solicitud Operativa (Intake → Tarea Automática)
          </h3>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsIntakeModalOpen(false)}
          >
            <X size={16} />
          </button>
        </div>
        <div className="modal-body" style={{ display: "grid", gap: 11 }}>
          <div className="modal-grid-2">
            <div>
              <label className="field-label">Evento *</label>
              <select
                className="select"
                value={eventId || visibleEvents[0]?.id || ""}
                onChange={(e) => setEventId(e.target.value)}
              >
                {visibleEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.code} — {ev.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Área / Carpeta *</label>
              <select
                className="select"
                value={dept}
                onChange={(e) => setDept(e.target.value as FolderCategory)}
              >
                {EVENT_FOLDER_CATEGORIES.map((fc) => (
                  <option key={fc} value={fc}>
                    {fc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="field-label">Requerimiento *</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Ej. Cotizar transporte van artistas aeropuerto - hotel"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="modal-grid-2">
            <div>
              <label className="field-label">Prioridad</label>
              <select
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              >
                {PRIORITY_LEVELS.map((pr) => (
                  <option key={pr} value={pr}>
                    {pr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Fecha requerida *</label>
              <input
                type="date"
                required
                className="input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="field-label">Detalle</label>
            <textarea
              className="textarea"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsIntakeModalOpen(false)}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            Enviar Solicitud
          </button>
        </div>
      </form>
    </div>
  );
}

// ============================================================================
// 2B. BOTÓN FLOTANTE DE CHAT LINE UP IA (.ia-fab)
// ============================================================================
export function AICopilotFab() {
  const { isCopilotOpen, setIsCopilotOpen } = useLineUp();

  if (isCopilotOpen) return null;

  return (
    <button
      type="button"
      className="ia-fab no-print"
      onClick={() => setIsCopilotOpen(true)}
      aria-label="Abrir chat Line Up IA"
      title="Abrir chat Line Up IA"
    >
      <span className="ia-fab__icon">
        <Sparkles size={17} />
      </span>
      <span className="ia-fab__label">Line Up IA</span>
    </button>
  );
}

// ============================================================================
// 3. COPILOTO CONVERSACIONAL IA, RESÚMENES EJECUTIVOS Y RIESGOS (Sección 6.2)
// ============================================================================
export function AICopilotDrawer() {
  const {
    isCopilotOpen,
    setIsCopilotOpen,
    visibleEvents,
    visibleTasks,
    vendors,
    payments,
    expenses,
    permissions,
  } = useLineUp();

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "assistant" | "user"; text: string }>
  >([
    {
      role: "assistant",
      text: "Hola, soy el Copiloto IA de Line Up Entretenimiento. Puedo generar resúmenes ejecutivos semanales, detectar alertas predictivas de riesgo, revisar pagos bloqueados por soportes DIAN o responder cualquier consulta sobre tus eventos activos.",
    },
  ]);

  if (!isCopilotOpen) return null;

  const buildSnapshot = () => ({
    canViewCosts: permissions.canViewCosts,
    events: visibleEvents.map((ev) => {
      const evTasks = visibleTasks.filter((t) => t.eventId === ev.id);
      const evSpent = expenses
        .filter((x) => x.eventId === ev.id && x.approvalStatus !== "Rechazado")
        .reduce((a, b) => a + b.amountCop, 0);
      return {
        code: ev.code,
        name: ev.name,
        status: ev.status,
        endDate: ev.endDate,
        progressPct: computeEventProgress(evTasks),
        approvedBudgetCop: permissions.canViewCosts ? ev.approvedBudgetCop : undefined,
        spentCop: permissions.canViewCosts ? evSpent : undefined,
      };
    }),
    overdueTasks: visibleTasks
      .filter((t) => getTaskSla(t).level === "overdue")
      .map((t) => ({
        title: t.title,
        dueDate: t.dueDate,
        status: t.status,
        eventCode: visibleEvents.find((e) => e.id === t.eventId)?.code,
      })),
    incompleteVendors: vendors
      .filter((v) => !getVendorCompliance(v).isAllUploaded)
      .map((v) => ({
        name: v.name,
        missing: getVendorCompliance(v).missingLabels,
        eventCode: visibleEvents.find((e) => e.id === v.eventId)?.code,
      })),
    pendingOverBudgets: permissions.canViewCosts
      ? expenses
          .filter((x) => x.approvalStatus === "Pendiente Gerencia")
          .map((x) => ({
            description: x.description,
            amountCop: formatCop(x.amountCop),
          }))
      : [],
    blockedPaymentsCount: payments.filter(
      (p) => p.status === "Documentación pendiente" || !p.taxReviewed
    ).length,
  });

  const askCopilot = async (promptText: string) => {
    if (!promptText.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: promptText }]);
    setQuestion("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "copilot",
          prompt: promptText,
          snapshot: buildSnapshot(),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.answer || "Análisis completado." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "No pude conectar con el servidor de análisis en este momento.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Generar resumen ejecutivo semanal de todos los eventos",
    "¿Qué tareas y proyectos están atrasados o en riesgo esta semana?",
    "¿Qué proveedores tienen pagos bloqueados por documentos faltantes?",
    "Detectar alertas predictivas de sobrecostos y aprobaciones pendientes",
  ];

  return (
    <div className="drawer-backdrop" onClick={() => setIsCopilotOpen(false)}>
      <aside
        className="drawer-panel"
        style={{ width: "min(500px, 100vw)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <Bot size={20} style={{ color: "var(--brand-primary)" }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>
                Copiloto IA Line Up · Evolen Intelligence
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                Resúmenes ejecutivos, detección de riesgos y consulta natural
              </div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsCopilotOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <div
          className="drawer-body"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                className="btn btn-subtle btn-sm"
                style={{ fontSize: 11.5, whiteSpace: "normal", textAlign: "left" }}
                onClick={() => askCopilot(qp)}
              >
                <Sparkles size={11} /> {qp}
              </button>
            ))}
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 10,
              overflowY: "auto",
              paddingTop: 6,
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "90%",
                  padding: "11px 13px",
                  borderRadius: "var(--radius-md)",
                  background:
                    m.role === "user"
                      ? "var(--brand-primary)"
                      : "var(--bg-surface-subtle)",
                  color: m.role === "user" ? "#ffffff" : "var(--text-primary)",
                  fontSize: 13,
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.55,
                }}
              >
                {m.text}
              </div>
            ))}
            {loading ? (
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Analizando eventos, SLA y expedientes de pago...
              </div>
            ) : null}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askCopilot(question);
          }}
          className="modal-footer"
          style={{ justifyContent: "stretch" }}
        >
          <input
            type="text"
            className="input"
            placeholder="Pregunta ej: ¿Qué proyectos están retrasados esta semana?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button type="submit" disabled={loading} className="btn btn-primary">
            <Send size={14} />
          </button>
        </form>
      </aside>
    </div>
  );
}

// ============================================================================
// 4. TOAST NOTIFICATIONS STACK
// ============================================================================
export function ToastContainer() {
  const { toasts, dismissToast } = useLineUp();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-item"
          style={{
            borderLeft: `4px solid ${
              t.type === "error"
                ? "var(--accent-coral)"
                : t.type === "warning"
                ? "var(--accent-amber)"
                : t.type === "success"
                ? "var(--accent-emerald)"
                : "var(--brand-primary)"
            }`,
          }}
        >
          <CheckCircle2
            size={16}
            style={{
              flexShrink: 0,
              marginTop: 2,
              color:
                t.type === "error"
                  ? "var(--accent-coral)"
                  : t.type === "warning"
                  ? "var(--accent-amber)"
                  : "var(--accent-emerald)",
            }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{t.title}</div>
            {t.detail ? (
              <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                {t.detail}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            style={{ color: "var(--text-muted)" }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
