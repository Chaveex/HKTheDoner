import { Produit, Supplement, CommandeInput } from './sheets/types'
import { calculerPrixArticle, calculerPrixTotal } from './pricing'

export function construireRecapCommande(
  commande: CommandeInput,
  produits: Produit[],
  supplements: Supplement[]
): string {
  const lignes = commande.articles.map(article => {
    const produit = produits.find(p => p.id === article.produitId)
    const nom = produit ? produit.nomAffiche : article.produitId
    const prix = calculerPrixArticle(article, produits, supplements)
    const extras = [...article.supplementsChoisis, ...(article.menuChoisi ? [article.menuChoisi] : [])]
    const detailExtras = extras.length > 0 ? ` (${extras.join(', ')})` : ''
    return `- ${article.quantite}x ${nom}${detailExtras} — ${prix.toFixed(2)}€`
  })

  const total = calculerPrixTotal(commande.articles, produits, supplements)

  return [
    'Nouvelle commande HK Snack',
    `Client: ${commande.nomClient}`,
    `Tel: ${commande.telephoneClient}`,
    `Retrait souhaité: ${commande.heureRetrait}`,
    '',
    ...lignes,
    '',
    `Total: ${total.toFixed(2)}€`,
  ].join('\n')
}

export function construireLienWhatsapp(message: string, numeroWhatsapp: string): string {
  return `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(message)}`
}
