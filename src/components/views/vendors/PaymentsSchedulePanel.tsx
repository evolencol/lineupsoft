"use client";

import React from "react";
import { AlertOctagon, Calculator, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { formatCop, formatDateShort, validatePaymentReadiness } from "@/lib/formatters";
import { EventProject, EventVendor, PaymentOrder } from "@/types/lineup";

export function PaymentsSchedulePanel({
  scopedPayments,
  visibleEvents,
  vendors,
  canReviewTaxes,
  canApproveEvents,
  onOpenTaxModal,
  onApprovePayment,
  onAdvanceExecution,
}: {
  scopedPayments: PaymentOrder[];
  visibleEvents: EventProject[];
  vendors: EventVendor[];
  canReviewTaxes: boolean;
  canApproveEvents: boolean;
  onOpenTaxModal: (paymentId: string) => void;
  onApprovePayment: (paymentId: string) => void;
  onAdvanceExecution: (
    paymentId: string,
    nextStatus: "Listo para programar" | "Programado" | "Pagado"
  ) => void;
}) {
  return (
    <div className="card">
      <div
        style={{
          padding: "14px 18px",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <h3 style={{ fontSize: 15, fontWeight: 700 }}>
          Órdenes de pago y retenciones ({scopedPayments.length})
        </h3>
        <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
          Regla 5.3.5: el pago queda bloqueado hasta completar soportes, retenciones y firma.
        </p>
      </div>

      <div className="table-wrap" style={{ border: "none", borderRadius: 0, boxShadow: "none" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Beneficiario</th>
              <th>Neto a girar</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {scopedPayments.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state-clean">
                  No hay órdenes de pago registradas en este alcance.
                </td>
              </tr>
            ) : (
              scopedPayments.map((pay) => {
                const ev = visibleEvents.find((e) => e.id === pay.eventId);
                const vnd = vendors.find((v) => v.id === pay.vendorId);
                const readiness = validatePaymentReadiness(pay, vnd);

                return (
                  <tr key={pay.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{pay.beneficiaryName}</div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                        <span className="mono">{ev?.code}</span> · {pay.concept}
                      </div>
                    </td>
                    <td>
                      <div className="mono" style={{ fontWeight: 700 }}>
                        {formatCop(pay.netAmountCop)}
                      </div>
                      <div className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>
                        Base {formatCop(pay.grossAmountCop)} · Ret{" "}
                        -{formatCop(pay.reteFuenteCop + pay.reteIcaCop)}
                      </div>
                    </td>
                    <td style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                      {formatDateShort(pay.scheduledDate)}
                    </td>
                    <td style={{ maxWidth: 240 }}>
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
                            marginTop: 4,
                            fontSize: 11,
                            color: "var(--bad)",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <AlertOctagon size={12} style={{ flexShrink: 0 }} />
                          <span>{readiness.blockers[0]}</span>
                        </div>
                      ) : (
                        <div
                          style={{
                            marginTop: 4,
                            fontSize: 11,
                            color: "var(--good)",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <ShieldCheck size={12} /> Requisitos OK
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {canReviewTaxes && pay.status !== "Pagado" ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onOpenTaxModal(pay.id)}
                          >
                            <Calculator size={12} /> Retenciones
                          </button>
                        ) : null}

                        {canApproveEvents && !pay.approvedById ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onApprovePayment(pay.id)}
                          >
                            <CheckCircle2 size={12} /> Aprobar
                          </button>
                        ) : null}

                        {readiness.canSchedule && pay.status === "Listo para programar" ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onAdvanceExecution(pay.id, "Programado")}
                          >
                            Programar
                          </button>
                        ) : null}

                        {readiness.canSchedule && pay.status === "Programado" ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onAdvanceExecution(pay.id, "Pagado")}
                          >
                            Marcar pagado
                          </button>
                        ) : null}

                        {!readiness.canSchedule && pay.status !== "Pagado" ? (
                          <button
                            type="button"
                            className="btn btn-subtle btn-sm"
                            onClick={() =>
                              onAdvanceExecution(pay.id, "Listo para programar")
                            }
                          >
                            <Lock size={11} /> Bloqueado
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
