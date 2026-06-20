import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { CompanySettings } from "@/hooks/useCompanySettings";
import type { Invoice } from "@/interface/Invoice";
import type { Transaction } from "@/interface/transaction";

const DEFAULT_COMPANY: CompanySettings = {
  companyName: "Refidentia",
  ifu: "",
  address: "",
  phone: "",
  email: "",
  website: "",
  logo: "",
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR");
}

function formatCurrency(value: number, currency: string) {
  return `${value.toLocaleString("fr-FR")} ${currency}`;
}

function buildDocumentTitle(doc: jsPDF, title: string, company: CompanySettings) {
  doc.setFontSize(18);
  doc.setTextColor(31, 41, 55);
  doc.text(title, 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(75, 85, 99);
  doc.text(company.companyName || DEFAULT_COMPANY.companyName, 14, 27);
  if (company.address) doc.text(company.address, 14, 33);
  if (company.phone || company.email) {
    doc.text([company.phone, company.email].filter(Boolean).join(" | "), 14, 39);
  }
}

export function exportInvoiceToPdf(invoice: Invoice, settings?: CompanySettings) {
  const company = settings ? { ...DEFAULT_COMPANY, ...settings } : DEFAULT_COMPANY;
  const doc = new jsPDF();
  buildDocumentTitle(doc, "Facture client", company);

  autoTable(doc, {
    startY: 46,
    theme: "grid",
    body: [
      ["Numero", invoice.invoiceNumber],
      ["Date", formatDate(invoice.createdAt)],
      ["Statut", invoice.status],
      ["Type", invoice.type],
      ["Client", invoice.customerName || "Client non renseigne"],
      ["Email client", invoice.customerEmail || "N/A"],
      ["EMECEF", invoice.emecefNumber || "N/A"],
    ],
    styles: { fontSize: 10 },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [249, 250, 251] } },
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 8,
    head: [["Description", "Qte", "PU HT", "Taxe %", "Montant"]],
    body: invoice.items.map((item) => [
      item.description,
      String(item.quantity),
      formatCurrency(item.unitPrice, invoice.currency),
      `${item.taxRate}%`,
      formatCurrency(item.totalAmount, invoice.currency),
    ]),
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 },
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 8,
    theme: "plain",
    body: [
      ["Sous-total", formatCurrency(invoice.subtotal, invoice.currency)],
      ["Taxe", formatCurrency(invoice.taxAmount, invoice.currency)],
      ["Total", formatCurrency(invoice.totalAmount, invoice.currency)],
    ],
    styles: { fontSize: 11 },
    columnStyles: { 0: { fontStyle: "bold" }, 1: { halign: "right" } },
    tableWidth: 90,
    margin: { left: 106 },
  });

  doc.save(`facture-${invoice.invoiceNumber}.pdf`);
}

export function exportTransactionsToPdf(
  transactions: Transaction[],
  settings?: CompanySettings
) {
  const company = settings ? { ...DEFAULT_COMPANY, ...settings } : DEFAULT_COMPANY;
  const doc = new jsPDF({ orientation: "landscape" });
  buildDocumentTitle(doc, "Export des transactions", company);

  autoTable(doc, {
    startY: 46,
    head: [["Reference", "Client", "Email", "Montant", "Mode", "Statut", "Date"]],
    body: transactions.map((tx) => [
      tx.reference,
      tx.customer?.name || tx.customer?.id || "Client inconnu",
      tx.customer?.email || "N/A",
      formatCurrency(tx.amount ?? 0, tx.currency || "XOF"),
      tx.paymentMethod,
      tx.status,
      formatDate(tx.createdAt),
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [22, 163, 74] },
  });

  doc.save(`transactions-${new Date().toISOString().slice(0, 10)}.pdf`);
}

interface StatisticsExportData {
  periodLabel: string;
  kpis: Array<{ label: string; value: string }>;
  topCustomers: Array<{ name: string; value: number }>;
  statusBreakdown: Array<{ status: string; count: number }>;
}

export function exportStatisticsToPdf(
  data: StatisticsExportData,
  settings?: CompanySettings
) {
  const company = settings ? { ...DEFAULT_COMPANY, ...settings } : DEFAULT_COMPANY;
  const doc = new jsPDF();
  buildDocumentTitle(doc, "Rapport statistique", company);

  autoTable(doc, {
    startY: 46,
    theme: "grid",
    body: [["Periode", data.periodLabel]],
    styles: { fontSize: 10 },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [249, 250, 251] } },
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 6,
    head: [["Indicateur", "Valeur"]],
    body: data.kpis.map((kpi) => [kpi.label, kpi.value]),
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 9 },
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 6,
    head: [["Top clients", "Montant depense"]],
    body: data.topCustomers.map((customer) => [
      customer.name,
      `${customer.value.toLocaleString("fr-FR")} XOF`,
    ]),
    headStyles: { fillColor: [22, 163, 74] },
    styles: { fontSize: 9 },
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 6,
    head: [["Statut facture", "Nombre"]],
    body: data.statusBreakdown.map((item) => [item.status, String(item.count)]),
    headStyles: { fillColor: [234, 88, 12] },
    styles: { fontSize: 9 },
  });

  doc.save(`statistiques-${new Date().toISOString().slice(0, 10)}.pdf`);
}
