import { Produit, Supplement } from './types'

export function parseProduitRow(row: string[]): Produit {
  const [id, nomAffiche, prix, disponible, categorie, ingredientsDefaut] = row
  return {
    id,
    nomAffiche,
    prix: Number(prix),
    disponible: disponible?.trim().toLowerCase() === 'oui',
    categorie: categorie as Produit['categorie'],
    ingredientsDefaut: ingredientsDefaut
      ? ingredientsDefaut.split(',').map(s => s.trim()).filter(Boolean)
      : [],
  }
}

export function parseSupplementRow(row: string[]): Supplement {
  const [nom, prix, categorie, categorieAssociee] = row
  return {
    nom,
    prix: Number(prix),
    categorie: categorie as Supplement['categorie'],
    categorieAssociee: categorieAssociee
      ? categorieAssociee.split(',').map(s => s.trim()).filter(Boolean)
      : [],
  }
}
