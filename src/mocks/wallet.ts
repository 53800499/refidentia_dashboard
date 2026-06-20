// Mocks dynamiques et réalistes pour le portefeuille
import { Wallet } from '@/interface/wallet'

// Fonction pour générer des données dynamiques réalistes
export const generateDynamicWalletData = (): Wallet => {
  const now = new Date();
  const currentHour = now.getHours();

  // Volume de base réaliste pour un portefeuille africain
  const baseDailyVolume = Math.floor(Math.random() * 500000) + 500000; // 500k - 1M FCFA/jour
  const baseMonthlyVolume = baseDailyVolume * 30;

  // Calculer le volume horaire basé sur l'heure actuelle
  const hourlyRate = baseDailyVolume / 24;
  const todayVolume = Math.floor(hourlyRate * (currentHour + 1) * (0.8 + Math.random() * 0.4));

  // Générer des statistiques hebdomadaires
  const weekVolume = baseDailyVolume * 7 * (0.9 + Math.random() * 0.2);

  return {
    walletId: `wallet-${Math.random().toString(36).substr(2, 9)}`,
    currency: "XOF",
    balance: Math.floor(Math.random() * 1000000) + 2000000, // 2M - 3M FCFA
    availableBalance: 0, // Sera calculé
    pendingBalance: 0, // Sera calculé
    reservedBalance: 0, // Sera calculé
    lastUpdated: now.toISOString(),
    stats: {
      today: {
        transactions: Math.floor(Math.random() * 50) + 20, // 20-70 transactions
        volume: todayVolume,
        successRate: 95 + Math.random() * 4, // 95-99%
        avgTransaction: Math.floor(todayVolume / (Math.random() * 50 + 20))
      },
      week: {
        volume: weekVolume,
        transactions: Math.floor(weekVolume / (Math.random() * 30000 + 20000)),
        growth: (Math.random() - 0.3) * 30 // -9% à +21%
      },
      month: {
        volume: baseMonthlyVolume,
        transactions: Math.floor(baseMonthlyVolume / (Math.random() * 25000 + 15000)),
        growth: (Math.random() - 0.2) * 25 // -5% à +20%
      }
    },
    status: Math.random() > 0.95 ? "suspended" : "active",
    limits: {
      daily: 5000000,
      monthly: 50000000,
      transaction: 1000000
    },
    features: {
      instantTransfer: Math.random() > 0.3,
      scheduledPayments: Math.random() > 0.4,
      bulkPayments: Math.random() > 0.6,
      apiAccess: Math.random() > 0.5
    },
    alerts: {
      lowBalance: Math.random() > 0.8,
      highVolume: Math.random() > 0.9,
      suspiciousActivity: Math.random() > 0.95
    },
    preferences: {
      notifications: Math.random() > 0.2,
      autoRefresh: true,
      currencyDisplay: Math.random() > 0.5 ? "both" : "symbol"
    }
  };
};

// Calculer les soldes dérivés
export const calculateDerivedBalances = (wallet: Wallet): Wallet => {
  const totalBalance = wallet.balance;
  const pendingRatio = 0.05 + Math.random() * 0.1; // 5-15% en attente
  const reservedRatio = 0.01 + Math.random() * 0.05; // 1-6% réservé

  return {
    ...wallet,
    pendingBalance: Math.floor(totalBalance * pendingRatio),
    reservedBalance: Math.floor(totalBalance * reservedRatio),
    availableBalance: Math.floor(totalBalance * (1 - pendingRatio - reservedRatio))
  };
};

// Mock statique pour les tests (mais dynamique à chaque import)
export const mockWalletData = calculateDerivedBalances(generateDynamicWalletData());
