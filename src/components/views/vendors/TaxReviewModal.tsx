"use client";

import React, { useState } from "react";
import { PaymentOrder } from "@/types/lineup";

export function TaxReviewModal({
  payment,
  onSave,
  onClose,
}: {
  payment: PaymentOrder;
  onSave: (
    paymentId: string,
    payload: {
      ivaCop: number;
      reteFuenteCop: number;
      reteIcaCop: number;
      taxNotes: string;
    }
  ) => void;
  onClose: () => void;
}) {
  const [ivaCop, setIvaCop] = useState(payment.ivaCop);
  const [reteFuenteCop, setReteFuenteCop] = useState(payment.reteFuenteCop);
  const [reteIcaCop, setReteIcaCop] = useState(payment.reteIcaCop);
  const [taxNotes, setTaxNotes] = useState(
    payment.taxNotes ||
      "Responsabilidades RUT revisadas. ReteFuente e ICA liquidados."
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(payment.id, { ivaCop, reteFuenteCop, reteIcaCop, taxNotes });
    onClose();
  };

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <form
        className="modal-panel"
        style={{ maxWidth: 460 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="modal-header">
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>
            Retenciones · {payment.beneficiaryName}
          </h3>
        </div>
        <div className="modal-body" style={{ display: "grid", gap: 12 }}>
          <div>
            <label className="field-label">IVA Liquidado (COP)</label>
            <input
              type="number"
              min={0}
              className="input mono"
              value={ivaCop}
              onChange={(e) => setIvaCop(Number(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className="field-label">Retención en la Fuente (COP)</label>
            <input
              type="number"
              min={0}
              className="input mono"
              value={reteFuenteCop}
              onChange={(e) => setReteFuenteCop(Number(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className="field-label">ReteICA (COP)</label>
            <input
              type="number"
              min={0}
              className="input mono"
              value={reteIcaCop}
              onChange={(e) => setReteIcaCop(Number(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className="field-label">Concepto contable / RUT</label>
            <textarea
              className="textarea"
              value={taxNotes}
              onChange={(e) => setTaxNotes(e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            Validar retenciones
          </button>
        </div>
      </form>
    </div>
  );
}
