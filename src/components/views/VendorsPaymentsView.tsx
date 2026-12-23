"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  Calculator,
  CheckCircle2,
  FileCheck,
  FileUp,
  Lock,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import {
  formatCop,
  formatDateShort,
  getVendorCompliance,
  validatePaymentReadiness,
} from "@/lib/formatters";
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

export function VendorsPaymentsView({
  eventId,
  globalMode = false,
}: {
  eventId?: string;
  globalMode?: boolean;
}) {
  const {
    currentUser,
    permissions,
    visibleEvents,
    vendors,
    payments,
    addVendor,
    confirmVendorHiring,
    uploadVendorDocument,
    verifyVendorDocument,
    createPaymentOrder,
    reviewPaymentTaxes,
    approvePaymentOrder,
    advancePaymentExecution,
  } = useLineUp();

  const [evFilter, setEvFilter] = useState<string>(eventId || "ALL");
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [taxModalPaymentId, setTaxModalPaymentId] = useState<string | null>(null);

  // Nuevo proveedor / artista
  const [vEventId, setVEventId] = useState(eventId || visibleEvents[0]?.id || "");
  const [vType, setVType] = useState<"Proveedor" | "Artista">("Proveedor");
  const [vName, setVName] = useState("");
  const [vNit, setVNit] = useState("");
  const [vRegime, setVRegime] =
    useState<EventVendor["taxRegime"]>("Responsable de IVA");
  const [vContact, setVContact] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vPhone, setVPhone] = useState("");
  const [vService, setVService] = useState("");
  const [vAmount, setVAmount] = useState("");
  const [vHasQuote, setVHasQuote] = useState(true);
  const [vHasContract, setVHasContract] = useState(false);
  const [vReqPila, setVReqPila] = useState(true);

  // Nueva orden de pago
  const [pEventId, setPEventId] = useState(eventId || visibleEvents[0]?.id || "");
  const [pVendorId, setPVendorId] = useState("");
  const [pConcept, setPConcept] = useState("");
  const [pAmount, setPAmount] = useState("");
  const [pDate, setPDate] = useState("2026-12-30");

  // Revisión contable de retenciones (Regla 5.3.6)
  const [taxIva, setTaxIva] = useState(0);
  const [taxReteFuente, setTaxReteFuente] = useState(0);
  const [taxReteIca, setTaxReteIca] = useState(0);
  const [taxNotes, setTaxNotes] = useState("");

  const activeScopeIds = new Set(
    eventId
      ? [eventId]
      : evFilter === "ALL"
      ? visibleEvents.map((e) => e.id)
      : [evFilter]
  );

  // Si es rol Proveedor, solo ve sus registros asociados (Regla 5.3.9)
  const scopedVendors = vendors.filter((v) => {
    if (!activeScopeIds.has(v.eventId)) return false;
    if (currentUser?.role === "proveedor") {
      return v.linkedUserId === currentUser.id;
    }
    return true;
  });

  const scopedVendorIds = new Set(scopedVendors.map((v) => v.id));
  const scopedPayments = payments.filter(
    (p) => activeScopeIds.has(p.eventId) && scopedVendorIds.has(p.vendorId)
  );

  const handleCreateVendor = (e: React.FormEvent) => {
    e.preventDefault();
    addVendor({
      eventId: eventId || vEventId || visibleEvents[0]?.id || "",
      type: vType,
      name: vName,
      nitOrId: vNit,
      taxRegime: vRegime,
      contactName: vContact,
      contactEmail: vEmail,
      contactPhone: vPhone,
      serviceDescription: vService,
      agreedAmountCop: Number(vAmount) || 0,
      hasQuotation: vHasQuote,
      hasContract: vHasContract,
      requiresSocialSecurity: vReqPila,
    });
    setVName("");
    setVNit("");
    setVService("");
    setVAmount("");
    setShowAddVendor(false);
  };

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const targetEv = eventId || pEventId || visibleEvents[0]?.id || "";
    const evVendors = vendors.filter((v) => v.eventId === targetEv);
    const chosenVendor = pVendorId || evVendors[0]?.id || "";
    if (!chosenVendor) return;

    createPaymentOrder({
      eventId: targetEv,
      vendorId: chosenVendor,
      concept: pConcept,
      grossAmountCop: Number(pAmount) || 0,
      scheduledDate: pDate,
    });
    setPConcept("");
    setPAmount("");
    setShowAddPayment(false);
  };

  const openTaxReviewModal = (paymentId: string) => {
    const pay = payments.find((p) => p.id === paymentId);
    if (!pay) return;
    setTaxIva(pay.ivaCop);
    setTaxReteFuente(pay.reteFuenteCop);
    setTaxReteIca(pay.reteIcaCop);
    setTaxNotes(
      pay.taxNotes ||
        "Responsabilidades RUT revisadas. ReteFuente e ICA liquidados."
    );
    setTaxModalPaymentId(paymentId);
  };

  const handleSaveTaxReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxModalPaymentId) return;
    reviewPaymentTaxes(taxModalPaymentId, {
      ivaCop: taxIva,
      reteFuenteCop: taxReteFuente,
      reteIcaCop: taxReteIca,
      taxNotes,
    });
    setTaxModalPaymentId(null);
  };

  return (
    <div>
      {globalMode ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.025em" }}>
              Proveedores, Artistas & Control Documental de Pagos
            </h1>
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              Validación obligatoria de los 5 soportes (RUT, Certificación Bancaria, Factura/Cuenta
              de Cobro, Contrato/Cotización y Planilla PILA) antes de programar pagos.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <select
              className="select"
              style={{ width: 245 }}
              value={evFilter}
              onChange={(e) => setEvFilter(e.target.value)}
            >
              <option value="ALL">Todos los eventos</option>
              {visibleEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.code} — {ev.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      {/* Botones de acción superior */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12 }}>
          <span className="pill pill-emerald">● Verificado Contabilidad</span>
          <span className="pill pill-blue">● Cargado (Pendiente verificar)</span>
          <span className="pill pill-coral">● Falta soporte (Bloquea pago)</span>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          {permissions.canCreateEdit ? (
            <button
              type="button"
              id="btn-new-vendor"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowAddVendor((v) => !v)}
            >
              <Plus size={14} /> Vincular Proveedor / Artista
            </button>
          ) : null}
          {permissions.canViewCosts && permissions.canCreateEdit ? (
            <button
              type="button"
              id="btn-new-payment-order"
              className="btn btn-primary btn-sm"
              onClick={() => setShowAddPayment((v) => !v)}
            >
              <Plus size={14} /> Nueva Orden de Pago
            </button>
          ) : null}
        </div>
      </div>

      {/* Formulario Nuevo Proveedor / Artista */}
      {showAddVendor ? (
        <form
          onSubmit={handleCreateVendor}
          className="card card-padded"
          style={{ marginBottom: 16, display: "grid", gap: 10 }}
        >
          <div style={{ fontWeight: 800, fontSize: 14 }}>
            Registrar Proveedor o Artista (Activa Automatización #8 de documentos requeridos)
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
              gap: 10,
            }}
          >
            {!eventId ? (
              <div>
                <label className="field-label">Evento *</label>
                <select
                  className="select"
                  value={vEventId}
                  onChange={(e) => setVEventId(e.target.value)}
                >
                  {visibleEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.code} — {ev.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div>
              <label className="field-label">Tipo *</label>
              <select
                className="select"
                value={vType}
                onChange={(e) => setVType(e.target.value as "Proveedor" | "Artista")}
              >
                <option value="Proveedor">Proveedor Técnico / Operativo</option>
                <option value="Artista">Artista / Talento / Booking</option>
              </select>
            </div>

            <div>
              <label className="field-label">Razón Social / Nombre Artístico *</label>
              <input
                type="text"
                required
                className="input"
                value={vName}
                onChange={(e) => setVName(e.target.value)}
                placeholder="Ej. Escenarios & Rigging Colombia S.A.S."
              />
            </div>

            <div>
              <label className="field-label">NIT o Cédula *</label>
              <input
                type="text"
                required
                className="input mono"
                value={vNit}
                onChange={(e) => setVNit(e.target.value)}
                placeholder="901.334.221-8"
              />
            </div>

            <div>
              <label className="field-label">Régimen Tributario *</label>
              <select
                className="select"
                value={vRegime}
                onChange={(e) =>
                  setVRegime(e.target.value as EventVendor["taxRegime"])
                }
              >
                <option value="Responsable de IVA">Responsable de IVA</option>
                <option value="No responsable de IVA (Persona Natural)">
                  No responsable de IVA (Persona Natural)
                </option>
                <option value="Gran Contribuyente">Gran Contribuyente</option>
              </select>
            </div>

            <div>
              <label className="field-label">Contacto & Correo *</label>
              <input
                type="text"
                required
                className="input"
                value={vContact}
                onChange={(e) => setVContact(e.target.value)}
                placeholder="Nombre contacto"
              />
            </div>

            <div>
              <label className="field-label">Correo Facturación *</label>
              <input
                type="email"
                required
                className="input"
                value={vEmail}
                onChange={(e) => setVEmail(e.target.value)}
                placeholder="pagos@proveedor.co"
              />
            </div>

            <div>
              <label className="field-label">Servicio Contratado *</label>
              <input
                type="text"
                required
                className="input"
                value={vService}
                onChange={(e) => setVService(e.target.value)}
                placeholder="Descripción técnica"
              />
            </div>

            <div>
              <label className="field-label">Valor Acordado COP *</label>
              <input
                type="number"
                required
                min={0}
                className="input mono"
                value={vAmount}
                onChange={(e) => setVAmount(e.target.value)}
                placeholder="32000000"
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              paddingTop: 6,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12.5 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="checkbox"
                  checked={vHasQuote}
                  onChange={(e) => setVHasQuote(e.target.checked)}
                />
                Cotización registrada (Regla 5.3.4)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="checkbox"
                  checked={vHasContract}
                  onChange={(e) => setVHasContract(e.target.checked)}
                />
                Contrato firmado
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="checkbox"
                  checked={vReqPila}
                  onChange={(e) => setVReqPila(e.target.checked)}
                />
                Exigir Planilla Seguridad Social (PILA)
              </label>
            </div>

            <button type="submit" className="btn btn-primary">
              Guardar y activar checklist
            </button>
          </div>
        </form>
      ) : null}

      {/* Formulario Nueva Orden de Pago */}
      {showAddPayment ? (
        <form
          onSubmit={handleCreatePayment}
          className="card card-padded"
          style={{
            marginBottom: 16,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
            gap: 10,
            alignItems: "end",
          }}
        >
          {!eventId ? (
            <div>
              <label className="field-label">Evento *</label>
              <select
                className="select"
                value={pEventId}
                onChange={(e) => {
                  setPEventId(e.target.value);
                  setPVendorId("");
                }}
              >
                {visibleEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.code}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label className="field-label">Beneficiario (Proveedor/Artista) *</label>
            <select
              className="select"
              value={pVendorId}
              onChange={(e) => setPVendorId(e.target.value)}
            >
              {vendors
                .filter((v) => v.eventId === (eventId || pEventId))
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="field-label">Concepto de Pago *</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Ej. Anticipo 50% o Saldo Final"
              value={pConcept}
              onChange={(e) => setPConcept(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label">Valor Base (Antes de IVA) COP *</label>
            <input
              type="number"
              required
              min={1000}
              className="input mono"
              placeholder="25000000"
              value={pAmount}
              onChange={(e) => setPAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label">Fecha Acordada *</label>
            <input
              type="date"
              required
              className="input"
              value={pDate}
              onChange={(e) => setPDate(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Crear Solicitud Pago
          </button>
        </form>
      ) : null}

      {/* MATRIZ DE PROVEEDORES / ARTISTAS Y SUS 5 DOCUMENTOS OBLIGATORIOS */}
      <div style={{ display: "grid", gap: 14, marginBottom: 22 }}>
        {scopedVendors.map((v) => {
          const ev = visibleEvents.find((e) => e.id === v.eventId);
          const comp = getVendorCompliance(v);

          return (
            <div key={v.id} className="card card-padded">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span
                      className={`pill ${
                        v.type === "Artista" ? "pill-brand" : "pill-blue"
                      }`}
                    >
                      {v.type}
                    </span>
                    <span className="pill pill-slate mono">{ev?.code}</span>
                    <span
                      className={`pill ${
                        v.hiringStatus === "Contratado"
                          ? "pill-emerald"
                          : "pill-amber"
                      }`}
                    >
                      {v.hiringStatus}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 15.5, fontWeight: 800 }}>
                    {v.name}{" "}
                    <span
                      className="mono"
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: "var(--text-secondary)",
                      }}
                    >
                      (NIT/CC: {v.nitOrId})
                    </span>
                  </h3>
                  <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                    {v.serviceDescription} · {v.taxRegime} · Contacto: {v.contactName} (
                    {v.contactEmail})
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  {permissions.canViewCosts || currentUser?.role === "proveedor" ? (
                    <div className="mono" style={{ fontSize: 16, fontWeight: 800 }}>
                      {formatCop(v.agreedAmountCop)}
                    </div>
                  ) : null}
                  <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                    Expediente pago: <strong>{comp.pct}% cargado</strong>
                  </div>
                  {v.hiringStatus !== "Contratado" && permissions.canCreateEdit ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ marginTop: 6 }}
                      onClick={() => confirmVendorHiring(v.id)}
                    >
                      Confirmar Contratación (Regla 5.3.4)
                    </button>
                  ) : null}
                </div>
              </div>

              {/* 5 Tarjetas de Documentos Obligatorios (Regla 5.3.5) */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
                  gap: 9,
                }}
              >
                {ALL_DOC_TYPES.filter((dt) =>
                  dt === "seguridad_social" ? v.requiresSocialSecurity : true
                ).map((docType) => {
                  const meta = REQUIRED_VENDOR_DOCS_META[docType];
                  const docRecord = v.documents.find((d) => d.type === docType);
                  const status = docRecord?.status || "Pendiente";

                  return (
                    <div
                      key={docType}
                      style={{
                        padding: "10px 11px",
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border-subtle)",
                        background:
                          status === "Verificado"
                            ? "var(--accent-emerald-soft)"
                            : status === "Cargado"
                            ? "var(--accent-blue-soft)"
                            : "var(--bg-surface-subtle)",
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
                            gap: 4,
                            marginBottom: 4,
                          }}
                        >
                          <span style={{ fontWeight: 700, fontSize: 12 }}>
                            {meta.shortLabel}
                          </span>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              color:
                                status === "Verificado"
                                  ? "var(--accent-emerald)"
                                  : status === "Cargado"
                                  ? "var(--accent-blue)"
                                  : "var(--accent-coral)",
                            }}
                          >
                            {status}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "var(--text-secondary)",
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
                          style={{
                            padding: "3px 8px",
                            fontSize: 11,
                            cursor: "pointer",
                          }}
                        >
                          <FileUp size={11} />
                          {status === "Pendiente" ? "Subir PDF" : "Actualizar"}
                          <input
                            type="file"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              const generatedName =
                                file?.name ||
                                `${meta.shortLabel.replace(/\s+/g, "_")}_${v.name.replace(
                                  /\s+/g,
                                  "_"
                                )}.pdf`;
                              uploadVendorDocument(v.id, docType, generatedName);
                            }}
                          />
                        </label>

                        {/* Botón rápido de carga 1-clic para pruebas ágiles en preview */}
                        {status === "Pendiente" ? (
                          <button
                            type="button"
                            className="btn btn-subtle btn-sm"
                            style={{ padding: "3px 7px", fontSize: 11 }}
                            onClick={() =>
                              uploadVendorDocument(
                                v.id,
                                docType,
                                `${docType.toUpperCase()}_${v.name
                                  .slice(0, 12)
                                  .replace(/\s+/g, "_")}_2026.pdf`
                              )
                            }
                          >
                            Simular carga
                          </button>
                        ) : null}

                        {(status === "Cargado" || status === "Observado") &&
                        (permissions.canReviewTaxes ||
                          permissions.canApproveEvents) ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ padding: "3px 8px", fontSize: 11 }}
                            onClick={() =>
                              verifyVendorDocument(v.id, docType, "Verificado")
                            }
                          >
                            <FileCheck size={11} /> Verificar
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* TABLA DE PROGRAMACIÓN DE PAGOS, RETENCIONES Y BLOQUEOS OBLIGATORIOS */}
      {permissions.canViewCosts ? (
        <div className="card">
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid var(--border-subtle)",
            }}
          >
            <h3 style={{ fontSize: 15.5, fontWeight: 800 }}>
              Programación de Pagos, Retenciones DIAN y Validación de Bloqueos (Reglas 5.3.5 –
              5.3.7)
            </h3>
            <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              El sistema bloquea automáticamente cualquier intento de marcar un pago como
              &ldquo;Listo para programar&rdquo; si falta algún soporte, la revisión de retenciones
              o la firma de aprobación.
            </p>
          </div>

          <div className="table-wrap" style={{ border: "none", borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Beneficiario / Concepto</th>
                  <th>Bruto + IVA</th>
                  <th>Retenciones (Fuente + ICA)</th>
                  <th>Neto a Girar COP</th>
                  <th>Fecha Acordada</th>
                  <th>Estado & Validación Automática</th>
                  <th>Acciones por Rol</th>
                </tr>
              </thead>
              <tbody>
                {scopedPayments.map((pay) => {
                  const ev = visibleEvents.find((e) => e.id === pay.eventId);
                  const vnd = vendors.find((v) => v.id === pay.vendorId);
                  const readiness = validatePaymentReadiness(pay, vnd);

                  return (
                    <tr key={pay.id}>
                      <td className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                        {ev?.code}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{pay.beneficiaryName}</div>
                        <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                          {pay.concept}
                        </div>
                        {pay.alegraReference ? (
                          <span className="pill pill-slate mono" style={{ fontSize: 10, marginTop: 3 }}>
                            Alegra: {pay.alegraReference}
                          </span>
                        ) : null}
                      </td>
                      <td className="mono" style={{ fontSize: 12 }}>
                        <div>Base: {formatCop(pay.grossAmountCop)}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: 11 }}>
                          + IVA: {formatCop(pay.ivaCop)}
                        </div>
                      </td>
                      <td className="mono" style={{ fontSize: 12 }}>
                        <div>ReteFte: -{formatCop(pay.reteFuenteCop)}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: 11 }}>
                          ReteICA: -{formatCop(pay.reteIcaCop)}
                        </div>
                      </td>
                      <td className="mono" style={{ fontWeight: 800, fontSize: 13.5 }}>
                        {formatCop(pay.netAmountCop)}
                      </td>
                      <td style={{ fontSize: 12 }}>
                        {formatDateShort(pay.scheduledDate)}
                      </td>
                      <td style={{ maxWidth: 270 }}>
                        <span
                          className={`pill ${
                            pay.status === "Pagado" ||
                            pay.status === "Listo para programar" ||
                            pay.status === "Programado"
                              ? "pill-emerald"
                              : pay.status === "Documentación pendiente"
                              ? "pill-coral"
                              : "pill-amber"
                          }`}
                        >
                          {pay.status}
                        </span>
                        {!readiness.canSchedule && pay.status !== "Pagado" ? (
                          <div
                            style={{
                              marginTop: 5,
                              fontSize: 11,
                              color: "var(--accent-coral)",
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 4,
                            }}
                          >
                            <AlertOctagon size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                            <span>{readiness.blockers[0]}</span>
                          </div>
                        ) : (
                          <div
                            style={{
                              marginTop: 4,
                              fontSize: 11,
                              color: "var(--accent-emerald)",
                              display: "flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <ShieldCheck size={13} /> 5/5 soportes, retenciones y firma OK
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                          {permissions.canReviewTaxes && pay.status !== "Pagado" ? (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openTaxReviewModal(pay.id)}
                            >
                              <Calculator size={12} />{" "}
                              {pay.taxReviewed
                                ? "Editar Retenciones"
                                : "Revisar Retenciones"}
                            </button>
                          ) : null}

                          {permissions.canApproveEvents && !pay.approvedById ? (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => approvePaymentOrder(pay.id)}
                            >
                              <CheckCircle2 size={12} /> Aprobar Pago
                            </button>
                          ) : null}

                          {readiness.canSchedule &&
                          pay.status === "Listo para programar" ? (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                advancePaymentExecution(pay.id, "Programado")
                              }
                            >
                              Programar en Banco
                            </button>
                          ) : null}

                          {readiness.canSchedule && pay.status === "Programado" ? (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                advancePaymentExecution(pay.id, "Pagado")
                              }
                            >
                              Registrar Giro Pagado
                            </button>
                          ) : null}

                          {!readiness.canSchedule && pay.status !== "Pagado" ? (
                            <button
                              type="button"
                              className="btn btn-subtle btn-sm"
                              onClick={() =>
                                advancePaymentExecution(
                                  pay.id,
                                  "Listo para programar"
                                )
                              }
                              title="Probar validación obligatoria de bloqueo"
                            >
                              <Lock size={11} /> Programar (Bloqueado)
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Modal de Revisión Tributaria y Retenciones (Regla 5.3.6) */}
      {taxModalPaymentId ? (
        <div className="overlay-backdrop" onClick={() => setTaxModalPaymentId(null)}>
          <form
            className="modal-panel"
            style={{ maxWidth: 480 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveTaxReview}
          >
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 800 }}>
                Revisión Tributaria y Retenciones (Regla 5.3.6)
              </h3>
            </div>
            <div className="modal-body" style={{ display: "grid", gap: 12 }}>
              <div>
                <label className="field-label">IVA Liquidado (COP)</label>
                <input
                  type="number"
                  min={0}
                  className="input mono"
                  value={taxIva}
                  onChange={(e) => setTaxIva(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="field-label">Retención en la Fuente (COP)</label>
                <input
                  type="number"
                  min={0}
                  className="input mono"
                  value={taxReteFuente}
                  onChange={(e) => setTaxReteFuente(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="field-label">Retención de Industria y Comercio — ReteICA (COP)</label>
                <input
                  type="number"
                  min={0}
                  className="input mono"
                  value={taxReteIca}
                  onChange={(e) => setTaxReteIca(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="field-label">Concepto Contable / Responsabilidades RUT</label>
                <textarea
                  className="textarea"
                  value={taxNotes}
                  onChange={(e) => setTaxNotes(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setTaxModalPaymentId(null)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Validar Retenciones
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
