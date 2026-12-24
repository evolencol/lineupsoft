"use client";

import React from "react";
import { FileCheck, FileUp } from "lucide-react";
import {
  EventVendor,
  REQUIRED_VENDOR_DOCS_META,
  RequiredVendorDocType,
} from "@/types/lineup";

const ALL_DOC_TYPES: RequiredVendorDocType[] = [
  "rut",
  "certificacion_bancaria",
  "factura_cuenta_cobro",
  "contrato_cotizacion",
  "seguridad_social",
];

export function VendorDocChecklist({
  vendor,
  canVerify,
  onUpload,
  onVerify,
}: {
  vendor: EventVendor;
  canVerify: boolean;
  onUpload: (vendorId: string, docType: RequiredVendorDocType, fileName: string) => void;
  onVerify: (
    vendorId: string,
    docType: RequiredVendorDocType,
    status: "Verificado" | "Observado"
  ) => void;
}) {
  const requiredDocs = ALL_DOC_TYPES.filter((dt) =>
    dt === "seguridad_social" ? vendor.requiresSocialSecurity : true
  );

  return (
    <div className="vendor-doc-grid">
      {requiredDocs.map((docType) => {
        const meta = REQUIRED_VENDOR_DOCS_META[docType];
        const docRecord = vendor.documents.find((d) => d.type === docType);
        const status = docRecord?.status || "Pendiente";

        return (
          <div
            key={docType}
            style={{
              padding: "11px 12px",
              borderRadius: 14,
              background:
                status === "Verificado"
                  ? "var(--good-soft)"
                  : status === "Cargado"
                  ? "var(--info-soft)"
                  : "var(--card-2)",
              boxShadow: "inset 0 0 0 1px var(--edge)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 4,
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 12.5 }}>{meta.shortLabel}</span>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    color:
                      status === "Verificado"
                        ? "var(--good)"
                        : status === "Cargado"
                        ? "var(--info)"
                        : "var(--bad)",
                  }}
                >
                  {status}
                </span>
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--muted)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                title={docRecord?.fileName || meta.description}
              >
                {docRecord?.fileName || "Sin soporte cargado"}
              </div>
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <label
                className="btn btn-secondary btn-sm"
                style={{ height: 28, padding: "0 9px", fontSize: 11, cursor: "pointer" }}
              >
                <FileUp size={11} />
                {status === "Pendiente" ? "Subir" : "Cambiar"}
                <input
                  type="file"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    const name =
                      file?.name ||
                      `${meta.shortLabel.replace(/\s+/g, "_")}_${vendor.name.replace(
                        /\s+/g,
                        "_"
                      )}.pdf`;
                    onUpload(vendor.id, docType, name);
                  }}
                />
              </label>

              {status === "Pendiente" ? (
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  style={{ height: 28, padding: "0 8px", fontSize: 11 }}
                  onClick={() =>
                    onUpload(
                      vendor.id,
                      docType,
                      `${docType.toUpperCase()}_${vendor.name
                        .slice(0, 12)
                        .replace(/\s+/g, "_")}_2026.pdf`
                    )
                  }
                >
                  Simular
                </button>
              ) : null}

              {(status === "Cargado" || status === "Observado") && canVerify ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ height: 28, padding: "0 9px", fontSize: 11 }}
                  onClick={() => onVerify(vendor.id, docType, "Verificado")}
                >
                  <FileCheck size={11} /> Verificar
                </button>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
