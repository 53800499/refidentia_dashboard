import Invoice from '@/components/Invoice'

export const metadata = {
  title: 'Gestion des Factures',
}

export default function Page() {
  return (
    <main className="space-y-6 py-6">
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h1 className="text-2xl font-semibold text-gray-900">Gestion des Factures</h1>
          <p className="mt-2 text-sm text-gray-600">
            Gérez vos factures normales et EMECEF, consultez les statuts et créez une nouvelle facture.
          </p>
        </div>
      </section>

      <Invoice />
    </main>
  )
}
