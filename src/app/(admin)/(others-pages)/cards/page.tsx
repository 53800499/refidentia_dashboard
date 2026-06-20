/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import SpinnerScreen from "@/components/ui/spinner/spinner-screen";
import useInvoice from "@/hooks/useInvoice";
import type { Invoice } from "@/interface/Invoice";
import QrCodeImage from "@/components/cards/QrCodeImage";

export default function CardsPage() {
  const { allInvoices, loading } = useInvoice({ initialPageSize: 50 });
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!selectedInvoice && allInvoices.length > 0) {
      setSelectedInvoice(allInvoices[0] as Invoice);
    }
  }, [allInvoices, selectedInvoice]);

  const qrValue = useMemo(() => {
    if (!selectedInvoice) return "";
    return (
      selectedInvoice.emecefQrCode ||
      `https://emecef.fake/${selectedInvoice.invoiceNumber}`
    );
  }, [selectedInvoice]);

  const filteredInvoices = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return allInvoices;
    return allInvoices.filter((inv) => {
      const invoiceNumber = inv.invoiceNumber?.toLowerCase() || "";
      const customerName = inv.customerName?.toLowerCase() || "";
      const customerEmail = inv.customerEmail?.toLowerCase() || "";
      return (
        invoiceNumber.includes(term) ||
        customerName.includes(term) ||
        customerEmail.includes(term)
      );
    });
  }, [allInvoices, searchTerm]);

  if (loading) return <SpinnerScreen />;

  return (
    <>
      <PageBreadcrumb pageTitle="Cartes QR" />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <ComponentCard
          title="Facture à scanner"
          desc="Choisissez la facture à présenter au client."
        >
          <div className="space-y-3">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par numéro, client ou email..."
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
            />
            {allInvoices.length === 0 ? (
              <div className="text-sm text-gray-500">Aucune facture disponible.</div>
            ) : filteredInvoices.length === 0 ? (
              <div className="text-sm text-gray-500">Aucun résultat pour cette recherche.</div>
            ) : (
              filteredInvoices.map((inv) => (
                <button
                  key={inv.id}
                  onClick={() => setSelectedInvoice(inv as Invoice)}
                  className={[
                    "w-full rounded-xl border px-4 py-3 text-left transition",
                    selectedInvoice?.id === inv.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 bg-white hover:bg-gray-50",
                  ].join(" ")}
                >
                  <div className="font-medium text-gray-800">{inv.invoiceNumber}</div>
                  <div className="text-xs text-gray-600">
                    Client: {inv.customerName || "Client non renseigné"}
                  </div>
                  <div className="text-xs text-gray-500">
                    Email: {inv.customerEmail || "N/A"}
                  </div>
                  <div className="text-xs text-gray-500">Statut: {inv.status}</div>
                </button>
              ))
            )}
          </div>
        </ComponentCard>

        <ComponentCard
          title="QR Code paiement"
          desc="Le client scanne ce QR code pour effectuer le paiement."
        >
          {selectedInvoice ? (
            <div className="space-y-4">
              <QrCodeImage value={qrValue} size={320} />
              <div className="space-y-1 text-sm text-gray-600">
                <div>Facture: {selectedInvoice.invoiceNumber}</div>
                <div>Client: {selectedInvoice.customerName || "Client non renseigné"}</div>
                <div>Email: {selectedInvoice.customerEmail || "N/A"}</div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-500">Sélectionnez une facture.</div>
          )}
        </ComponentCard>
      </div>
    </>
  );
}

