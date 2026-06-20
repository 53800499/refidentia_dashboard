import Link from "next/link";
import { useWallet } from "@/hooks/useWallet";

export default function SideStats() {
  const { wallet, loading } = useWallet();

  if (loading || !wallet) {
    return (
      <div className="space-y-6 flex-col items-center">
        <div className="animate-pulse">
          <div className="h-16 bg-gray-200 rounded mb-6"></div>
          <div className="h-16 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex-col items-center">

      {/* BALANCE */}
      <div className="flex justify-between">
        <div>
            <p className="text-sm text-gray-500">Solde {wallet.currency}</p>
            <h2 className="text-xl font-semibold">{wallet.availableBalance.toLocaleString()}</h2>
            <p className="text-xs text-gray-400">Disponible pour payer</p>
        </div>
        <div>
            <Link href="/soldes" className="text-blue-500 hover:underline">
              Afficher les détails
            </Link>
        </div>
      </div>


      <hr className="mt-25"/>

      {/* PAYOUTS */}
      <div className="flex justify-between">
            <div>
                <p className="text-sm text-gray-500">Virements</p>
                <h2 className="text-xl font-semibold">{wallet.pendingBalance.toLocaleString()}</h2>
                <p className="text-xs text-gray-400">En attente</p>
            </div>
            <div>
                <Link href="/soldes" className="text-blue-500 hover:underline">
                Afficher les détails
                </Link>
            </div>
      </div>

    </div>
  );
}