'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Produit, Supplement } from '@/lib/sheets/types'
import { ConfigurateurModal } from './ConfigurateurModal'

const PHOTOS_PAR_NOM: Record<string, string> = {
  'Kebab': '/menu/kebab.jpg',
  'Double Kebab': '/menu/double-kebab.jpg',
  'Saucisse Turc': '/menu/saucisse-turc.jpg',
  'Cheese': '/menu/cheese.jpg',
  'Köfte': '/menu/kofte.jpg',
  'Brochette': '/menu/brochette.jpg',
  'Végétarien': '/menu/vegetarien.jpg',
  'Falafel': '/menu/falafel.jpg',
  'Spécial Köfte Maison': '/menu/special-kofte-maison.jpg',
  'Œufs Gruyère': '/menu/oeufs-gruyere.jpg',
  'Hamburger': '/menu/hamburger.jpg',
  'Pizza Turc': '/menu/pizza-turc.jpg',
  'Pizza Kebab': '/menu/pizza-kebab.jpg',
}

export function ProductCard({ produit, supplements }: { produit: Produit; supplements: Supplement[] }) {
  const [ouvert, setOuvert] = useState(false)
  const photo = PHOTOS_PAR_NOM[produit.nomAffiche]

  return (
    <div className="border border-neutral-800 rounded-lg overflow-hidden bg-neutral-900">
      {photo && (
        <div className="relative aspect-video">
          <Image src={photo} alt={produit.nomAffiche} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="p-4">
        <h3 className="font-bold text-white">{produit.nomAffiche}</h3>
        <p className="text-hk-orange font-bold">{produit.prix.toFixed(2)}€</p>
        <button onClick={() => setOuvert(true)} className="mt-2 px-3 py-1 bg-hk-orange rounded text-sm font-bold text-black">
          Ajouter
        </button>
      </div>
      {ouvert && <ConfigurateurModal produit={produit} supplements={supplements} onFermer={() => setOuvert(false)} />}
    </div>
  )
}
