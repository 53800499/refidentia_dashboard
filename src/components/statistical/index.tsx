"use client";

import React, { useMemo, useState } from "react";
import ComponentCard from "@/components/common/ComponentCard";
import useTransactions from "@/hooks/useTansaction";
import useInvoice from "@/hooks/useInvoice";
import useCustomer from "@/hooks/useCustomer";
import { useCompanySettings } from "@/hooks/useCompanySettings";
import { exportStatisticsToPdf } from "@/lib/pdfTemplates";

type RangeKey = "7d" | "30d" | "90d" | "all";

export default function Statistical() {
  const { allTransactions } = useTransactions({ initialPageSize: 100 });
  const { allInvoices } = useInvoice({ initialPageSize: 100 });
  const { allCustomers } = useCustomer({ initialPageSize: 100 });
  const { settings } = useCompanySettings();

  const [range, setRange] = useState<RangeKey>("30d");
  const [searchTerm, setSearchTerm] = useState("");
  const baseTimestamp = useMemo(() => {
    const allDates = [...allTransactions.map((tx) => tx.createdAt), ...allInvoices.map((inv) => inv.createdAt)];
    if (allDates.length === 0) return null;
    return Math.max(...allDates.map((value) => new Date(value).getTime()).filter((value) => !Number.isNaN(value)));
  }, [allTransactions, allInvoices]);

  const cutoffDate = useMemo(() => {
    if (range === "all") return null;
    if (!baseTimestamp) return null;
    const map: Record<Exclude<RangeKey, "all">, number> = {
      "7d": 7,
      "30d": 30,
      "90d": 90,
    };
    return new Date(baseTimestamp - map[range] * 24 * 60 * 60 * 1000);
  }, [range, baseTimestamp]);

  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((tx) => {
      const dateOk = cutoffDate ? new Date(tx.createdAt) >= cutoffDate : true;
      const term = searchTerm.trim().toLowerCase();
      const searchOk =
        !term ||
        tx.reference.toLowerCase().includes(term) ||
        (tx.customer?.name || "").toLowerCase().includes(term) ||
        (tx.customer?.email || "").toLowerCase().includes(term);
      return dateOk && searchOk;
    });
  }, [allTransactions, cutoffDate, searchTerm]);

  const filteredInvoices = useMemo(() => {
    return allInvoices.filter((inv) => {
      const dateOk = cutoffDate ? new Date(inv.createdAt) >= cutoffDate : true;
      const term = searchTerm.trim().toLowerCase();
      const searchOk =
        !term ||
        inv.invoiceNumber.toLowerCase().includes(term) ||
        (inv.customerName || "").toLowerCase().includes(term) ||
        (inv.customerEmail || "").toLowerCase().includes(term);
      return dateOk && searchOk;
    });
  }, [allInvoices, cutoffDate, searchTerm]);

  const metrics = useMemo(() => {
    const transactionsAmount = filteredTransactions.reduce(
      (sum, tx) => sum + (tx.amount || 0),
      0
    );
    const paidInvoices = filteredInvoices.filter((inv) => inv.status === "Paid");
    const pendingInvoices = filteredInvoices.filter(
      (inv) => inv.status === "Pending" || inv.status === "Draft"
    );
    const paidAmount = paidInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const failedTx = filteredTransactions.filter((tx) => tx.status === "failed").length;

    return {
      transactionsCount: filteredTransactions.length,
      transactionsAmount,
      invoicesCount: filteredInvoices.length,
      paidAmount,
      pendingCount: pendingInvoices.length,
      clientsCount: allCustomers.length,
      failedTx,
    };
  }, [filteredTransactions, filteredInvoices, allCustomers.length]);

  const topCustomers = useMemo(() => {
    const totals = new Map<string, number>();
    filteredInvoices.forEach((inv) => {
      const key = inv.customerName || inv.customerEmail || "Client inconnu";
      totals.set(key, (totals.get(key) || 0) + inv.totalAmount);
    });
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [filteredInvoices]);

  const invoiceStatusStats = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredInvoices.forEach((inv) => {
      counts[inv.status] = (counts[inv.status] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [filteredInvoices]);

  const periodLabel =
    range === "7d"
      ? "7 derniers jours"
      : range === "30d"
      ? "30 derniers jours"
      : range === "90d"
      ? "90 derniers jours"
      : "Toutes periodes";

  const handleExport = () => {
    exportStatisticsToPdf(
      {
        periodLabel,
        kpis: [
          { label: "Transactions", value: String(metrics.transactionsCount) },
          {
            label: "Montant transactions",
            value: `${metrics.transactionsAmount.toLocaleString("fr-FR")} XOF`,
          },
          { label: "Factures", value: String(metrics.invoicesCount) },
          { label: "Factures en attente", value: String(metrics.pendingCount) },
          { label: "Clients", value: String(metrics.clientsCount) },
          { label: "Transactions echouees", value: String(metrics.failedTx) },
        ],
        topCustomers,
        statusBreakdown: invoiceStatusStats,
      },
      settings
    );
  };

  return (
    <div className="space-y-6">
      <ComponentCard
        title="Pilotage statistique"
        desc="Vue analytique complete des transactions, factures et clients."
        exportBtn={{ text: "Exporter PDF", onClick: handleExport }}
        filters={
          <>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher client, email, reference..."
              className="border rounded-lg px-4 py-2 w-full md:w-64"
            />
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as RangeKey)}
              className="border rounded-lg px-4 py-2 w-full md:w-56"
              aria-label="Période d'analyse"
            >
              <option value="7d">7 derniers jours</option>
              <option value="30d">30 derniers jours</option>
              <option value="90d">90 derniers jours</option>
              <option value="all">Toutes periodes</option>
            </select>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="text-sm text-gray-500">Transactions</div>
            <div className="text-2xl font-semibold text-gray-900">{metrics.transactionsCount}</div>
            <div className="text-xs text-gray-500">
              {metrics.transactionsAmount.toLocaleString("fr-FR")} XOF
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="text-sm text-gray-500">Factures</div>
            <div className="text-2xl font-semibold text-gray-900">{metrics.invoicesCount}</div>
            <div className="text-xs text-gray-500">{metrics.pendingCount} en attente</div>
          </div>
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="text-sm text-gray-500">Montant facture payee</div>
            <div className="text-2xl font-semibold text-gray-900">
              {metrics.paidAmount.toLocaleString("fr-FR")} XOF
            </div>
            <div className="text-xs text-gray-500">Cumul sur la periode</div>
          </div>
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="text-sm text-gray-500">Clients suivis</div>
            <div className="text-2xl font-semibold text-gray-900">{metrics.clientsCount}</div>
            <div className="text-xs text-red-500">
              {metrics.failedTx} transactions echouees
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-xl border border-gray-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Top clients par montant facture
            </h3>
            <div className="space-y-2">
              {topCustomers.length === 0 ? (
                <div className="text-sm text-gray-500">Aucune donnee disponible.</div>
              ) : (
                topCustomers.map((customer) => (
                  <div
                    key={customer.name}
                    className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                  >
                    <span className="text-sm text-gray-700">{customer.name}</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {customer.value.toLocaleString("fr-FR")} XOF
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Repartition des statuts de factures
            </h3>
            <div className="space-y-2">
              {invoiceStatusStats.length === 0 ? (
                <div className="text-sm text-gray-500">Aucune donnee disponible.</div>
              ) : (
                invoiceStatusStats.map((item) => (
                  <div
                    key={item.status}
                    className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                  >
                    <span className="text-sm text-gray-700">{item.status}</span>
                    <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-4">
          <h3 className="mb-3 text-sm font-semibold text-gray-800">
            Dernieres transactions sur la periode ({periodLabel})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-600">
                  <th className="py-2 pr-3">Reference</th>
                  <th className="py-2 pr-3">Client</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Montant</th>
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">Statut</th>
                  <th className="py-2 pr-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.slice(0, 10).map((tx) => (
                  <tr key={tx.id} className="border-b border-gray-100 text-gray-700">
                    <td className="py-2 pr-3">{tx.reference}</td>
                    <td className="py-2 pr-3">{tx.customer?.name || tx.customer?.id}</td>
                    <td className="py-2 pr-3">{tx.customer?.email || "N/A"}</td>
                    <td className="py-2 pr-3">
                      {(tx.amount || 0).toLocaleString("fr-FR")} {tx.currency}
                    </td>
                    <td className="py-2 pr-3">{tx.paymentMethod}</td>
                    <td className="py-2 pr-3">{tx.status}</td>
                    <td className="py-2 pr-3">
                      {new Date(tx.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ComponentCard>
    </div>
  );
}

