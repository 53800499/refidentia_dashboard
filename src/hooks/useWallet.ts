'use client'

import { useState, useEffect } from 'react'
import { Wallet } from '@/interface/wallet'
import { generateDynamicWalletData, calculateDerivedBalances } from '@/mocks/wallet'

export function useWallet() {
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Simulation d'un appel API
    const fetchWallet = async () => {
      try {
        setLoading(true)
        // Simuler un délai réseau
        await new Promise(resolve => setTimeout(resolve, 1000))
        const dynamicData = generateDynamicWalletData()
        const calculatedData = calculateDerivedBalances(dynamicData)
        setWallet(calculatedData)
        setError(null)
      } catch (err) {
        setError('Erreur lors du chargement du portefeuille')
        console.error('Wallet fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchWallet()
  }, [])

  const refreshWallet = async () => {
    setLoading(true)
    try {
      // Simuler un appel API pour rafraîchir
      await new Promise(resolve => setTimeout(resolve, 500))
      const dynamicData = generateDynamicWalletData()
      const calculatedData = calculateDerivedBalances(dynamicData)
      setWallet({
        ...calculatedData,
        lastUpdated: new Date().toISOString()
      })
    } catch (err) {
      setError('Erreur lors du rafraîchissement')
    } finally {
      setLoading(false)
    }
  }

  return {
    wallet,
    loading,
    error,
    refreshWallet
  }
}