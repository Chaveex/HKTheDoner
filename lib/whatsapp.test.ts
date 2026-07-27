import { describe, expect, it } from 'vitest'
import { construireRecapCommande, construireLienWhatsapp } from './whatsapp'
import { Produit, Supplement, CommandeInput } from './sheets/types'

const produits: Produit[] = [
  { id: 'sandwich-kebab', nomAffiche: 'Kebab', prix: 6.0, disponible: true, categorie: 'sandwich', ingredientsDefaut: ['salade'] },
]
const supplements: Supplement[] = [
  { nom: 'Bacon', prix: 1.0, categorie: 'extra', categorieAssociee: [] },
]

describe('construireRecapCommande', () => {
  it('includes client info, articles and total', () => {
    const commande: CommandeInput = {
      articles: [{ produitId: 'sandwich-kebab', supplementsChoisis: ['Bacon'], menuChoisi: null, quantite: 2 }],
      nomClient: 'Sami',
      telephoneClient: '0611223344',
      heureRetrait: '12h30',
    }
    const message = construireRecapCommande(commande, produits, supplements)
    expect(message).toContain('Sami')
    expect(message).toContain('0611223344')
    expect(message).toContain('12h30')
    expect(message).toContain('2x Kebab (Bacon)')
    expect(message).toContain('Total: 14.00€')
  })
})

describe('construireLienWhatsapp', () => {
  it('URL-encodes the message and uses the given number', () => {
    const lien = construireLienWhatsapp('Ligne 1\nLigne 2', '33766508383')
    expect(lien).toBe('https://wa.me/33766508383?text=Ligne%201%0ALigne%202')
  })
})
