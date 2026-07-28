import { describe, expect, it } from 'vitest'
import { calculerPrixArticle, calculerPrixTotal } from './pricing'
import { Produit, Supplement, ArticlePanier } from './sheets/types'

const produits: Produit[] = [
  { id: 'sandwich-kebab', nomAffiche: 'Kebab', prix: 6.0, disponible: true, categorie: 'sandwich', ingredientsDefaut: ['salade', 'tomate', 'oignon'] },
  { id: 'durum-kebab', nomAffiche: 'Kebab', prix: 6.5, disponible: true, categorie: 'durum', ingredientsDefaut: ['salade', 'tomate', 'oignon'] },
  { id: 'pizza-turc', nomAffiche: 'Pizza Turc', prix: 5.5, disponible: true, categorie: 'pizza', ingredientsDefaut: [] },
]

const supplements: Supplement[] = [
  { nom: 'salade', prix: 0, categorie: 'legume', categorieAssociee: [] },
  { nom: 'Bacon', prix: 1.0, categorie: 'extra', categorieAssociee: [] },
  { nom: 'Menu (+frites+boisson)', prix: 3.5, categorie: 'menu', categorieAssociee: ['durum'] },
  { nom: 'Menu (+frites+boisson)', prix: 3.0, categorie: 'menu', categorieAssociee: ['sandwich'] },
]

describe('calculerPrixArticle', () => {
  it('returns the base price with no extras', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: null, quantite: 1 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(6.0)
  })

  it('adds the price of chosen paid supplements', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: ['Bacon'], menuChoisi: null, quantite: 1 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(7.0)
  })

  it('adds the menu add-on scoped to the correct categorie', () => {
    const article: ArticlePanier = { produitId: 'durum-kebab', supplementsChoisis: [], menuChoisi: 'Menu (+frites+boisson)', quantite: 1 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(10.0)
  })

  it('throws when menuChoisi does not match any supplement', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: 'Menu (+frites+boisson) inexistant', quantite: 1 }
    expect(() => calculerPrixArticle(article, produits, supplements)).toThrow()
  })

  it('throws when the matched menu supplement is scoped to a different categorie', () => {
    // 'Menu (+frites+boisson)' exists (twice: scoped to 'durum' and to 'sandwich'),
    // but pizza-turc is categorie 'pizza', which neither entry's categorieAssociee covers.
    const article: ArticlePanier = { produitId: 'pizza-turc', supplementsChoisis: [], menuChoisi: 'Menu (+frites+boisson)', quantite: 1 }
    expect(() => calculerPrixArticle(article, produits, supplements)).toThrow()
  })

  it('multiplies by quantite', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: null, quantite: 3 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(18.0)
  })
})

describe('calculerPrixTotal', () => {
  it('sums the price of all articles', () => {
    const articles: ArticlePanier[] = [
      { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: null, quantite: 1 },
      { produitId: 'durum-kebab', supplementsChoisis: ['Bacon'], menuChoisi: null, quantite: 2 },
    ]
    expect(calculerPrixTotal(articles, produits, supplements)).toBe(21.0)
  })
})
