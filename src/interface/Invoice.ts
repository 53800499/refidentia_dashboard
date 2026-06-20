export interface Invoice {
  id: string;

  merchantId: string;
  paymentId?: string;

  invoiceNumber: string;

  type: "EMECEF" | "NORMAL";

  // customerId?: string;
  customerName?: string;
  customerEmail?: string;

  items: InvoiceItem[];

  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;

  currency: "XOF" | "EUR" | "USD" | "GBP" | "NGN" | "GHS";

  status: "Draft" | "Pending" | "Validated" | "Rejected" | "Paid";

  emecefNumber?: string;
  emecefQrCode?: string;

  pdfUrl?: string;

  sentAt?: string;
  paidAt?: string;

  createdAt: string;
}

export interface InvoiceItem {
  id: string;

  description: string;

  quantity: number;
  unitPrice: number;

  taxRate: number;

  discount?: number;

  subtotal: number;
  taxAmount: number;
  totalAmount: number;
}
