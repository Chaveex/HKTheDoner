import { Produit, Supplement, ArticlePanier } from './sheets/types'

export function calculerPrixArticle(
  article: ArticlePanier,
  produits: Produit[],
  supplements: Supplement[]
): number {
  const produit = produits.find(p => p.id === article.produitId)
  if (!produit) throw new Error(`Produit inconnu: ${article.produitId}`)

  let prix = produit.prix

  for (const nomSupplement of article.supplementsChoisis) {
    const supplement = supplements.find(s => s.nom === nomSupplement && s.categorie !== 'menu')
    if (supplement) prix += supplement.prix
  }

  if (article.menuChoisi) {
    const menu = supplements.find(
      s =>
        s.nom === article.menuChoisi &&
        s.categorie === 'menu' &&
        s.categorieAssociee.includes(produit.categorie)
    )
    if (!menu) throw new Error(`Option menu invalide pour ce produit: ${article.menuChoisi}`)
    prix += menu.prix
  }

  return Math.round(prix * article.quantite * 100) / 100
}

export function calculerPrixTotal(
  articles: ArticlePanier[],
  produits: Produit[],
  supplements: Supplement[]
): number {
  const total = articles.reduce((somme, article) => somme + calculerPrixArticle(article, produits, supplements), 0)
  return Math.round(total * 100) / 100
}
