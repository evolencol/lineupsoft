"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { EventProject, EventVendor } from "@/types/lineup";

export function AddVendorFormCard({
  eventId,
  visibleEvents,
  onSubmit,
  onClose,
}: {
  eventId?: string;
  visibleEvents: EventProject[];
  onSubmit: (payload: {
    eventId: string;
    type: "Proveedor" | "Artista";
    name: string;
    nitOrId: string;
    taxRegime: EventVendor["taxRegime"];
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    serviceDescription: string;
    agreedAmountCop: number;
    hasQuotation: boolean;
    hasContract: boolean;
    requiresSocialSecurity: boolean;
  }) => void;
  onClose: () => void;
}) {
  const [vEventId, setVEventId] = useState(eventId || visibleEvents[0]?.id || "");
  const [vType, setVType] = useState<"Proveedor" | "Artista">("Proveedor");
  const [vName, setVName] = useState("");
  const [vNit, setVNit] = useState("");
  const [vRegime, setVRegime] =
    useState<EventVendor["taxRegime"]>("Responsable de IVA");
  const [vContact, setVContact] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vService, setVService] = useState("");
  const [vAmount, setVAmount] = useState("");
  const [vHasQuote, setVHasQuote] = useState(true);
  const [vHasContract, setVHasContract] = useState(false);
  const [vReqPila, setVReqPila] = useState(true);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      eventId: eventId || vEventId || visibleEvents[0]?.id || "",
      type: vType,
      name: vName,
      nitOrId: vNit,
      taxRegime: vRegime,
      contactName: vContact,
      contactEmail: vEmail,
      contactPhone: "",
      serviceDescription: vService,
      agreedAmountCop: Number(vAmount) || 0,
      hasQuotation: vHasQuote,
      hasContract: vHasContract,
      requiresSocialSecurity: vReqPila,
    });
    onClose();
  };

  return (
    <form onSubmit={handleCreate} className="card card-padded module-stack" style={{ gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 700, fontSize: 15 }}>Vincular proveedor o artista</span>
        <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={onClose}>
          <X size={15} />
        </button>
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
          <label className="field-label">Razón Social / Nombre *</label>
          <input
            type="text"
            required
            className="input"
            value={vName}
            onChange={(e) => setVName(e.target.value)}
            placeholder="Ej. Escenarios & Rigging Colombia"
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
            onChange={(e) => setVRegime(e.target.value as EventVendor["taxRegime"])}
          >
            <option value="Responsable de IVA">Responsable de IVA</option>
            <option value="No responsable de IVA (Persona Natural)">
              No responsable de IVA (Persona Natural)
            </option>
            <option value="Gran Contribuyente">Gran Contribuyente</option>
          </select>
        </div>

        <div>
          <label className="field-label">Contacto *</label>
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
          <label className="field-label">Correo facturación *</label>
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
          <label className="field-label">Servicio contratado *</label>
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
          <label className="field-label">Valor acordado COP *</label>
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
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12.5 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              checked={vHasQuote}
              onChange={(e) => setVHasQuote(e.target.checked)}
            />
            Cotización (Regla 5.3.4)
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
            Exigir PILA
          </label>
        </div>

        <button type="submit" className="btn btn-primary btn-sm">
          Guardar proveedor
        </button>
      </div>
    </form>
  );
}

export function AddPaymentOrderFormCard({
  eventId,
  visibleEvents,
  vendors,
  onSubmit,
  onClose,
}: {
  eventId?: string;
  visibleEvents: EventProject[];
  vendors: EventVendor[];
  onSubmit: (payload: {
    eventId: string;
    vendorId: string;
    concept: string;
    grossAmountCop: number;
    scheduledDate: string;
  }) => void;
  onClose: () => void;
}) {
  const [pEventId, setPEventId] = useState(eventId || visibleEvents[0]?.id || "");
  const [pVendorId, setPVendorId] = useState("");
  const [pConcept, setPConcept] = useState("");
  const [pAmount, setPAmount] = useState("");
  const [pDate, setPDate] = useState("2026-12-30");

  const targetEv = eventId || pEventId || visibleEvents[0]?.id || "";
  const evVendors = vendors.filter((v) => v.eventId === targetEv);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenVendor = pVendorId || evVendors[0]?.id || "";
    if (!chosenVendor) return;
    onSubmit({
      eventId: targetEv,
      vendorId: chosenVendor,
      concept: pConcept,
      grossAmountCop: Number(pAmount) || 0,
      scheduledDate: pDate,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="card card-padded module-stack" style={{ gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 700, fontSize: 15 }}>Nueva orden de pago</span>
        <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={onClose}>
          <X size={15} />
        </button>
      </div>

      <div
        style={{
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
          <label className="field-label">Beneficiario *</label>
          <select
            className="select"
            value={pVendorId || evVendors[0]?.id || ""}
            onChange={(e) => setPVendorId(e.target.value)}
          >
            {evVendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Concepto *</label>
          <input
            type="text"
            required
            className="input"
            placeholder="Ej. Anticipo 50%"
            value={pConcept}
            onChange={(e) => setPConcept(e.target.value)}
          />
        </div>

        <div>
          <label className="field-label">Valor base COP *</label>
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
          <label className="field-label">Fecha acordada *</label>
          <input
            type="date"
            required
            className="input"
            value={pDate}
            onChange={(e) => setPDate(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Crear orden
        </button>
      </div>
    </form>
  );
}
