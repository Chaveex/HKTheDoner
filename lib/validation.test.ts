import { describe, expect, it } from 'vitest'
import { commandeEstValide } from './validation'
import { ArticlePanier, CommandeInput } from './sheets/types'

function article(overrides: Partial<ArticlePanier> = {}): ArticlePanier {
  return { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: null, quantite: 1, ...overrides }
}

function commande(overrides: Partial<CommandeInput> = {}): CommandeInput {
  return {
    articles: [article()],
    nomClient: 'Client Test',
    telephoneClient: '0766508383',
    heureRetrait: '12:00',
    ...overrides,
  }
}

describe('commandeEstValide', () => {
  it('accepts a well-formed commande', () => {
    expect(commandeEstValide(commande())).toBe(true)
  })

  it('rejects an empty articles list', () => {
    expect(commandeEstValide(commande({ articles: [] }))).toBe(false)
  })

  it('rejects a non-integer quantite', () => {
    expect(commandeEstValide(commande({ articles: [article({ quantite: 1.5 })] }))).toBe(false)
  })

  it('rejects a zero quantite', () => {
    expect(commandeEstValide(commande({ articles: [article({ quantite: 0 })] }))).toBe(false)
  })

  it('rejects a negative quantite', () => {
    expect(commandeEstValide(commande({ articles: [article({ quantite: -3 })] }))).toBe(false)
  })

  it('rejects a quantite above 20', () => {
    expect(commandeEstValide(commande({ articles: [article({ quantite: 21 })] }))).toBe(false)
  })

  it('accepts a quantite of exactly 1 (boundary)', () => {
    expect(commandeEstValide(commande({ articles: [article({ quantite: 1 })] }))).toBe(true)
  })

  it('accepts a quantite of exactly 20 (boundary)', () => {
    expect(commandeEstValide(commande({ articles: [article({ quantite: 20 })] }))).toBe(true)
  })

  it('rejects when at least one article among several has an invalid quantite', () => {
    expect(commandeEstValide(commande({ articles: [article(), article({ quantite: 999 })] }))).toBe(false)
  })

  it('rejects a missing telephoneClient', () => {
    expect(commandeEstValide(commande({ telephoneClient: '' }))).toBe(false)
  })

  it('rejects a whitespace-only telephoneClient', () => {
    expect(commandeEstValide(commande({ telephoneClient: '   ' }))).toBe(false)
  })
})
