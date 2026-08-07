'use client'

import { useMemo, useState } from 'react'
import { Produit, Supplement, ArticlePanier } from '@/lib/sheets/types'
import { calculerPrixArticle } from '@/lib/pricing'
import { useCart } from '@/lib/cart-context'

type Props = {
  produit: Produit
  supplements: Supplement[]
  onFermer: () => void
}

export function ConfigurateurModal({ produit, supplements, onFermer }: Props) {
  const [choisis, setChoisis] = useState<string[]>(produit.ingredientsDefaut)
  const [menuChoisi, setMenuChoisi] = useState<string | null>(null)
  const { ajouterArticle } = useCart()

  const supplementsPersonnalisables = supplements.filter(s =>
    ['sauce', 'legume', 'fromage', 'extra'].includes(s.categorie)
  )
  const optionsMenu = supplements.filter(
    s => s.categorie === 'menu' && s.categorieAssociee.includes(produit.categorie)
  )

  const article: ArticlePanier = useMemo(
    () => ({ produitId: produit.id, supplementsChoisis: choisis, menuChoisi, quantite: 1 }),
    [produit.id, choisis, menuChoisi]
  )

  const prix = calculerPrixArticle(article, [produit], supplements)

  function basculer(nom: string) {
    setChoisis(prev => (prev.includes(nom) ? prev.filter(n => n !== nom) : [...prev, nom]))
  }

  function confirmer() {
    ajouterArticle(article)
    onFermer()
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
      <div className="bg-neutral-900 text-white p-6 rounded-lg border border-hk-gold-dark max-w-md w-full max-h-[85vh] overflow-y-auto">
        <h2 className="font-display text-xl text-gold-gradient">{produit.nomAffiche}</h2>
        {supplementsPersonnalisables.map(s => (
          <label key={s.nom} className="flex items-center gap-2 py-1">
            <input type="checkbox" checked={choisis.includes(s.nom)} onChange={() => basculer(s.nom)} />
            {s.nom} {s.prix > 0 ? `(+${s.prix.toFixed(2)}€)` : ''}
          </label>
        ))}
        {optionsMenu.map(m => (
          <label key={m.nom} className="flex items-center gap-2 py-1">
            <input
              type="checkbox"
              checked={menuChoisi === m.nom}
              onChange={() => setMenuChoisi(menuChoisi === m.nom ? null : m.nom)}
            />
            {m.nom} (+{m.prix.toFixed(2)}€)
          </label>
        ))}
        <p className="mt-4 text-lg font-bold text-hk-gold">Total: {prix.toFixed(2)}€</p>
        <div className="flex gap-2 mt-4">
          <button onClick={onFermer} className="px-4 py-2 border border-white rounded flex-1">
            Annuler
          </button>
          <button onClick={confirmer} className="px-4 py-2 bg-hk-gold rounded font-bold text-black flex-1">
            Ajouter au panier
          </button>
        </div>
      </div>
    </div>
  )
}
