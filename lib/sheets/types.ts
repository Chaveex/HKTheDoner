export type Categorie =
  | 'durum' | 'tacos' | 'sandwich' | 'pizza' | 'assiette'
  | 'barquette' | 'side' | 'menu_enfant' | 'dessert' | 'boisson'

export type Produit = {
  id: string
  nomAffiche: string
  prix: number
  disponible: boolean
  categorie: Categorie
  ingredientsDefaut: string[]
}

export type SupplementCategorie = 'sauce' | 'legume' | 'fromage' | 'extra' | 'menu'

export type Supplement = {
  nom: string
  prix: number
  categorie: SupplementCategorie
  categorieAssociee: string[]
}

export type ArticlePanier = {
  produitId: string
  supplementsChoisis: string[]
  menuChoisi: string | null
  quantite: number
}

export type CommandeInput = {
  articles: ArticlePanier[]
  nomClient: string
  telephoneClient: string
  heureRetrait: string
}
