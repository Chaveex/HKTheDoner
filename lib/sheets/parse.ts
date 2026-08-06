import { Produit, Supplement, Categorie, SupplementCategorie } from './types'

const CATEGORIES_PRODUIT_VALIDES: Categorie[] = [
  'durum', 'tacos', 'sandwich', 'pizza', 'assiette',
  'barquette', 'side', 'menu_enfant', 'dessert', 'boisson'
]

const CATEGORIES_SUPPLEMENT_VALIDES: SupplementCategorie[] = [
  'sauce', 'legume', 'fromage', 'extra', 'menu'
]

function validerCategorieProduit(valeur: string): Categorie {
  const categorie = valeur.trim()
  if (!CATEGORIES_PRODUIT_VALIDES.includes(categorie as Categorie)) {
    throw new Error(`Catégorie de produit inconnue: "${categorie}"`)
  }
  return categorie as Categorie
}

function validerCategorieSuplement(valeur: string): SupplementCategorie {
  const categorie = valeur.trim()
  if (!CATEGORIES_SUPPLEMENT_VALIDES.includes(categorie as SupplementCategorie)) {
    throw new Error(`Catégorie de supplément inconnue: "${categorie}"`)
  }
  return categorie as SupplementCategorie
}

function splitList(value?: string): string[] {
  return value
    ? value.split(',').map(s => s.trim()).filter(Boolean)
    : []
}

function parserPrix(valeur: string): number {
  const nombre = Number(valeur.trim().replace(',', '.'))
  if (!Number.isFinite(nombre)) {
    throw new Error(`Prix invalide: "${valeur}"`)
  }
  return nombre
}

export function parseProduitRow(row: string[]): Produit {
  const [id, nomAffiche, prix, disponible, categorie, ingredientsDefaut] = row
  return {
    id: id.trim(),
    nomAffiche: nomAffiche.trim(),
    prix: parserPrix(prix),
    disponible: disponible?.trim().toLowerCase() === 'oui',
    categorie: validerCategorieProduit(categorie),
    ingredientsDefaut: splitList(ingredientsDefaut),
  }
}

export function parseSupplementRow(row: string[]): Supplement {
  const [nom, prix, categorie, categorieAssociee] = row
  return {
    nom: nom.trim(),
    prix: parserPrix(prix),
    categorie: validerCategorieSuplement(categorie),
    categorieAssociee: splitList(categorieAssociee),
  }
}
