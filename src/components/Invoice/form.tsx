'use client'

import React, { useEffect, useState } from "react";
import useInvoice from "@/hooks/useInvoice";
import useCustomer from "@/hooks/useCustomer";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { CirclePlus } from "lucide-react";

export default function InvoiceForm() {
  const { createInvoice, validateWithEMECEF, loading, error } = useInvoice();
  const { allCustomers } = useCustomer();
  const router = useRouter();
  const [errorAdd, setErrorAdd] = useState(false);
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [loadingEMECEF, setLoadingEMECEF] = useState(false);

  const [manualCodePublicName, setManualCodePublicName] = useState("");
  const [manualClientName, setManualClientName] = useState("");
  const [manualClientEmail, setManualClientEmail] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | number | null>(null);
  const [invoiceType, setInvoiceType] = useState<"EMECEF" | "NORMAL">("NORMAL");

  const selectedCustomer = allCustomers.find((customer) => customer.id === selectedCustomerId);

  const [items, setItems] = useState<{
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }[]>([
    { description: "", quantity: 1, unitPrice: 0, taxRate: 18 },
  ]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("invoicePrefill");
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        name?: string;
        email?: string;
        amount?: number;
      };

      if (parsed.amount !== undefined && parsed.amount !== null) {
        setManualClientName(parsed.name ?? "");
        setManualClientEmail(parsed.email ?? "");
        setSelectedCustomerId(null);
        setItems([
          {
            description: "Paiement",
            quantity: 1,
            unitPrice: Number(parsed.amount) || 0,
            taxRate: 18,
          },
        ]);
      }

      localStorage.removeItem("invoicePrefill");
    } catch {
      // ignore si localStorage indisponible
    }
  }, []);

  const addItem = () =>
    setItems([
      ...items,
      { description: "", quantity: 1, unitPrice: 0, taxRate: 18 },
    ]);

  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const updateItem = (index: number, field: string, value: any) => {
    const copy = [...items];
    (copy[index] as any)[field] = value;
    setItems(copy);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAdd(true);
    setErrorAdd(false);

    const customerName = selectedCustomer?.name ?? manualClientName.trim();
    const customerEmail = selectedCustomer?.email ?? manualClientEmail.trim();

    if (!customerName  || !manualCodePublicName.trim()) {
      alert("Veuillez sélectionner ou saisir un client ou un code public, et remplir les champs requis.");
      setLoadingAdd(false);
      return;
    }

    try {
      const formattedItems = items.map((item) => ({
        id: `${Date.now()}-${Math.random()}`,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate,
        subtotal: item.quantity * item.unitPrice,
        taxAmount: item.quantity * item.unitPrice * (item.taxRate / 100),
        totalAmount: item.quantity * item.unitPrice * (1 + item.taxRate / 100),
      }));

      // Créer la facture
      const newInvoice = await createInvoice(customerName, customerEmail || undefined, formattedItems, "XOF", invoiceType);

      // Si c'est une facture EMECEF, l'envoyer automatiquement à EMECEF
      if (invoiceType === "EMECEF" && newInvoice) {
        setLoadingEMECEF(true);
        try {
          await validateWithEMECEF(newInvoice);
        } catch (emecefError) {
          console.error("Erreur lors de l'émission EMECEF:", emecefError);
          // Ne pas bloquer la création si EMECEF échoue
        } finally {
          setLoadingEMECEF(false);
        }
      }

      router.push("/invoice-emecef");
    } catch (err) {
      console.error("Erreur lors de la création:", err);
      setErrorAdd(true);
    } finally {
      setLoadingAdd(false);
    }
  };

  const invoiceSubtotal = items.reduce((total, item) => total + item.quantity * item.unitPrice, 0);
  const invoiceTax = items.reduce((total, item) => total + item.quantity * item.unitPrice * (item.taxRate / 100), 0);
  const invoiceTotal = items.reduce((total, item) => total + item.quantity * item.unitPrice * (1 + item.taxRate / 100), 0);

  return (
    <form className="space-y-6 bg-white p-6 rounded-xl shadow" onSubmit={handleSubmit}>
      <h2 className="text-xl font-semibold">Nouvelle Facture</h2>

      {errorAdd && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Erreur !</strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4">
        <select
          value={selectedCustomerId ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            if (!value) {
              setSelectedCustomerId(null);
            } else {
              setSelectedCustomerId(value);
              setManualClientName("");
              setManualClientEmail("");
            }
          }}
          className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3"
          title="Client"
        >
          <option value="">-- Sélectionner un client existant --</option>
          {allCustomers.map((c) => (
            <option key={c.id} value={c.id}>{c.name}{/*  - {c.email} */}</option>
          ))}
        </select>

        <Input
          type="text"
          placeholder="Ou saisir le code public du client"
          value={manualCodePublicName}
          onChange={(e) => {
            setManualCodePublicName(e.target.value);
            setManualClientName("");
            setSelectedCustomerId(null);
          }}
          className="border p-2 rounded"
        />
        <Input
          type="text"
          placeholder="Ou saisir le nom du client"
          value={manualClientName}
          onChange={(e) => {
            setManualClientName(e.target.value);
            setSelectedCustomerId(null);
          }}
          className="border p-2 rounded"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Input
          type="email"
          placeholder="Email du client"
          value={selectedCustomer?.email ?? manualClientEmail}
          onChange={(e) => {
            setManualClientEmail(e.target.value);
            if (selectedCustomerId) {
              setSelectedCustomerId(null);
            }
          }}
          className="border p-2 rounded"
          disabled={!!selectedCustomerId}
        />
        <select
          value="XOF"
          className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3"
          title="Devise"
        >
          <option value="XOF">XOF (FCFA)</option>
          <option value="EUR">EUR (€)</option>
          <option value="USD">USD ($)</option>
          <option value="GBP">GBP (£)</option>
          <option value="NGN">NGN (₦)</option>
          <option value="GHS">GHS (₵)</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>Qté</TableCell>
              <TableCell>PU HT</TableCell>
              <TableCell>Taxe %</TableCell>
              <TableCell>Total HT</TableCell>
              <TableCell>Taxe</TableCell>
              <TableCell>Total TTC</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {items.map((item, idx) => (
              <TableRow key={idx} className="border-t">
                <TableCell>
                  <input
                    className="border p-1 w-full focus:border-blue-300 focus:outline-none"
                    value={item.description}
                    title="Description"
                    placeholder="Ex: Abonnement / Service"
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                  />
                </TableCell>
                <TableCell className="w-32">
                  <input
                    type="number"
                    className="border text-center p-1 w-32 focus:border-blue-300 focus:outline-none"
                    value={item.quantity}
                    title="Quantité"
                    onChange={(e) => updateItem(idx, "quantity", Number(e.target.value))}
                  />
                </TableCell>
                <TableCell className="w-32">
                  <input
                    type="number"
                    className="border text-center p-1 w-32 focus:border-blue-300 focus:outline-none"
                    value={item.unitPrice}
                    title="Prix unitaire"
                    onChange={(e) => updateItem(idx, "unitPrice", Number(e.target.value))}
                  />
                </TableCell>
                <TableCell className="w-32 text-center">
                  <input
                    type="number"
                    className="border text-center p-1 w-32 focus:border-blue-300 focus:outline-none"
                    value={item.taxRate}
                    title="Taxe %"
                    onChange={(e) => updateItem(idx, "taxRate", Number(e.target.value))}
                  />
                </TableCell>
                <TableCell className="w-32 text-center">{(item.quantity * item.unitPrice).toLocaleString()}</TableCell>
                <TableCell className="w-32 text-center">{(item.quantity * item.unitPrice * item.taxRate / 100).toLocaleString()}</TableCell>
                <TableCell className="font-semibold w-32 text-center">
                  {(item.quantity * item.unitPrice * (1 + item.taxRate / 100)).toLocaleString()}
                </TableCell>
                <TableCell className="w-32 text-center">
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-600 hover:text-red-700 hover:bg-red-100 px-2 py-1 rounded">X</button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <button type="button" onClick={addItem} className="bg-gray-200 px-4 py-2 rounded">+ Ajouter produit</button>

      <div className="bg-gray-50 p-4 rounded w-full md:w-1/3 ml-auto space-y-2">
        <div>Sous-total : {invoiceSubtotal.toLocaleString()} FCFA</div>
        <div>Taxe : {invoiceTax.toLocaleString()} FCFA</div>
        <div className="text-lg font-bold">Total TTC : {invoiceTotal.toLocaleString()} FCFA</div>
      </div>

      <div className="flex gap-8 items-center justify-between">
        <div>
          <label className="block text-sm font-medium text-blue-600 mb-2">Type de facture</label>
          <select
            value={invoiceType}
            onChange={(e) => setInvoiceType(e.target.value as "EMECEF" | "NORMAL")}
            className="h-11 w-full rounded-lg border border-blue-300 appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3"
          >
            <option value="NORMAL">Facture normale</option>
            <option value="EMECEF">Facture EMECEF</option>
          </select>
          <p className="mt-1 text-xs text-gray-500">
            {invoiceType === "EMECEF"
              ? "La facture sera créée et automatiquement envoyée à EMECEF"
              : "La facture sera créée en brouillon"
            }
          </p>
        </div>
        <Button
          type="submit"
          loading={loadingAdd || loadingEMECEF}
          disabled={loadingAdd || loadingEMECEF}
          className="bg-blue-600 text-white px-6 py-2 rounded"
        >
          {loadingAdd ? (
            "Création..."
          ) : loadingEMECEF ? (
            "Émission EMECEF..."
          ) : invoiceType === "EMECEF" ? (
            <>
              <CirclePlus className="w-4 h-4 mr-1" />
              Créer et émettre EMECEF
            </>
          ) : (
            <>
              <CirclePlus className="w-4 h-4 mr-1" />
              Créer la facture
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
