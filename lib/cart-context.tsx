'use client'

import { createContext, useCallback, useContext, useSyncExternalStore, ReactNode } from 'react'
import { ArticlePanier } from '@/lib/sheets/types'

type CartContextValue = {
  articles: ArticlePanier[]
  ajouterArticle: (article: ArticlePanier) => void
  retirerArticle: (index: number) => void
  viderPanier: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const CLE_STOCKAGE = 'hksnack-panier'

// Store externe minimal (module-level, un seul CartProvider monté à la racine
// de l'app) piloté via useSyncExternalStore plutôt que des effects + setState.
// Ça règle deux problèmes à la fois :
// - pas de setState() synchrone dans un useEffect (react-hooks/set-state-in-effect) ;
// - pas de divergence serveur/client à l'hydratation (getServerSnapshot renvoie
//   toujours [], et React résout la vraie valeur juste après l'hydratation sans
//   jamais réécrire un panier réel dans localStorage avec un tableau vide, puisque
//   la lecture initiale ne déclenche jamais d'écriture).
let articlesEnMemoire: ArticlePanier[] = []
let hydrate = false
const abonnes = new Set<() => void>()

function lireDepuisStockage(): ArticlePanier[] {
  try {
    const stocke = localStorage.getItem(CLE_STOCKAGE)
    return stocke ? JSON.parse(stocke) : []
  } catch (erreur) {
    console.error('Panier localStorage illisible, réinitialisation du panier:', erreur)
    return []
  }
}

function ecrireDansStockage(articles: ArticlePanier[]) {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(articles))
  } catch (erreur) {
    console.error('Échec écriture du panier dans localStorage:', erreur)
  }
}

function subscribe(callback: () => void) {
  abonnes.add(callback)
  return () => abonnes.delete(callback)
}

function getSnapshot(): ArticlePanier[] {
  if (!hydrate) {
    articlesEnMemoire = lireDepuisStockage()
    hydrate = true
  }
  return articlesEnMemoire
}

function getServerSnapshot(): ArticlePanier[] {
  return articlesEnMemoire
}

function definirArticles(next: ArticlePanier[]) {
  articlesEnMemoire = next
  hydrate = true
  ecrireDansStockage(next)
  abonnes.forEach(callback => callback())
}

export function CartProvider({ children }: { children: ReactNode }) {
  const articles = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const ajouterArticle = useCallback((article: ArticlePanier) => {
    definirArticles([...getSnapshot(), article])
  }, [])

  const retirerArticle = useCallback((index: number) => {
    definirArticles(getSnapshot().filter((_, i) => i !== index))
  }, [])

  const viderPanier = useCallback(() => {
    definirArticles([])
  }, [])

  return (
    <CartContext.Provider value={{ articles, ajouterArticle, retirerArticle, viderPanier }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart doit être utilisé dans CartProvider')
  return ctx
}
