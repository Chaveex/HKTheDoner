'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { ArticlePanier } from '@/lib/sheets/types'

type CartContextValue = {
  articles: ArticlePanier[]
  ajouterArticle: (article: ArticlePanier) => void
  retirerArticle: (index: number) => void
  viderPanier: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const CLE_STOCKAGE = 'hksnack-panier'

export function CartProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<ArticlePanier[]>([])
  const [hydrate, setHydrate] = useState(false)

  useEffect(() => {
    const stocke = localStorage.getItem(CLE_STOCKAGE)
    if (stocke) setArticles(JSON.parse(stocke))
    setHydrate(true)
  }, [])

  useEffect(() => {
    if (hydrate) localStorage.setItem(CLE_STOCKAGE, JSON.stringify(articles))
  }, [articles, hydrate])

  function ajouterArticle(article: ArticlePanier) {
    setArticles(prev => [...prev, article])
  }

  function retirerArticle(index: number) {
    setArticles(prev => prev.filter((_, i) => i !== index))
  }

  function viderPanier() {
    setArticles([])
  }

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
