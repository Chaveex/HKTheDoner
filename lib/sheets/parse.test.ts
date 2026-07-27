import { describe, expect, it } from 'vitest'
import { parseProduitRow, parseSupplementRow } from './parse'

describe('parseProduitRow', () => {
  it('parses a fully populated row', () => {
    const produit = parseProduitRow(['sandwich-kebab', 'Kebab', '6.00', 'oui', 'sandwich', 'salade,tomate,oignon'])
    expect(produit).toEqual({
      id: 'sandwich-kebab',
      nomAffiche: 'Kebab',
      prix: 6.0,
      disponible: true,
      categorie: 'sandwich',
      ingredientsDefaut: ['salade', 'tomate', 'oignon'],
    })
  })

  it('treats anything other than "oui" as unavailable', () => {
    const produit = parseProduitRow(['pizza-turc', 'Pizza Turc', '5.50', 'non', 'pizza', ''])
    expect(produit.disponible).toBe(false)
  })

  it('returns an empty ingredientsDefaut array when the column is blank', () => {
    const produit = parseProduitRow(['pizza-turc', 'Pizza Turc', '5.50', 'oui', 'pizza', ''])
    expect(produit.ingredientsDefaut).toEqual([])
  })

  it('trims whitespace from id, nomAffiche, and categorie', () => {
    const produit = parseProduitRow(['  sandwich-kebab  ', '  Kebab  ', '6.00', 'oui', '  sandwich  ', ''])
    expect(produit).toEqual({
      id: 'sandwich-kebab',
      nomAffiche: 'Kebab',
      prix: 6.0,
      disponible: true,
      categorie: 'sandwich',
      ingredientsDefaut: [],
    })
  })

  it('throws error for unknown categorie value', () => {
    expect(() => {
      parseProduitRow(['pizza-turc', 'Pizza Turc', '5.50', 'oui', 'unknown_categorie', ''])
    }).toThrow('Catégorie de produit inconnue: "unknown_categorie"')
  })
})

describe('parseSupplementRow', () => {
  it('parses a fully populated row', () => {
    const supplement = parseSupplementRow(['Menu (+frites+boisson)', '3.50', 'menu', 'durum'])
    expect(supplement).toEqual({
      nom: 'Menu (+frites+boisson)',
      prix: 3.5,
      categorie: 'menu',
      categorieAssociee: ['durum'],
    })
  })

  it('splits a multi-value categorieAssociee', () => {
    const supplement = parseSupplementRow(['Frites seules', '1.50', 'menu', 'durum,sandwich'])
    expect(supplement.categorieAssociee).toEqual(['durum', 'sandwich'])
  })

  it('returns an empty categorieAssociee for non-menu rows', () => {
    const supplement = parseSupplementRow(['Sauce Blanche', '0', 'sauce', ''])
    expect(supplement.categorieAssociee).toEqual([])
  })

  it('trims whitespace from nom and categorie', () => {
    const supplement = parseSupplementRow(['  Menu (+frites+boisson)  ', '3.50', '  menu  ', 'durum'])
    expect(supplement).toEqual({
      nom: 'Menu (+frites+boisson)',
      prix: 3.5,
      categorie: 'menu',
      categorieAssociee: ['durum'],
    })
  })

  it('throws error for unknown categorie value', () => {
    expect(() => {
      parseSupplementRow(['Sauce Blanche', '0', 'unknown_categorie', ''])
    }).toThrow('Catégorie de supplément inconnue: "unknown_categorie"')
  })
})
