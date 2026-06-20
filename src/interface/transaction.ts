export interface TransactionFormData {
  customerId?: string;

  customerEmail?: string;
  customerPhone?: string;

  items: {
    name: string;
    quantity: number;
    unitPrice: number;
  }[];

  currency: 'XOF' | 'EUR' | 'USD';

  paymentMethod: 'wallet' | 'mobile_money' | 'stripe';
}

export interface Transaction {
  id: string;
  reference: string;

  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'cancelled';

  type: 'payment' | 'refund';

  amount: number;
  feeAmount: number;
  netAmount: number;
  currency: 'XOF' | 'EUR' | 'USD' | 'GBP' | 'NGN' | 'GHS';

  paymentMethod: 'wallet' | 'stripe' | 'mobile_money';

  createdAt: string;
  completedAt?: string;
  
  customer: {
    id: string;
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
  
  items?: {
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  
  invoice?: {
    id: string;
    invoiceNumber: string;
    totalAmount: number;
  };
}