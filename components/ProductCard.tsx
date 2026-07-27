'use client'

import { useState } from 'react'
import { Produit, Supplement } from '@/lib/sheets/types'
import { ConfigurateurModal } from './ConfigurateurModal'

export function ProductCard({ produit, supplements }: { produit: Produit; supplements: Supplement[] }) {
  const [ouvert, setOuvert] = useState(false)

  return (
    <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
      <h3 className="font-bold text-white">{produit.nomAffiche}</h3>
      <p className="text-hk-orange font-bold">{produit.prix.toFixed(2)}€</p>
      <button onClick={() => setOuvert(true)} className="mt-2 px-3 py-1 bg-hk-orange rounded text-sm font-bold text-black">
        Ajouter
      </button>
      {ouvert && <ConfigurateurModal produit={produit} supplements={supplements} onFermer={() => setOuvert(false)} />}
    </div>
  )
}
