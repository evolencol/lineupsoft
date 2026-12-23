"use client";

import React, { useState } from "react";
import { ExternalLink, FileText, Lock, Plus, Save } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { EVENT_FOLDER_CATEGORIES, FolderCategory } from "@/types/lineup";

export function DocsWikiView({ eventId }: { eventId: string }) {
  const { docs, users, permissions, saveWikiDocument } = useLineUp();

  const eventDocs = docs.filter(
    (d) =>
      d.eventId === eventId &&
      (!d.restrictedToCostRoles || permissions.canViewCosts)
  );

  const [selectedDocId, setSelectedDocId] = useState<string>(
    eventDocs[0]?.id || "NEW"
  );

  const currentDoc = eventDocs.find((d) => d.id === selectedDocId);

  const [title, setTitle] = useState(currentDoc?.title || "");
  const [folder, setFolder] = useState<FolderCategory>(
    currentDoc?.folderCategory || "Planeación y producción"
  );
  const [driveUrl, setDriveUrl] = useState(currentDoc?.driveUrl || "");
  const [content, setContent] = useState(currentDoc?.content || "");
  const [restricted, setRestricted] = useState(
    Boolean(currentDoc?.restrictedToCostRoles)
  );

  const selectDoc = (id: string) => {
    setSelectedDocId(id);
    if (id === "NEW") {
      setTitle("");
      setFolder("Planeación y producción");
      setDriveUrl("https://drive.google.com/drive/folders/lineup-evento");
      setContent("# Nuevo Documento Operativo\n\nEscribe aquí acuerdos, riders, actas o checklists...");
      setRestricted(false);
    } else {
      const found = eventDocs.find((d) => d.id === id);
      if (found) {
        setTitle(found.title);
        setFolder(found.folderCategory);
        setDriveUrl(found.driveUrl || "");
        setContent(found.content);
        setRestricted(Boolean(found.restrictedToCostRoles));
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveWikiDocument({
      id: selectedDocId === "NEW" ? undefined : selectedDocId,
      eventId,
      folderCategory: folder,
      title: title || "Documento sin título",
      content,
      driveUrl,
      restrictedToCostRoles: restricted,
    });
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "290px 1fr",
        gap: 16,
        alignItems: "start",
      }}
    >
      {/* Índice lateral de documentos por carpeta */}
      <div className="card" style={{ padding: 12 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <span style={{ fontWeight: 800, fontSize: 13 }}>
            Wiki & Carpetas Drive ({eventDocs.length})
          </span>
          {permissions.canCreateEdit ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => selectDoc("NEW")}
            >
              <Plus size={12} /> Nuevo Doc
            </button>
          ) : null}
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          {eventDocs.map((d) => {
            const author = users.find((u) => u.id === d.updatedById);
            const active = d.id === selectedDocId;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => selectDoc(d.id)}
                style={{
                  textAlign: "left",
                  padding: "9px 10px",
                  borderRadius: "var(--radius-sm)",
                  background: active
                    ? "var(--brand-soft)"
                    : "var(--bg-surface-subtle)",
                  border: active
                    ? "1px solid var(--brand-primary)"
                    : "1px solid transparent",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontWeight: 700,
                    fontSize: 12.5,
                  }}
                >
                  <FileText size={13} />
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {d.title}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>
                  {d.folderCategory} · {author?.initials || "LU"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Colaborativo tipo Notion + Vínculo Google Drive */}
      <form onSubmit={handleSave} className="card card-padded" style={{ display: "grid", gap: 12 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <input
            type="text"
            required
            className="input"
            style={{ fontSize: 17, fontWeight: 800, flex: 1, minWidth: 240 }}
            value={title}
            disabled={!permissions.canCreateEdit}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título del documento..."
          />

          <div style={{ display: "flex", gap: 8 }}>
            {driveUrl ? (
              <a
                href={driveUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={13} /> Abrir Carpeta Google Drive
              </a>
            ) : null}

            {permissions.canCreateEdit ? (
              <button type="submit" className="btn btn-primary btn-sm">
                <Save size={13} /> Guardar Documento
              </button>
            ) : null}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1.3fr auto",
            gap: 10,
            alignItems: "center",
          }}
        >
          <div>
            <label className="field-label">Carpeta del Evento (Nivel 3)</label>
            <select
              className="select"
              value={folder}
              disabled={!permissions.canCreateEdit}
              onChange={(e) => setFolder(e.target.value as FolderCategory)}
            >
              {EVENT_FOLDER_CATEGORIES.map((fc) => (
                <option key={fc} value={fc}>
                  {fc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label">Enlace Carpeta / Archivo Google Drive</label>
            <input
              type="url"
              className="input"
              value={driveUrl}
              disabled={!permissions.canCreateEdit}
              onChange={(e) => setDriveUrl(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/..."
            />
          </div>

          {permissions.canViewCosts ? (
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                marginTop: 18,
              }}
            >
              <input
                type="checkbox"
                checked={restricted}
                disabled={!permissions.canCreateEdit}
                onChange={(e) => setRestricted(e.target.checked)}
              />
              <Lock size={12} /> Solo roles financieros
            </label>
          ) : null}
        </div>

        <textarea
          className="textarea mono"
          style={{ minHeight: 280, fontSize: 12.5, lineHeight: 1.6 }}
          value={content}
          disabled={!permissions.canCreateEdit}
          onChange={(e) => setContent(e.target.value)}
        />
      </form>
    </div>
  );
}
