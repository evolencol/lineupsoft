"use client";

import React, { useState } from "react";
import { Columns3, Download, Plus } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { downloadCsvFile } from "@/lib/formatters";
import {
  CustomFieldType,
  EVENT_FOLDER_CATEGORIES,
  FolderCategory,
  PRIORITY_LEVELS,
  PriorityLevel,
  TASK_STATUSES,
  TaskItem,
  TaskStatus,
} from "@/types/lineup";

export function TaskTableView({
  tasks,
  eventCode,
}: {
  tasks: TaskItem[];
  eventCode: string;
}) {
  const {
    users,
    customFields,
    permissions,
    selectedFolderFilter,
    setSelectedFolderFilter,
    updateTask,
    addCustomField,
    updateTaskCustomValue,
    setSelectedTaskId,
    pushToast,
  } = useLineUp();

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showNewFieldForm, setShowNewFieldForm] = useState(false);
  const [fieldName, setFieldName] = useState("");
  const [fieldType, setFieldType] = useState<CustomFieldType>("text");
  const [fieldOptionsRaw, setFieldOptionsRaw] = useState(
    "Aprobado, En trámite, Pendiente"
  );

  const filtered = tasks.filter((t) =>
    statusFilter === "ALL" ? true : t.status === statusFilter
  );

  const handleCreateCustomField = (e: React.FormEvent) => {
    e.preventDefault();
    const opts =
      fieldType === "select"
        ? fieldOptionsRaw
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;
    addCustomField({
      name: fieldName,
      type: fieldType,
      options: opts,
    });
    setFieldName("");
    setShowNewFieldForm(false);
  };

  const handleExportTableCsv = () => {
    if (!permissions.canExport) {
      pushToast({
        type: "error",
        title: "Sin permiso de exportación",
      });
      return;
    }
    const headers = [
      "ID",
      "Tarea",
      "Carpeta",
      "Estado",
      "Prioridad",
      "Responsables",
      "Fecha Inicio",
      "Fecha Entrega",
      "Horas Est.",
      "Horas Reg.",
      ...customFields.map((cf) => cf.name),
    ];

    const rows = filtered.map((t) => [
      t.id,
      t.title,
      t.folderCategory,
      t.status,
      t.priority,
      t.assigneeIds
        .map((id) => users.find((u) => u.id === id)?.fullName || id)
        .join(" / "),
      t.startDate,
      t.dueDate,
      t.estimatedHours,
      t.loggedHours,
      ...customFields.map((cf) => String(t.customValues[cf.key] ?? "")),
    ]);

    downloadCsvFile(`Tabla_${eventCode}_Tareas.csv`, headers, rows);
  };

  return (
    <div>
      <div className="module-toolbar">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <select
            className="select"
            style={{ width: 165, padding: "6px 10px", fontSize: 12.5 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrar estado"
          >
            <option value="ALL">Estado: Todos ({tasks.length})</option>
            {TASK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 200, padding: "6px 10px", fontSize: 12.5 }}
            value={selectedFolderFilter}
            onChange={(e) =>
              setSelectedFolderFilter(e.target.value as FolderCategory | "Todas")
            }
            aria-label="Filtrar carpeta"
          >
            <option value="Todas">Todas las carpetas</option>
            {EVENT_FOLDER_CATEGORIES.map((fc) => (
              <option key={fc} value={fc}>
                {fc}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {permissions.canManageCustomFields ? (
            <button
              type="button"
              id="btn-add-custom-column"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowNewFieldForm((v) => !v)}
            >
              <Columns3 size={14} /> Columna personalizada
            </button>
          ) : null}

          {permissions.canExport ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportTableCsv}
            >
              <Download size={14} /> Exportar .csv
            </button>
          ) : null}
        </div>
      </div>

      {showNewFieldForm ? (
        <form
          onSubmit={handleCreateCustomField}
          className="card card-padded"
          style={{
            marginBottom: 14,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            gap: 10,
          }}
        >
          <div style={{ flex: 1, minWidth: 190 }}>
            <label className="field-label">Nombre del nuevo campo (Sección 3.3)</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Ej. Código Proveedor, Número Radicado, Aforo Zona..."
              value={fieldName}
              onChange={(e) => setFieldName(e.target.value)}
            />
          </div>

          <div style={{ width: 170 }}>
            <label className="field-label">Tipo de dato</label>
            <select
              className="select"
              value={fieldType}
              onChange={(e) => setFieldType(e.target.value as CustomFieldType)}
            >
              <option value="text">Texto libre</option>
              <option value="number">Número</option>
              <option value="currency">Moneda COP</option>
              <option value="select">Lista desplegable</option>
              <option value="date">Fecha</option>
              <option value="checkbox">Casilla Sí/No</option>
            </select>
          </div>

          {fieldType === "select" ? (
            <div style={{ flex: 1, minWidth: 210 }}>
              <label className="field-label">Opciones (separadas por coma)</label>
              <input
                type="text"
                className="input"
                value={fieldOptionsRaw}
                onChange={(e) => setFieldOptionsRaw(e.target.value)}
              />
            </div>
          ) : null}

          <button type="submit" className="btn btn-primary">
            <Plus size={14} /> Agregar columna
          </button>
        </form>
      ) : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th style={{ minWidth: 240 }}>Tarea (Editable en celda)</th>
              <th>Estado</th>
              <th>Prioridad</th>
              <th>Responsable Principal</th>
              <th>Inicio</th>
              <th>Vencimiento *</th>
              <th>Hrs Est.</th>
              <th>Hrs Real</th>
              {customFields.map((cf) => (
                <th key={cf.id} style={{ color: "var(--brand-text)" }}>
                  ✦ {cf.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((t, idx) => (
              <tr key={t.id}>
                <td
                  className="mono"
                  style={{ fontSize: 11.5, color: "var(--text-muted)", cursor: "pointer" }}
                  onClick={() => setSelectedTaskId(t.id)}
                >
                  {idx + 1}
                </td>
                <td>
                  <input
                    type="text"
                    className="inline-cell-input"
                    style={{ fontWeight: 600 }}
                    defaultValue={t.title}
                    disabled={!permissions.canCreateEdit}
                    onBlur={(e) => {
                      if (e.target.value.trim() && e.target.value !== t.title) {
                        updateTask(t.id, { title: e.target.value.trim() }, "Título");
                      }
                    }}
                  />
                </td>
                <td>
                  <select
                    className="select"
                    style={{ padding: "4px 7px", fontSize: 12, minWidth: 122 }}
                    value={t.status}
                    disabled={!permissions.canCreateEdit}
                    onChange={(e) =>
                      updateTask(t.id, { status: e.target.value as TaskStatus })
                    }
                  >
                    {TASK_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className="select"
                    style={{ padding: "4px 7px", fontSize: 12, minWidth: 96 }}
                    value={t.priority}
                    disabled={!permissions.canCreateEdit}
                    onChange={(e) =>
                      updateTask(t.id, {
                        priority: e.target.value as PriorityLevel,
                      })
                    }
                  >
                    {PRIORITY_LEVELS.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className="select"
                    style={{ padding: "4px 7px", fontSize: 12, minWidth: 150 }}
                    value={t.assigneeIds[0] || ""}
                    disabled={!permissions.canCreateEdit}
                    onChange={(e) =>
                      updateTask(
                        t.id,
                        {
                          assigneeIds: [
                            e.target.value,
                            ...t.assigneeIds.slice(1).filter((x) => x !== e.target.value),
                          ],
                        },
                        "Responsable"
                      )
                    }
                  >
                    {users
                      .filter((u) => u.role !== "proveedor")
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.fullName}
                        </option>
                      ))}
                  </select>
                </td>
                <td>
                  <input
                    type="date"
                    className="inline-cell-input mono"
                    style={{ fontSize: 12, width: 125 }}
                    value={t.startDate}
                    disabled={!permissions.canCreateEdit}
                    onChange={(e) =>
                      updateTask(t.id, { startDate: e.target.value }, "Fecha inicio")
                    }
                  />
                </td>
                <td>
                  <input
                    type="date"
                    className="inline-cell-input mono"
                    style={{ fontSize: 12, width: 125 }}
                    value={t.dueDate}
                    disabled={!permissions.canCreateEdit}
                    onChange={(e) =>
                      updateTask(t.id, { dueDate: e.target.value }, "Fecha entrega")
                    }
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    className="inline-cell-input mono"
                    style={{ width: 64 }}
                    defaultValue={t.estimatedHours}
                    disabled={!permissions.canCreateEdit}
                    onBlur={(e) =>
                      updateTask(
                        t.id,
                        { estimatedHours: Number(e.target.value) || 0 },
                        "Horas estimadas"
                      )
                    }
                  />
                </td>
                <td className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                  {t.loggedHours}h
                </td>

                {/* Campos personalizados dinámicos */}
                {customFields.map((cf) => {
                  const val = t.customValues[cf.key];
                  return (
                    <td key={cf.id}>
                      {cf.type === "checkbox" ? (
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          disabled={!permissions.canCreateEdit}
                          onChange={(e) =>
                            updateTaskCustomValue(t.id, cf.key, e.target.checked)
                          }
                        />
                      ) : cf.type === "select" ? (
                        <select
                          className="select"
                          style={{ padding: "4px 7px", fontSize: 12, minWidth: 135 }}
                          value={String(val ?? "")}
                          disabled={!permissions.canCreateEdit}
                          onChange={(e) =>
                            updateTaskCustomValue(t.id, cf.key, e.target.value)
                          }
                        >
                          <option value="">—</option>
                          {(cf.options || []).map((op) => (
                            <option key={op} value={op}>
                              {op}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={
                            cf.type === "number" || cf.type === "currency"
                              ? "number"
                              : cf.type === "date"
                              ? "date"
                              : "text"
                          }
                          className="inline-cell-input"
                          style={{ minWidth: 125 }}
                          defaultValue={val !== undefined ? String(val) : ""}
                          placeholder="—"
                          disabled={!permissions.canCreateEdit}
                          onBlur={(e) =>
                            updateTaskCustomValue(
                              t.id,
                              cf.key,
                              cf.type === "number" || cf.type === "currency"
                                ? Number(e.target.value) || 0
                                : e.target.value
                            )
                          }
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
