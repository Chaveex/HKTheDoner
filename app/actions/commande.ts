// app/actions/commande.ts
'use server'

import { appendSheetRow } from '@/lib/sheets/client'
import { getProduits } from '@/lib/sheets/produits'
import { getSupplements } from '@/lib/sheets/supplements'
import { calculerPrixTotal } from '@/lib/pricing'
import { construireRecapCommande, construireLienWhatsapp } from '@/lib/whatsapp'
import { CommandeInput } from '@/lib/sheets/types'
import { commandeEstValide, ERREUR_COMMANDE_INVALIDE } from '@/lib/validation'

export type ResultatCommande =
  | { succes: true; lienWhatsapp: string }
  | { succes: false; erreur: string }

export async function createCommande(commande: CommandeInput): Promise<ResultatCommande> {
  if (!commandeEstValide(commande)) {
    return { succes: false, erreur: ERREUR_COMMANDE_INVALIDE }
  }

  const numeroWhatsapp = process.env.WHATSAPP_NUMERO_COMMERCANT
  if (!numeroWhatsapp) {
    console.error('WHATSAPP_NUMERO_COMMERCANT manquant')
    return { succes: false, erreur: 'Configuration du site incomplète, appelle-nous au 07 66 50 83 83' }
  }

  try {
    const [produits, supplements] = await Promise.all([getProduits(), getSupplements()])
    const total = calculerPrixTotal(commande.articles, produits, supplements)
    const message = construireRecapCommande(commande, produits, supplements)

    await appendSheetRow('commandes!A:E', [
      new Date().toISOString(),
      message,
      total,
      commande.telephoneClient,
      'en attente',
    ])

    return { succes: true, lienWhatsapp: construireLienWhatsapp(message, numeroWhatsapp) }
  } catch (erreur) {
    console.error('Échec createCommande:', erreur)
    return {
      succes: false,
      erreur: 'Commande non enregistrée, réessaie ou appelle-nous directement au 07 66 50 83 83',
    }
  }
}
