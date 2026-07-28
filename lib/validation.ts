import { CommandeInput } from './sheets/types'

export const ERREUR_COMMANDE_INVALIDE = 'Commande invalide, vérifie ton panier et réessaie.'

// createCommande (app/actions/commande.ts) est une server action : c'est un
// point d'entrée public exposé au réseau, les types TypeScript n'y offrent
// aucune garantie à l'exécution. On revalide donc les invariants côté serveur
// avant de faire confiance aux données envoyées par le client (quantités,
// présence d'articles, téléphone).
export function commandeEstValide(commande: CommandeInput): boolean {
  if (!Array.isArray(commande.articles) || commande.articles.length === 0) return false
  for (const article of commande.articles) {
    if (!Number.isInteger(article.quantite) || article.quantite < 1 || article.quantite > 20) return false
  }
  if (!commande.telephoneClient || !commande.telephoneClient.trim()) return false
  return true
}
