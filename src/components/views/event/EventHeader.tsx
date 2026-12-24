"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { formatCop, formatDateShort } from "@/lib/formatters";
import {
  EVENT_LIFECYCLE_STATUSES,
  EventLifecycleStatus,
  EventProject,
  RolePermissions,
  SpaceDepartment,
  UserProfile,
} from "@/types/lineup";

export function EventHeader({
  event,
  space,
  leader,
  users,
  permissions,
  progressPct,
  onLifecycleChange,
  onApprove,
  onDelete,
}: {
  event: EventProject;
  space?: SpaceDepartment;
  leader?: UserProfile;
  users: UserProfile[];
  permissions: RolePermissions;
  progressPct: number;
  onLifecycleChange: (status: EventLifecycleStatus) => void;
  onApprove: () => void;
  onDelete: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="card card-padded" style={{ marginBottom: 14 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div style={{ flex: 1, minWidth: 240 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 7,
              marginBottom: 5,
            }}
          >
            <span className="pill pill-brand mono">{event.code}</span>
            <span
              className={`pill ${
                event.priority === "Urgente"
                  ? "pill-coral"
                  : event.priority === "Alta"
                  ? "pill-amber"
                  : "pill-blue"
              }`}
            >
              {event.priority}
            </span>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              {event.cityVenue} · {event.clientName}
            </span>
          </div>

          <h1 style={{ fontSize: 21, fontWeight: 700, letterSpacing: "-0.025em" }}>
            {event.name}
          </h1>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginTop: 8,
              maxWidth: 340,
            }}
          >
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)" }}>
              {progressPct}%
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {event.status === "En evaluación" && permissions.canApproveEvents ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={onApprove}>
              <CheckCircle2 size={14} /> Autorizar
            </button>
          ) : null}

          <select
            className="select"
            style={{ width: 150, fontWeight: 600 }}
            value={event.status}
            onChange={(e) => onLifecycleChange(e.target.value as EventLifecycleStatus)}
          >
            {EVENT_LIFECYCLE_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={() => setShowDetails((v) => !v)}
          >
            Detalles {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {event.driveFolderUrl ? (
            <a
              href={event.driveFolderUrl}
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
              style={{ width: 34, height: 34 }}
              title="Eliminar evento"
              onClick={onDelete}
            >
              <Trash2 size={14} />
            </button>
          ) : null}
        </div>
      </div>

      {/* Panel desplegable de metadatos (oculta densidad por defecto) */}
      {showDetails ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 14,
            marginTop: 14,
            paddingTop: 14,
            borderTop: "1px solid var(--line)",
          }}
        >
          <div style={{ gridColumn: "1 / -1" }}>
            <p style={{ fontSize: 13, color: "var(--ink-2)" }}>{event.description}</p>
          </div>

          <div>
            <div className="field-label">Espacio y Líder</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <div className="avatar-stack">
                {event.teamIds.slice(0, 5).map((uid) => {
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
                {leader?.fullName} {space ? `· ${space.name}` : ""}
              </span>
            </div>
          </div>

          <div>
            <div className="field-label">Cronograma</div>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>
              {formatDateShort(event.startDate)} → {formatDateShort(event.endDate)}
              {event.actualDate ? ` · Show ${formatDateShort(event.actualDate)}` : ""}
            </div>
          </div>

          {permissions.canViewCosts ? (
            <div>
              <div className="field-label">Contrato / Presupuesto COP</div>
              <div className="mono" style={{ fontSize: 12.5, fontWeight: 700, marginTop: 4 }}>
                {formatCop(event.contractValueCop)} /{" "}
                <span style={{ color: "var(--accent)" }}>
                  {formatCop(event.approvedBudgetCop)}
                </span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
