'use client'

import { useState } from 'react'
import { useCart } from '@/lib/cart-context'
import { createCommande } from '@/app/actions/commande'
import { calculerPrixArticle, calculerPrixTotal } from '@/lib/pricing'
import { Produit, Supplement } from '@/lib/sheets/types'

export function PanierContenu({ produits, supplements }: { produits: Produit[]; supplements: Supplement[] }) {
  const { articles, retirerArticle, viderPanier } = useCart()
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [heureRetrait, setHeureRetrait] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoiEnCours, setEnvoiEnCours] = useState(false)

  const total = calculerPrixTotal(articles, produits, supplements)

  async function valider() {
    if (!telephone.trim()) {
      setErreur('Numéro de téléphone obligatoire')
      return
    }
    setEnvoiEnCours(true)
    setErreur(null)
    const resultat = await createCommande({ articles, nomClient: nom, telephoneClient: telephone, heureRetrait })
    setEnvoiEnCours(false)
    if (!resultat.succes) {
      setErreur(resultat.erreur)
      return
    }
    viderPanier()
    window.location.href = resultat.lienWhatsapp
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 text-white">
      <h1 className="text-2xl font-bold text-hk-orange mb-4">Mon panier</h1>
      {articles.length === 0 && <p className="text-neutral-400">Panier vide.</p>}
      {articles.map((article, i) => {
        const produit = produits.find(p => p.id === article.produitId)
        const prixArticle = calculerPrixArticle(article, produits, supplements)
        return (
          <div key={i} className="flex justify-between border-b border-neutral-800 py-2">
            <span>
              {article.quantite}x {produit?.nomAffiche ?? article.produitId} — {prixArticle.toFixed(2)}€
            </span>
            <button onClick={() => retirerArticle(i)} className="text-hk-orange">
              Retirer
            </button>
          </div>
        )
      })}
      <p className="mt-4 text-lg font-bold text-hk-orange">Total: {total.toFixed(2)}€</p>
      <div className="mt-6 space-y-2">
        <input
          placeholder="Nom"
          value={nom}
          onChange={e => setNom(e.target.value)}
          className="w-full p-2 rounded bg-neutral-900 border border-neutral-700"
        />
        <input
          placeholder="Téléphone *"
          value={telephone}
          onChange={e => setTelephone(e.target.value)}
          className="w-full p-2 rounded bg-neutral-900 border border-neutral-700"
        />
        <input
          placeholder="Heure de retrait souhaitée"
          value={heureRetrait}
          onChange={e => setHeureRetrait(e.target.value)}
          className="w-full p-2 rounded bg-neutral-900 border border-neutral-700"
        />
        <p className="text-sm text-neutral-400">
          Toute commande non récupérée sous 20 minutes après l&apos;heure indiquée pourra être annulée.
        </p>
        {erreur && <p className="text-red-500">{erreur}</p>}
        <button
          onClick={valider}
          disabled={envoiEnCours || articles.length === 0}
          className="w-full py-3 bg-hk-orange rounded font-bold text-black disabled:opacity-50"
        >
          {envoiEnCours ? 'Envoi...' : 'Valider ma commande'}
        </button>
      </div>
    </main>
  )
}
