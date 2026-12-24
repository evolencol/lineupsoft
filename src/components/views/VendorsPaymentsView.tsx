"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, CreditCard, Plus, Users } from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { formatCop, getVendorCompliance } from "@/lib/formatters";
import { AddPaymentOrderFormCard, AddVendorFormCard } from "./vendors/VendorFormsPanel";
import { VendorDocChecklist } from "./vendors/VendorDocChecklist";
import { PaymentsSchedulePanel } from "./vendors/PaymentsSchedulePanel";
import { TaxReviewModal } from "./vendors/TaxReviewModal";

type VendorsTab = "vendors" | "payments";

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

  const [tab, setTab] = useState<VendorsTab>("vendors");
  const [evFilter, setEvFilter] = useState<string>(eventId || "ALL");
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [expandedVendorId, setExpandedVendorId] = useState<string | null>(null);
  const [taxModalPaymentId, setTaxModalPaymentId] = useState<string | null>(null);

  const activeScopeIds = new Set(
    eventId
      ? [eventId]
      : evFilter === "ALL"
      ? visibleEvents.map((e) => e.id)
      : [evFilter]
  );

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
  const blockedCount = scopedPayments.filter(
    (p) => p.status === "Documentación pendiente"
  ).length;

  const activeTaxPayment = taxModalPaymentId
    ? payments.find((p) => p.id === taxModalPaymentId) || null
    : null;

  return (
    <div className="module-stack">
      {globalMode ? (
        <div className="module-header" style={{ marginBottom: 0 }}>
          <div>
            <h1>Proveedores y Pagos</h1>
            <p>Expedientes de soportes obligatorios y programación de pagos por evento.</p>
          </div>
          <select
            className="select"
            style={{ width: 230 }}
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
      ) : null}

      {/* Barra limpia: Sub-tabs + botón contextual */}
      <div className="module-toolbar" style={{ marginBottom: 0 }}>
        <div className="subtabs" role="tablist" aria-label="Submódulos proveedores">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "vendors"}
            className={`subtab ${tab === "vendors" ? "active" : ""}`}
            onClick={() => setTab("vendors")}
          >
            <Users size={14} /> Proveedores y Artistas
            <span className="subtab-count">{scopedVendors.length}</span>
          </button>
          {permissions.canViewCosts ? (
            <button
              type="button"
              role="tab"
              aria-selected={tab === "payments"}
              className={`subtab ${tab === "payments" ? "active" : ""}`}
              onClick={() => setTab("payments")}
            >
              <CreditCard size={14} /> Pagos y Retenciones
              {blockedCount > 0 ? (
                <span className="subtab-count warn">{blockedCount}</span>
              ) : (
                <span className="subtab-count">{scopedPayments.length}</span>
              )}
            </button>
          ) : null}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          {tab === "vendors" && permissions.canCreateEdit ? (
            <button
              type="button"
              id="btn-new-vendor"
              className="btn btn-primary btn-sm"
              onClick={() => setShowAddVendor((v) => !v)}
            >
              <Plus size={14} /> Vincular proveedor
            </button>
          ) : null}
          {tab === "payments" && permissions.canViewCosts && permissions.canCreateEdit ? (
            <button
              type="button"
              id="btn-new-payment-order"
              className="btn btn-primary btn-sm"
              onClick={() => setShowAddPayment((v) => !v)}
            >
              <Plus size={14} /> Nueva orden de pago
            </button>
          ) : null}
        </div>
      </div>

      {showAddVendor ? (
        <AddVendorFormCard
          eventId={eventId}
          visibleEvents={visibleEvents}
          onSubmit={addVendor}
          onClose={() => setShowAddVendor(false)}
        />
      ) : null}

      {showAddPayment ? (
        <AddPaymentOrderFormCard
          eventId={eventId}
          visibleEvents={visibleEvents}
          vendors={vendors}
          onSubmit={createPaymentOrder}
          onClose={() => setShowAddPayment(false)}
        />
      ) : null}

      {/* SUB-MÓDULO 1: Lista compacta con checklist desplegable bajo demanda */}
      {tab === "vendors" ? (
        <div style={{ display: "grid", gap: 12 }}>
          {scopedVendors.length === 0 ? (
            <div className="card empty-state-clean">
              No hay proveedores o artistas vinculados para este alcance.
            </div>
          ) : (
            scopedVendors.map((v) => {
              const ev = visibleEvents.find((e) => e.id === v.eventId);
              const comp = getVendorCompliance(v);
              const isOpen = expandedVendorId === v.id;

              return (
                <div key={v.id} className="card card-padded">
                  <div className="vendor-card-header">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: 6,
                          marginBottom: 4,
                        }}
                      >
                        <span className={`pill ${v.type === "Artista" ? "pill-brand" : "pill-blue"}`}>
                          {v.type}
                        </span>
                        <span className="pill pill-slate mono">{ev?.code}</span>
                        <span
                          className={`pill ${
                            v.hiringStatus === "Contratado" ? "pill-emerald" : "pill-amber"
                          }`}
                        >
                          {v.hiringStatus}
                        </span>
                      </div>
                      <h3 style={{ fontSize: 15.5, fontWeight: 700 }}>{v.name}</h3>
                      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                        {v.serviceDescription} · NIT/CC {v.nitOrId}
                      </div>
                    </div>

                    <div
                      className="vendor-card-actions"
                      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}
                    >
                      {permissions.canViewCosts || currentUser?.role === "proveedor" ? (
                        <div className="vendor-card-price" style={{ textAlign: "right" }}>
                          <div className="mono" style={{ fontSize: 15, fontWeight: 700 }}>
                            {formatCop(v.agreedAmountCop)}
                          </div>
                          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                            Soportes: {comp.pct}%
                          </div>
                        </div>
                      ) : null}

                      {v.hiringStatus !== "Contratado" && permissions.canCreateEdit ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => confirmVendorHiring(v.id)}
                        >
                          Contratar
                        </button>
                      ) : null}

                      <button
                        type="button"
                        className={`btn btn-sm ${isOpen ? "btn-primary" : "btn-subtle"}`}
                        onClick={() => setExpandedVendorId(isOpen ? null : v.id)}
                      >
                        Expediente ({comp.pct}%)
                        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </div>
                  </div>

                  {isOpen ? (
                    <VendorDocChecklist
                      vendor={v}
                      canVerify={
                        permissions.canReviewTaxes || permissions.canApproveEvents
                      }
                      onUpload={uploadVendorDocument}
                      onVerify={verifyVendorDocument}
                    />
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      ) : null}

      {/* SUB-MÓDULO 2: Programación de pagos y retenciones */}
      {tab === "payments" && permissions.canViewCosts ? (
        <PaymentsSchedulePanel
          scopedPayments={scopedPayments}
          visibleEvents={visibleEvents}
          vendors={vendors}
          canReviewTaxes={permissions.canReviewTaxes}
          canApproveEvents={permissions.canApproveEvents}
          onOpenTaxModal={setTaxModalPaymentId}
          onApprovePayment={approvePaymentOrder}
          onAdvanceExecution={advancePaymentExecution}
        />
      ) : null}

      {activeTaxPayment ? (
        <TaxReviewModal
          payment={activeTaxPayment}
          onSave={reviewPaymentTaxes}
          onClose={() => setTaxModalPaymentId(null)}
        />
      ) : null}
    </div>
  );
}
