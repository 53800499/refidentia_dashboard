
export interface Wallet {
    walletId: string;
    currency: "XOF" | "EUR" | "USD" | "GBP" | "NGN" | "GHS";
    balance: number;
    availableBalance: number;
    pendingBalance: number;
    reservedBalance: number;
    lastUpdated: string;
    stats: {
    today: {
      transactions: number;
      volume: number;
      successRate: number;
      avgTransaction: number;
    };
    week: {
      volume: number;
      transactions: number;
      growth: number;
    };
    month: {
      volume: number;
      transactions: number;
      growth: number;
    };
  };
  // Attributs supplémentaires pour améliorer l'UX
  status: "active" | "suspended" | "frozen";
  limits: {
    daily: number;
    monthly: number;
    transaction: number;
  };
  features: {
    instantTransfer: boolean;
    scheduledPayments: boolean;
    bulkPayments: boolean;
    apiAccess: boolean;
  };
  alerts: {
    lowBalance: boolean;
    highVolume: boolean;
    suspiciousActivity: boolean;
  };
  preferences: {
    notifications: boolean;
    autoRefresh: boolean;
    currencyDisplay: "symbol" | "code" | "both";
  };
}
