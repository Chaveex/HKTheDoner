'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/lib/cart-context'
import { createCommande } from '@/app/actions/commande'
import { calculerPrixArticle, calculerPrixTotal } from '@/lib/pricing'
import { ArticlePanier, Produit, Supplement } from '@/lib/sheets/types'

export function PanierContenu({ produits, supplements }: { produits: Produit[]; supplements: Supplement[] }) {
  const { articles, retirerArticle, viderPanier } = useCart()
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [heureRetrait, setHeureRetrait] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoiEnCours, setEnvoiEnCours] = useState(false)
  const [nomsRetires, setNomsRetires] = useState<string[]>([])

  // Le panier vient de localStorage et peut contenir un produit que le
  // commerçant a désactivé depuis dans le Sheet (getProduits() ne renvoie que
  // disponible === true). On le corrige ici : on retire ces articles du panier
  // persistant et on informe le client — une seule fois par valeur réelle de
  // `articles` (la ref compare par référence, pas juste au premier montage :
  // sur un chargement direct de /panier, useSyncExternalStore peut d'abord
  // rendre le panier vide côté serveur puis corriger vers la vraie valeur
  // hydratée juste après, et ce nettoyage doit s'appliquer à cette vraie valeur).
  const dernieresArticlesTraitees = useRef<ArticlePanier[] | null>(null)
  useEffect(() => {
    if (dernieresArticlesTraitees.current === articles) return
    dernieresArticlesTraitees.current = articles
    const indisponibles = articles
      .map((article, index) => ({ article, index }))
      .filter(({ article }) => !produits.some(p => p.id === article.produitId))
    if (indisponibles.length === 0) return
    const noms = indisponibles.map(({ article }) => article.produitId)
    // Cette info doit survivre au rendu suivant, une fois le panier corrigé
    // (sinon le client ne verrait jamais le message) : elle ne peut donc pas
    // être dérivée pendant le rendu, contrairement à articlesValides/total
    // plus bas. localStorage est un système externe, et cet effect fait un
    // travail réel de correction (retirerArticle), pas un simple miroir de
    // props/state déjà disponibles pendant le rendu.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNomsRetires(prev => [...new Set([...prev, ...noms])])
    // On retire en partant de la fin pour ne pas décaler les index restants.
    for (const { index } of [...indisponibles].sort((a, b) => b.index - a.index)) {
      retirerArticle(index)
    }
  }, [articles, produits, retirerArticle])

  const articlesValides = articles.filter(article => produits.some(p => p.id === article.produitId))
  const total = calculerPrixTotal(articlesValides, produits, supplements)

  async function valider() {
    if (!telephone.trim()) {
      setErreur('Numéro de téléphone obligatoire')
      return
    }
    setEnvoiEnCours(true)
    setErreur(null)
    const resultat = await createCommande({
      articles: articlesValides,
      nomClient: nom,
      telephoneClient: telephone,
      heureRetrait,
    })
    setEnvoiEnCours(false)
    if (!resultat.succes) {
      setErreur(resultat.erreur)
      return
    }
    viderPanier()
    window.location.assign(resultat.lienWhatsapp)
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 text-white">
      <h1 className="text-2xl font-bold text-hk-orange mb-4">Mon panier</h1>
      {nomsRetires.length > 0 && (
        <p className="mb-4 text-sm text-yellow-500">
          Ces articles ne sont plus disponibles et ont été retirés de ton panier : {nomsRetires.join(', ')}.
        </p>
      )}
      {articlesValides.length === 0 && (
        <div className="text-center py-8">
          <p className="text-neutral-400 mb-4">Panier vide.</p>
          <Link href="/menu" className="inline-block px-6 py-3 bg-hk-orange rounded-lg font-bold text-black">
            Voir le menu
          </Link>
        </div>
      )}
      {articlesValides.map(article => {
        const produit = produits.find(p => p.id === article.produitId)
        const prixArticle = calculerPrixArticle(article, produits, supplements)
        const indexReel = articles.indexOf(article)
        return (
          <div key={indexReel} className="flex justify-between border-b border-neutral-800 py-2">
            <span>
              {article.quantite}x {produit?.nomAffiche ?? article.produitId} — {prixArticle.toFixed(2)}€
            </span>
            <button onClick={() => retirerArticle(indexReel)} className="text-hk-orange">
              Retirer
            </button>
          </div>
        )
      })}
      {articlesValides.length > 0 && (
        <>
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
              disabled={envoiEnCours}
              className="w-full py-3 bg-hk-orange rounded font-bold text-black disabled:opacity-50"
            >
              {envoiEnCours ? 'Envoi...' : 'Valider ma commande'}
            </button>
          </div>
        </>
      )}
    </main>
  )
}
