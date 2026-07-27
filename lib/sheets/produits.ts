import { unstable_cache } from 'next/cache'
import { getSheetValues } from './client'
import { parseProduitRow } from './parse'
import { Produit } from './types'

export const getProduits = unstable_cache(
  async (): Promise<Produit[]> => {
    const rows = await getSheetValues('produits!A2:F')
    return rows.map(parseProduitRow).filter(p => p.disponible)
  },
  ['produits'],
  { revalidate: 60 }
)
