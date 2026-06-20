'use client'

import { useState, useEffect, useMemo } from "react";
import { useApiService } from "./useApiService";
import { Invoice, InvoiceItem } from "@/interface/Invoice";
import { InvoiceData } from "@/mocks/invoice";
import { v4 as uuidv4 } from 'uuid';
import { useCompanySettings } from "./useCompanySettings";
import { exportInvoiceToPdf } from "@/lib/pdfTemplates";

interface UseInvoiceOptions {
  initialPageSize?: number;
}

export default function useInvoice({ initialPageSize = 10 }: UseInvoiceOptions = {}) {
  const { fetchAll, create, update, remove, data: apiData, loading: apiLoading, error: apiError } = useApiService<Invoice[]>();

  const { settings } = useCompanySettings();

  const [invoices, setInvoices] = useState<Invoice[]>(InvoiceData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Draft" | "Pending" | "Validated" | "Rejected" | "Paid"
  >("All");
  const [typeFilter, setTypeFilter] = useState<"All" | "EMECEF" | "NORMAL">("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      await fetchAll("invoices");

      if (apiData && apiData.length > 0) {
        setInvoices(apiData as Invoice[]);
      } else {
        setInvoices(InvoiceData);
      }

      setError(null);
    } catch (err: any) {
      setInvoices(InvoiceData);
      setError(err.message || "Erreur lors du chargement des factures");
    } finally {
      setLoading(false);
    }
  };

  const generateInvoiceNumber = () => {
    const year = new Date().getFullYear();
    const count = invoices.length + 1;
    return `FAC-${year}-${String(count).padStart(5, "0")}`;
  };

  const createInvoice = async (
    customerName: string,
    customerEmail: string | undefined,
    items: InvoiceItem[],
    currency: Invoice["currency"] = "XOF",
    type: "EMECEF" | "NORMAL" = "NORMAL"
  ) => {
    try {
      setLoading(true);

      const subtotal = items.reduce((acc, item) => acc + item.subtotal, 0);
      const taxAmount = items.reduce((acc, item) => acc + item.taxAmount, 0);
      const totalAmount = items.reduce((acc, item) => acc + item.totalAmount, 0);

      const taxRate = subtotal > 0
        ? Number(((taxAmount / subtotal) * 100).toFixed(2))
        : items[0]?.taxRate ?? 0;

      const newInvoice: Invoice = {
        id: uuidv4(),
        merchantId: "merchant-1",
        invoiceNumber: generateInvoiceNumber(),
        type,
        customerName: customerName || undefined,
        customerEmail: customerEmail || undefined,
        items,
        subtotal,
        taxRate,
        taxAmount,
        totalAmount,
        currency,
        status: "Draft",
        createdAt: new Date().toISOString(),
      };

      await create("invoices", newInvoice);

      setInvoices(prev => [newInvoice, ...prev]);

      return newInvoice;
    } catch (err: any) {
      setError(err.message || "Erreur lors de la création");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const validateWithEMECEF = async (invoice: Invoice) => {
    try {
      setLoading(true);

      const updated: Invoice = {
        ...invoice,
        status: "Validated",
        emecefNumber: `EME-${Date.now()}`,
        emecefQrCode: `https://emecef.fake/${invoice.invoiceNumber}`,
      };

      await update("invoices", invoice.id, updated);

      setInvoices(prev =>
        prev.map(inv => (inv.id === invoice.id ? updated : inv))
      );

      return updated;
    } catch (err: any) {
      setError("Erreur validation EMECEF");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const markAsPaid = async (invoice: Invoice) => {
    try {
      const updated: Invoice = {
        ...invoice,
        status: "Paid",
        paidAt: new Date().toISOString(),
      };

      await update("invoices", invoice.id, updated);

      setInvoices(prev =>
        prev.map(inv => (inv.id === invoice.id ? updated : inv))
      );

      return updated;
    } catch (err: any) {
      setError("Erreur lors du paiement");
      return null;
    }
  };

  const deleteInvoice = async (id: string) => {
    try {
      await remove("invoices", id);
      setInvoices(prev => prev.filter(inv => inv.id !== id));
    } catch (err: any) {
      setError("Erreur suppression");
      return null;
    }
  };

  const downloadPdf = (invoice: Invoice) => {
    exportInvoiceToPdf(invoice, settings);
  };

  const sendByEmail = (invoice: Invoice) => {
    console.log("Envoi email :", invoice.invoiceNumber);
  };

  const sendByWhatsapp = (invoice: Invoice) => {
    console.log("Envoi WhatsApp :", invoice.invoiceNumber);
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || inv.status === statusFilter;

      const matchesType =
        typeFilter === "All" || inv.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [invoices, searchTerm, statusFilter, typeFilter]);

  const totalPages = Math.ceil(filteredInvoices.length / pageSize);

  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInvoices.slice(start, start + pageSize);
  }, [filteredInvoices, currentPage, pageSize]);

  return {
    invoices: paginatedInvoices,
    allInvoices: invoices,
    loading: loading || apiLoading,
    error: error || apiError,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    fetchInvoices,
    createInvoice,
    validateWithEMECEF,
    markAsPaid,
    deleteInvoice,
    downloadPdf,
    sendByEmail,
    sendByWhatsapp,
  };
}
