"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
  MessageSquare,
  Paperclip,
  Play,
  Plus,
  Sparkles,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import {
  computeEventProgress,
  formatCompactCop,
  formatDateShort,
  getTaskSla,
  getVendorCompliance,
} from "@/lib/formatters";

const WEEK_DAYS = [
  { key: "2026-12-21", day: "Lun", num: "21" },
  { key: "2026-12-22", day: "Mar", num: "22" },
  { key: "2026-12-23", day: "Mié", num: "23" },
  { key: "2026-12-24", day: "Jue", num: "24" },
  { key: "2026-12-25", day: "Vie", num: "25" },
  { key: "2026-12-26", day: "Sáb", num: "26" },
  { key: "2026-12-27", day: "Dom", num: "27" },
];

export function DashboardView() {
  const {
    currentUser,
    visibleEvents,
    visibleTasks,
    expenses,
    vendors,
    payments,
    users,
    comments,
    notifications,
    permissions,
    setSelectedEventId,
    setActiveSection,
    setActiveEventTab,
    setSelectedTaskId,
    setIsNewEventModalOpen,
    setIsIntakeModalOpen,
    setIsCopilotOpen,
    updateEventStatus,
    updateTask,
    decideOverBudgetExpense,
    startTimer,
    markAllNotificationsRead,
  } = useLineUp();

  const [selectedDay, setSelectedDay] = useState("2026-12-23");
  const [tasksLayout, setTasksLayout] = useState<"list" | "grid">("list");

  const firstName = currentUser?.fullName.split(" ")[0] || "Equipo";
  const eventIds = new Set(visibleEvents.map((e) => e.id));
  const scopedExpenses = expenses.filter(
    (x) => eventIds.has(x.eventId) && x.approvalStatus !== "Rechazado"
  );
  const scopedVendors = vendors.filter((v) => eventIds.has(v.eventId));
  const scopedPayments = payments.filter((p) => eventIds.has(p.eventId));

  const completedTasksCount = visibleTasks.filter(
    (t) => t.status === "Completada"
  ).length;
  const overdueTasks = visibleTasks.filter(
    (t) => getTaskSla(t).level === "overdue"
  );

  const compliantVendors = scopedVendors.filter(
    (v) => getVendorCompliance(v).isAllUploaded
  ).length;
  const vendorPct =
    scopedVendors.length > 0
      ? Math.round((compliantVendors / scopedVendors.length) * 100)
      : 100;

  const totalBudget = visibleEvents.reduce(
    (acc, e) => acc + e.approvedBudgetCop,
    0
  );
  const totalSpent = scopedExpenses.reduce((acc, x) => acc + x.amountCop, 0);
  const budgetPct =
    totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const taskPct =
    visibleTasks.length > 0
      ? Math.round((completedTasksCount / visibleTasks.length) * 100)
      : 0;

  const topThreeEvents = visibleEvents.slice(0, 3);
  const eventsInEval = visibleEvents.filter((e) => e.status === "En evaluación");
  const pendingOverBudgets = expenses.filter(
    (x) => eventIds.has(x.eventId) && x.approvalStatus === "Pendiente Gerencia"
  );

  const heroDecisionEvent = eventsInEval[0] || visibleEvents[0];
  const featuredTasks = visibleTasks
    .filter((t) => t.status !== "Cancelada")
    .slice(0, 4);

  // Hitos de la semana para la tarjeta de calendario semanal
  const weekEvents = [
    ...visibleTasks
      .filter((t) => t.dueDate >= "2026-12-21" && t.dueDate <= "2026-12-30")
      .map((t) => ({
        id: t.id,
        date: t.dueDate,
        title: t.title,
        meta: `${t.folderCategory} · ${t.status}`,
        type: "tarea" as const,
        taskId: t.id,
        eventId: t.eventId,
      })),
    ...(permissions.canViewCosts
      ? scopedPayments
          .filter((p) => p.scheduledDate >= "2026-12-21" && p.scheduledDate <= "2026-12-30")
          .map((p) => ({
            id: p.id,
            date: p.scheduledDate,
            title: `Pago: ${p.beneficiaryName}`,
            meta: `${formatCompactCop(p.netAmountCop)} · ${p.status}`,
            type: "pago" as const,
            taskId: undefined,
            eventId: p.eventId,
          }))
      : []),
  ];

  const daySchedule = weekEvents.filter((w) => w.date === selectedDay);
  const visibleSchedule = daySchedule.length > 0 ? daySchedule : weekEvents.slice(0, 3);

  const ringCirc = 2 * Math.PI * 26;

  return (
    <div className="echora-home">
      {/* 1. SALUDO EDITORIAL (.area-hello) */}
      <section
        className="area-hello"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "4px 4px 4px 2px",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12.5,
            fontWeight: 600,
            color: "var(--muted)",
            marginBottom: 6,
          }}
        >
          <span className="live-dot" />
          <span>Line Up Entretenimiento · {visibleEvents.length} eventos activos</span>
        </div>
        <h1
          style={{
            fontSize: "clamp(28px, 2.5vw, 39px)",
            fontWeight: 600,
            lineHeight: 1.07,
            letterSpacing: "-0.028em",
          }}
        >
          Hola, {firstName}.<br />
          <span style={{ color: "var(--muted)", fontWeight: 500 }}>
            ¿Qué revisamos hoy?
          </span>
        </h1>
      </section>

      {/* 2. BOTÓN CON BORDE PUNTEADO ANIMADO ("NEW BOARD" -> NUEVO EVENTO) (.area-add) */}
      <button
        type="button"
        className="addtile area-add"
        disabled={!permissions.canCreateEdit}
        onClick={() => setIsNewEventModalOpen(true)}
      >
        <svg className="addtile__svg" preserveAspectRatio="none" viewBox="0 0 200 140">
          <rect
            className="addtile__rect"
            x="2"
            y="2"
            width="196"
            height="136"
            rx="22"
            ry="22"
          />
        </svg>
        <span
          style={{
            width: 38,
            height: 38,
            borderRadius: 13,
            background: "var(--card)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "var(--shadow)",
          }}
        >
          <Plus size={18} />
        </span>
        <span>Nuevo evento</span>
      </button>

      {/* 3. TOP 3 TABLEROS / EVENTOS ACTIVOS (.area-b1, .area-b2, .area-b3) */}
      {topThreeEvents.map((ev, idx) => {
        const areaClass = idx === 0 ? "area-b1" : idx === 1 ? "area-b2" : "area-b3";
        const evTasks = visibleTasks.filter((t) => t.eventId === ev.id);
        const pct = computeEventProgress(evTasks);
        const tagClass = idx === 0 ? "pill-brand" : idx === 1 ? "pill-blue" : "pill-amber";

        return (
          <button
            key={ev.id}
            type="button"
            className={`card bcard ${areaClass}`}
            onClick={() => {
              setSelectedEventId(ev.id);
              setActiveSection("event-workspace");
              setActiveEventTab("list");
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
              <span className={`pill ${tagClass} mono`} style={{ fontSize: 10.5 }}>
                {ev.code}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--muted)" }}>
                {pct}%
              </span>
            </div>

            <div>
              <div
                className="bcard__title"
                style={{
                  fontSize: 14.5,
                  fontWeight: 700,
                  lineHeight: 1.25,
                  transition: "color 0.2s var(--ease)",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {ev.name}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 3 }}>
                {ev.status}
              </div>
            </div>

            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </button>
        );
      })}

      {/* 4. NOTIFICACIONES Y MENCIONES RECIENTES (.area-notes) */}
      <section className="card card-padded area-notes" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <h2 style={{ fontSize: 15.5, fontWeight: 700 }}>Notificaciones</h2>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)" }}
            >
              Limpiar
            </button>
          </div>

          <div style={{ display: "grid", gap: 9 }}>
            {notifications.slice(0, 2).map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  if (n.eventId) {
                    setSelectedEventId(n.eventId);
                    setActiveSection("event-workspace");
                  }
                }}
                style={{
                  padding: "11px 13px",
                  borderRadius: 16,
                  background: "var(--card-2)",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{n.title}</span>
                  {!n.read ? (
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 99,
                        background: "var(--accent)",
                        flexShrink: 0,
                      }}
                    />
                  ) : null}
                </div>
                <div
                  style={{
                    marginTop: 6,
                    padding: "7px 10px",
                    borderRadius: 11,
                    background: "var(--card)",
                    fontSize: 12,
                    color: "var(--ink-2)",
                  }}
                >
                  {n.body}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection("automations")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 12.5,
            fontWeight: 600,
            color: "var(--ink)",
          }}
        >
          Ver reglas y alertas <ArrowRight size={13} />
        </button>
      </section>

      {/* 5. MAZO DE DECISIONES & SOLICITUDES INTAKE ("ASSIGNMENT DECK") (.area-asg) */}
      <section className="card card-padded area-asg" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <h2 style={{ fontSize: 15.5, fontWeight: 700 }}>Pendientes Críticos</h2>
            <span className="pill pill-amber">
              {pendingOverBudgets.length + overdueTasks.length} alertas
            </span>
          </div>

          <div className="deck-stack" style={{ marginBottom: 12 }}>
            <div className="deck-shadow-2" />
            <div className="deck-shadow-1" />
            <div className="deck-card">
              {permissions.canViewCosts && pendingOverBudgets[0] ? (
                <>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <span className="pill pill-coral" style={{ fontSize: 10.5 }}>
                      Regla 5.3.3 · Sobrecosto
                    </span>
                    <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                      {formatCompactCop(pendingOverBudgets[0].amountCop)}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>
                    {pendingOverBudgets[0].description}
                  </div>
                  {permissions.canApproveEvents ? (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          decideOverBudgetExpense(pendingOverBudgets[0].id, "Aprobado")
                        }
                      >
                        Autorizar Gerencia
                      </button>
                      <button
                        type="button"
                        className="btn btn-subtle btn-sm"
                        onClick={() =>
                          decideOverBudgetExpense(pendingOverBudgets[0].id, "Rechazado")
                        }
                      >
                        Rechazar
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>
                      Esperando firma de Gerencia
                    </span>
                  )}
                </>
              ) : overdueTasks[0] ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span className="pill pill-coral" style={{ fontSize: 10.5 }}>
                      SLA {getTaskSla(overdueTasks[0]).label}
                    </span>
                    <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
                      {formatDateShort(overdueTasks[0].dueDate)}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>
                    {overdueTasks[0].title}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setSelectedTaskId(overdueTasks[0].id)}
                  >
                    Resolver ahora
                  </button>
                </>
              ) : (
                <div style={{ fontSize: 13, color: "var(--ink-2)" }}>
                  <CheckCircle2 size={16} style={{ color: "var(--good)", marginRight: 6 }} />
                  Todo al día sin sobrecostos ni bloqueos críticos.
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-subtle"
          style={{
            width: "100%",
            border: "1px dashed var(--line-2)",
            background: "var(--card-2)",
          }}
          onClick={() => setIsIntakeModalOpen(true)}
        >
          <Plus size={15} /> Radicar solicitud Intake
        </button>
      </section>

      {/* 6. AGENDA SEMANAL CON DÍA ACTIVO CIRCULAR (.area-wk) */}
      <section className="card card-padded area-wk" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <h2 style={{ fontSize: 15.5, fontWeight: 700 }}>Diciembre 2026</h2>
            <button
              type="button"
              onClick={() => setActiveSection("global-calendar")}
              style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)" }}
            >
              Ver mes
            </button>
          </div>

          {/* Tira de 7 días con círculo activo Echora */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gap: 4,
              marginBottom: 12,
            }}
          >
            {WEEK_DAYS.map((d) => {
              const active = d.key === selectedDay;
              const hasItems = weekEvents.some((w) => w.date === d.key);
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setSelectedDay(d.key)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    padding: "6px 2px",
                    borderRadius: 14,
                    background: active ? "var(--accent)" : "transparent",
                    color: active ? "var(--accent-ink)" : "var(--ink)",
                    transition: "all 0.2s var(--ease)",
                  }}
                >
                  <span style={{ fontSize: 10.5, opacity: active ? 0.85 : 0.6 }}>
                    {d.day}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{d.num}</span>
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 99,
                      background: hasItems
                        ? active
                          ? "var(--accent-ink)"
                          : "var(--accent2)"
                        : "transparent",
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div style={{ display: "grid", gap: 7 }}>
            {visibleSchedule.slice(0, 2).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.taskId) {
                    setSelectedTaskId(item.taskId);
                  } else {
                    setSelectedEventId(item.eventId);
                    setActiveSection("event-workspace");
                    setActiveEventTab("vendors");
                  }
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 13,
                  background: "var(--card-2)",
                  textAlign: "left",
                }}
              >
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: item.type === "pago" ? "var(--h1)" : "var(--h4)",
                    color: item.type === "pago" ? "var(--hi1)" : "var(--hi4)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Calendar size={15} />
                </span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontWeight: 650,
                      fontSize: 12.5,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.title}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>
                    {formatDateShort(item.date)} · {item.meta}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TAREAS DE HOY (LISTA / CUADRÍCULA SIN SOLAPAMIENTOS) (.area-tt) */}
      <section className="card card-padded area-tt">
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
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Tareas de hoy</h2>
            <div className="avatar-stack">
              {users.slice(0, 4).map((u) => (
                <span
                  key={u.id}
                  className="avatar"
                  style={{ background: u.avatarColor, width: 26, height: 26 }}
                  title={u.fullName}
                >
                  {u.initials}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className="seg">
              <button
                type="button"
                className={`seg-btn ${tasksLayout === "list" ? "active" : ""}`}
                onClick={() => setTasksLayout("list")}
                aria-label="Vista lista"
              >
                <List size={14} />
              </button>
              <button
                type="button"
                className={`seg-btn ${tasksLayout === "grid" ? "active" : ""}`}
                onClick={() => setTasksLayout("grid")}
                aria-label="Vista cuadrícula"
              >
                <LayoutGrid size={14} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() => setActiveSection("my-work")}
            >
              Ver todas
            </button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              tasksLayout === "grid"
                ? "repeat(auto-fit, minmax(min(100%, 220px), 1fr))"
                : "1fr",
            gap: 10,
          }}
        >
          {featuredTasks.map((t) => {
            const isDone = t.status === "Completada";
            const owner = users.find((u) => u.id === t.assigneeIds[0]);
            const subDone = t.subtasks.filter((s) => s.completed).length;
            const pct = isDone
              ? 100
              : t.subtasks.length > 0
              ? Math.round((subDone / t.subtasks.length) * 100)
              : t.status === "En revisión"
              ? 80
              : t.status === "En proceso"
              ? 45
              : 15;
            const commentCount = comments.filter((c) => c.taskId === t.id).length;

            return (
              <div key={t.id} className="tt-item">
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 10,
                    marginBottom: 8,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 9, minWidth: 0, flex: 1 }}>
                    <button
                      type="button"
                      className={`check-circle ${isDone ? "checked" : ""}`}
                      style={{ marginTop: 2 }}
                      disabled={!permissions.canCreateEdit}
                      onClick={() =>
                        updateTask(t.id, {
                          status: isDone ? "En proceso" : "Completada",
                        })
                      }
                    >
                      {isDone ? <Check size={12} strokeWidth={3} /> : null}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedTaskId(t.id)}
                      style={{ textAlign: "left", minWidth: 0, flex: 1 }}
                    >
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 13.5,
                          lineHeight: 1.3,
                          textDecoration: isDone ? "line-through" : "none",
                          opacity: isDone ? 0.58 : 1,
                        }}
                      >
                        {t.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>
                        {formatDateShort(t.dueDate)} · {owner?.fullName || "Equipo"}
                      </div>
                    </button>
                  </div>

                  {owner ? (
                    <span
                      className="avatar"
                      style={{ background: owner.avatarColor, width: 26, height: 26 }}
                      title={owner.fullName}
                    >
                      {owner.initials}
                    </span>
                  ) : null}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    fontSize: 11.5,
                    color: "var(--muted)",
                    marginBottom: 7,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Clock size={12} /> {t.loggedHours}/{t.estimatedHours}h
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                      <Paperclip size={12} /> {t.attachments.length}
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                      <MessageSquare size={12} /> {commentCount}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-subtle btn-sm"
                    style={{ height: 24, padding: "0 8px", fontSize: 11 }}
                    onClick={() => startTimer(t.id)}
                  >
                    <Play size={10} /> Foco
                  </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="mono" style={{ fontSize: 11.5, fontWeight: 700, minWidth: 32 }}>
                    {pct}%
                  </span>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. TARJETA DESTACADA DARK SLATE ("GO PRO!" -> COPILOTO IA LINE UP) (.area-pro) */}
      <section className="pro-card area-pro">
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 20,
            background: "rgba(255,255,255,0.14)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={28} />
        </div>
        <h3>Line Up IA</h3>
        <p>
          Genera resúmenes ejecutivos semanales, detecta pagos bloqueados por RUT/PILA o crea
          eventos desde un brief.
        </p>
        <button
          type="button"
          onClick={() => setIsCopilotOpen(true)}
          style={{
            marginTop: 4,
            background: "rgba(255,255,255,0.16)",
            color: "var(--accent-ink)",
            borderRadius: 14,
            padding: "9px 18px",
            fontWeight: 700,
            fontSize: 13,
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          <Bot size={15} /> Abrir Copiloto
        </button>
      </section>

      {/* 9. ANILLOS DUALES DE CUMPLIMIENTO (ESTILO ECHORA RINGS) (.area-rings) */}
      <section
        className="area-rings"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "var(--gap)",
        }}
      >
        {/* Anillo 1: Documentos 5/5 para Pagos */}
        <div
          className="card card-padded"
          style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ position: "relative", width: 62, height: 62, flexShrink: 0 }}>
              <svg width="62" height="62" viewBox="0 0 62 62">
                <g transform="rotate(-90 31 31)">
                  <circle cx="31" cy="31" r="26" fill="none" stroke="var(--card-2)" strokeWidth="6" />
                  <circle
                    cx="31"
                    cy="31"
                    r="26"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringCirc * (1 - vendorPct / 100)}
                  />
                </g>
              </svg>
              <span
                className="mono"
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                {vendorPct}%
              </span>
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                KPI #3
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>
                Soportes Pago
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
            <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
              {compliantVendors}/{scopedVendors.length} al día
            </span>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() => setActiveSection("vendors-hub")}
            >
              Revisar
            </button>
          </div>
        </div>

        {/* Anillo 2: Presupuesto COP o Tareas */}
        <div
          className="card card-padded"
          style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ position: "relative", width: 62, height: 62, flexShrink: 0 }}>
              <svg width="62" height="62" viewBox="0 0 62 62">
                <g transform="rotate(-90 31 31)">
                  <circle cx="31" cy="31" r="26" fill="none" stroke="var(--card-2)" strokeWidth="6" />
                  <circle
                    cx="31"
                    cy="31"
                    r="26"
                    fill="none"
                    stroke="var(--accent2)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={
                      ringCirc * (1 - (permissions.canViewCosts ? budgetPct : taskPct) / 100)
                    }
                  />
                </g>
              </svg>
              <span
                className="mono"
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                {permissions.canViewCosts ? budgetPct : taskPct}%
              </span>
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                {permissions.canViewCosts ? "KPI #4" : "KPI #2"}
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>
                {permissions.canViewCosts ? "Presupuesto" : "Entregas"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
            <span className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
              {permissions.canViewCosts
                ? formatCompactCop(totalSpent)
                : `${completedTasksCount}/${visibleTasks.length}`}
            </span>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() =>
                setActiveSection(permissions.canViewCosts ? "finance-hub" : "my-work")
              }
            >
              Abrir
            </button>
          </div>
        </div>
      </section>

      {/* 10. TARJETA DE APROBACIÓN / EVENTO PRÓXIMO (.area-inv) */}
      {heroDecisionEvent ? (
        <section
          className="card card-padded area-inv"
          style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <h3 style={{ fontSize: 15.5, fontWeight: 700 }}>
                {heroDecisionEvent.name}
              </h3>
              <span className="pill pill-brand mono" style={{ fontSize: 10.5 }}>
                {heroDecisionEvent.code}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 5 }}>
              ● {formatDateShort(heroDecisionEvent.startDate)} →{" "}
              {formatDateShort(heroDecisionEvent.endDate)} · {heroDecisionEvent.cityVenue}
            </div>
            <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
              {heroDecisionEvent.status === "En evaluación"
                ? "Regla 5.3.1: Pendiente aprobación de Gerencia para activar etapa de planeación."
                : `Cliente: ${heroDecisionEvent.clientName} · Estado: ${heroDecisionEvent.status}.`}
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() => {
                setSelectedEventId(heroDecisionEvent.id);
                setActiveSection("event-workspace");
              }}
            >
              Ver tablero
            </button>

            {heroDecisionEvent.status === "En evaluación" &&
            permissions.canApproveEvents ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => updateEventStatus(heroDecisionEvent.id, "Aprobado")}
              >
                <CheckCircle2 size={13} /> Aprobar evento
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSelectedEventId(heroDecisionEvent.id);
                  setActiveSection("event-workspace");
                  setActiveEventTab("kanban");
                }}
              >
                Ir a Kanban
              </button>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
