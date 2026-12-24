"use client";

import React, { useState } from "react";
import {
  Bot,
  Check,
  CheckCircle2,
  LayoutGrid,
  List,
  Play,
  Plus,
  Sparkles,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import {
  computeEventProgress,
  formatCompactCop,
  formatDateShort,
  getVendorCompliance,
} from "@/lib/formatters";

export function DashboardOverviewTab() {
  const {
    currentUser,
    visibleEvents,
    visibleTasks,
    expenses,
    vendors,
    users,
    permissions,
    setSelectedEventId,
    setActiveSection,
    setActiveEventTab,
    setSelectedTaskId,
    setIsNewEventModalOpen,
    setIsCopilotOpen,
    updateEventStatus,
    updateTask,
    startTimer,
  } = useLineUp();

  const [tasksLayout, setTasksLayout] = useState<"list" | "grid">("list");

  const firstName = currentUser?.fullName.split(" ")[0] || "Equipo";
  const eventIds = new Set(visibleEvents.map((e) => e.id));
  const scopedExpenses = expenses.filter(
    (x) => eventIds.has(x.eventId) && x.approvalStatus !== "Rechazado"
  );
  const scopedVendors = vendors.filter((v) => eventIds.has(v.eventId));

  const completedTasksCount = visibleTasks.filter(
    (t) => t.status === "Completada"
  ).length;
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
    totalBudget > 0
      ? Math.min(100, Math.round((totalSpent / totalBudget) * 100))
      : 0;
  const taskPct =
    visibleTasks.length > 0
      ? Math.round((completedTasksCount / visibleTasks.length) * 100)
      : 0;

  const topThreeEvents = visibleEvents.slice(0, 3);
  const eventsInEval = visibleEvents.filter((e) => e.status === "En evaluación");
  const heroDecisionEvent = eventsInEval[0] || visibleEvents[0];
  const featuredTasks = visibleTasks
    .filter((t) => t.status !== "Cancelada")
    .slice(0, 3);

  const ringCirc = 2 * Math.PI * 26;

  return (
    <div className="echora-home">
      {/* Saludo editorial limpio */}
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
            marginBottom: 8,
          }}
        >
          <span className="live-dot" />
          <span>{visibleEvents.length} eventos activos</span>
        </div>
        <h1
          style={{
            fontSize: "clamp(28px, 2.5vw, 38px)",
            fontWeight: 600,
            lineHeight: 1.08,
            letterSpacing: "-0.028em",
          }}
        >
          Hola, {firstName}.<br />
          <span style={{ color: "var(--muted)", fontWeight: 500 }}>
            ¿Qué revisamos hoy?
          </span>
        </h1>
      </section>

      {/* Tile animado Nuevo Evento */}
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

      {/* 3 Eventos principales — tarjetas aireadas */}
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
              setActiveEventTab("timeline");
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
              <span className={`pill ${tagClass} mono`} style={{ fontSize: 10.5 }}>
                {ev.code}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)" }}>
                {pct}%
              </span>
            </div>

            <div>
              <div
                className="bcard__title"
                style={{
                  fontSize: 14.5,
                  fontWeight: 700,
                  lineHeight: 1.28,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {ev.name}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 4 }}>
                {ev.status}
              </div>
            </div>

            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </button>
        );
      })}

      {/* Tareas prioritarias de hoy — máximo 3 filas limpias */}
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
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Tareas prioritarias</h2>
            <span className="pill pill-slate">{visibleTasks.length} totales</span>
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
                ? "repeat(auto-fit, minmax(min(100%, 210px), 1fr))"
                : "1fr",
            gap: 10,
          }}
        >
          {featuredTasks.map((t) => {
            const isDone = t.status === "Completada";
            const owner = users.find((u) => u.id === t.assigneeIds[0]);

            return (
              <div key={t.id} className="tt-item">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                    <button
                      type="button"
                      className={`check-circle ${isDone ? "checked" : ""}`}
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
                          opacity: isDone ? 0.56 : 1,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: tasksLayout === "list" ? "nowrap" : "normal",
                        }}
                      >
                        {t.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>
                        {formatDateShort(t.dueDate)} · {t.status}
                      </div>
                    </button>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-subtle btn-sm"
                      style={{ height: 28, padding: "0 9px", fontSize: 11 }}
                      onClick={() => startTimer(t.id)}
                      title="Iniciar cronómetro"
                    >
                      <Play size={10} /> Foco
                    </button>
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
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tarjeta destacada oscura Line Up IA */}
      <section className="pro-card area-pro">
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 18,
            background: "rgba(255,255,255,0.14)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={24} />
        </div>
        <h3>Line Up IA</h3>
        <p>Resúmenes ejecutivos, alertas de pago o creación de eventos desde un brief.</p>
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

      {/* Anillos duales de KPIs */}
      <section
        className="area-rings"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 18,
        }}
      >
        <div
          className="card card-padded"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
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
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                Soportes pago
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                {compliantVendors}/{scopedVendors.length} al día
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={() => setActiveSection("vendors-hub")}
          >
            Ver
          </button>
        </div>

        <div
          className="card card-padded"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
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
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                {permissions.canViewCosts ? "Presupuesto" : "Entregas"}
              </div>
              <div className="mono" style={{ fontWeight: 700, fontSize: 15 }}>
                {permissions.canViewCosts
                  ? formatCompactCop(totalSpent)
                  : `${completedTasksCount}/${visibleTasks.length}`}
              </div>
            </div>
          </div>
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
      </section>

      {/* Próximo evento / aprobación concisa */}
      {heroDecisionEvent ? (
        <section
          className="card card-padded area-inv"
          style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span className="pill pill-brand mono" style={{ fontSize: 10.5 }}>
                {heroDecisionEvent.code}
              </span>
              <span style={{ fontSize: 11.5, color: "var(--muted)", fontWeight: 600 }}>
                {heroDecisionEvent.status}
              </span>
            </div>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, marginTop: 8, lineHeight: 1.25 }}>
              {heroDecisionEvent.name}
            </h3>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
              {formatDateShort(heroDecisionEvent.startDate)} · {heroDecisionEvent.cityVenue}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              style={{ flex: 1 }}
              onClick={() => {
                setSelectedEventId(heroDecisionEvent.id);
                setActiveSection("event-workspace");
              }}
            >
              Ver tablero
            </button>
            {heroDecisionEvent.status === "En evaluación" && permissions.canApproveEvents ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => updateEventStatus(heroDecisionEvent.id, "Aprobado")}
              >
                <CheckCircle2 size={13} /> Aprobar
              </button>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
