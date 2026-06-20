'use client'
import { BALANCE_SUMMARY_COMPONENT } from "@/constants/wording";
import { Plus, ChevronDown, ArrowUpDown, FileText, RefreshCw } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { format } from "date-fns";

function BalanceSummary() {
  const { wallet, loading, error, refreshWallet } = useWallet();

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-4">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !wallet) {
    return (
      <div className="space-y-8">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error || "Erreur de chargement"}</p>
          <button
            onClick={refreshWallet}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const totalBalance = wallet.balance;
  const availablePercent = (wallet.availableBalance / totalBalance) * 100;
  const pendingPercent = (wallet.pendingBalance / totalBalance) * 100;
  const reservedPercent = (wallet.reservedBalance / totalBalance) * 100;

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold text-gray-900">
          {BALANCE_SUMMARY_COMPONENT.HEADER.TITLE}{" "}
          <span className="font-normal">
            {totalBalance.toLocaleString()} {wallet.currency}
          </span>
        </h1>

        <div className="flex gap-2 justify-start flex-wrap">
          <button
            onClick={refreshWallet}
            disabled={loading}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
          <button className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50">
            {BALANCE_SUMMARY_COMPONENT.HEADER.BUTTON} <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT */}
        <div className="lg:col-span-2 space-y-8">

          {/* SUMMARY */}
          <div>
            <h2 className="text-lg font-semibold mb-4">
              {BALANCE_SUMMARY_COMPONENT.SUMMARY.TITLE}
            </h2>

            {/* Bar Chart */}
            <div className="h-3 rounded-full bg-gray-200 mb-4 overflow-hidden flex">
              <div
                className="h-full bg-green-500 transition-all duration-300"
                style={{ width: `${availablePercent}%` }}
              ></div>
              <div
                className="h-full bg-yellow-500 transition-all duration-300"
                style={{ width: `${pendingPercent}%` }}
              ></div>
              <div
                className="h-full bg-red-500 transition-all duration-300"
                style={{ width: `${reservedPercent}%` }}
              ></div>
            </div>

            {/* Table */}
            <div className="text-sm">
              <div className="flex justify-between text-gray-500 pb-2 border-b">
                <span>{BALANCE_SUMMARY_COMPONENT.SUMMARY.TYPE}</span>
                <span>{BALANCE_SUMMARY_COMPONENT.SUMMARY.AMOUNT}</span>
              </div>

              <div className="flex justify-between items-center py-3 border-b">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  Disponible
                </div>
                <span>{wallet.availableBalance.toLocaleString()} {wallet.currency}</span>
              </div>

              <div className="flex justify-between items-center py-3 border-b">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                  En attente
                </div>
                <span>{wallet.pendingBalance.toLocaleString()} {wallet.currency}</span>
              </div>

              <div className="flex justify-between items-center py-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  Réservé
                </div>
                <span>{wallet.reservedBalance.toLocaleString()} {wallet.currency}</span>
              </div>
            </div>
          </div>

          {/* ACTIVITY */}
          <div>
            <h2 className="text-lg font-semibold mb-4">
              {BALANCE_SUMMARY_COMPONENT.ACTIVITY.TITLE}
            </h2>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">
                  {wallet.stats.today.transactions}
                </div>
                <div className="text-sm text-gray-600">Transactions aujourd{"'"}hui</div>
              </div>
              <div className="bg-white p-4 rounded-lg border">
                <div className="text-2xl font-bold text-green-600">
                  {wallet.stats.today.volume.toLocaleString()} {wallet.currency}
                </div>
                <div className="text-sm text-gray-600">Volume aujourd{"'"}hui</div>
              </div>
              <div className="bg-white p-4 rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">
                  {wallet.stats.today.successRate?.toFixed(2) || "0.00"}%
                </div>
                <div className="text-sm text-gray-600">Taux de succès</div>
              </div>
              <div className="bg-white p-4 rounded-lg border">
                <div className="text-2xl font-bold text-orange-600">
                  {wallet.stats.month.volume.toLocaleString()} {wallet.currency}
                </div>
                <div className="text-sm text-gray-600">Volume du mois</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-6 border-b mb-4 text-sm">
              <button className="pb-2 border-b-2 border-indigo-600 text-indigo-600">
                {BALANCE_SUMMARY_COMPONENT.ACTIVITY.BUTTON_TEXT}
              </button>
              <button className="pb-2 text-gray-500 hover:text-gray-700">
                {BALANCE_SUMMARY_COMPONENT.ACTIVITY.BUTTON_TEXT_}
              </button>
            </div>

            {/* Empty state */}
            <div className="border-3 border-dashed rounded-xl p-10 text-center text-sm text-gray-500">
              {BALANCE_SUMMARY_COMPONENT.ACTIVITY.EMPTY}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">{BALANCE_SUMMARY_COMPONENT.RIGHT_SIDEBAR.TITLE}</h2>
            <span className="text-xs text-gray-500">
              Mis à jour: {format(new Date(wallet.lastUpdated), 'HH:mm')}
            </span>
          </div>

          <div className="space-y-3">
            {/* Wallet Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${
                  wallet.status === 'active' ? 'bg-green-500' :
                  wallet.status === 'suspended' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <span className="text-sm font-medium">Portefeuille {wallet.currency}</span>
              </div>
              <div className="text-xs text-gray-600 mb-2">
                ID: {wallet.walletId}
              </div>
              <div className="text-xs text-gray-600">
                Statut: <span className={`font-medium ${
                  wallet.status === 'active' ? 'text-green-600' :
                  wallet.status === 'suspended' ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {wallet.status === 'active' ? 'Actif' :
                   wallet.status === 'suspended' ? 'Suspendu' : 'Gelé'}
                </span>
              </div>
            </div>

            {/* Limits Info */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Limites journalières</h4>
              <div className="space-y-1 text-xs text-gray-600">
                <div>Transaction max: {wallet.limits.transaction.toLocaleString()} {wallet.currency}</div>
                <div>Volume quotidien: {wallet.limits.daily.toLocaleString()} {wallet.currency}</div>
              </div>
            </div>

            {/* Report item */}
            <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer">
              <div className="p-2 bg-gray-100 rounded-lg">
                <FileText className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  Rapport mensuel
                </p>
                <p className="text-xs text-gray-500">
                  {format(new Date(), 'MMMM yyyy')}
                </p>
              </div>
            </div>

            {/* Report item */}
            <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer">
              <div className="p-2 bg-gray-100 rounded-lg">
                <ArrowUpDown className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  Historique des transactions
                </p>
                <p className="text-xs text-gray-500">
                  Dernière activité: {format(new Date(wallet.lastUpdated), 'dd/MM/yyyy')}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
      
}

export default BalanceSummary;