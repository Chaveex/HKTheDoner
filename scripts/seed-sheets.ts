import 'dotenv/config'
import { appendSheetRows } from '../lib/sheets/client'

const DEFAUT_SALADE = 'salade,tomate,oignon'

const ENTETE_PRODUITS: (string | number)[] = ['id', 'nom_affiche', 'prix', 'disponible', 'categorie', 'ingredients_defaut']
const ENTETE_SUPPLEMENTS: (string | number)[] = ['nom', 'prix', 'categorie', 'categorie_associee']

const produits: (string | number)[][] = [
  ['durum-kebab', 'Kebab', 6.5, 'oui', 'durum', DEFAUT_SALADE],

  ['tacos-simple-x1', 'Tacos Simple — Viande x1', 7.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-simple-x2', 'Tacos Simple — Viande x2', 9.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-simple-x3', 'Tacos Simple — Viande x3', 12.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-double-x1', 'Tacos Double — Viande x1', 9.5, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-double-x2', 'Tacos Double — Viande x2', 12.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-double-x3', 'Tacos Double — Viande x3', 14.0, 'oui', 'tacos', DEFAUT_SALADE],

  ['sandwich-kebab', 'Kebab', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-double-kebab', 'Double Kebab', 10.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-saucisse-turc', 'Saucisse Turc', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-cheese', 'Cheese', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-kofte', 'Köfte', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-brochette', 'Brochette', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-vegetarien', 'Végétarien', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-falafel', 'Falafel', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-special-kofte-maison', 'Spécial Köfte Maison', 7.5, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-oeufs-gruyere', 'Œufs Gruyère', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-hamburger', 'Hamburger', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],

  ['pizza-turc', 'Pizza Turc', 5.5, 'oui', 'pizza', ''],
  ['pizza-kebab', 'Pizza Kebab', 6.5, 'oui', 'pizza', ''],

  ['assiette-kebab', 'Kebab', 11.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-kofte', 'Köfte', 12.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-saucisse-turc', 'Saucisse Turc', 11.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-poulet-brochette', 'Poulet Brochette', 12.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-mixte', 'Mixte', 14.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-hamburger', 'Hamburger', 11.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-cheeseburger', 'Cheeseburger', 12.0, 'oui', 'assiette', DEFAUT_SALADE],

  ['barquette-box', 'Box (Viande + Frite)', 7.5, 'oui', 'barquette', ''],
  ['barquette-viande-kebab-petite', 'Viande Kebab — Petite', 5.0, 'oui', 'barquette', ''],
  ['barquette-viande-kebab-grande', 'Viande Kebab — Grande', 7.0, 'oui', 'barquette', ''],
  ['barquette-viande-poulet-petite', 'Viande Poulet — Petite', 6.0, 'oui', 'barquette', ''],
  ['barquette-viande-poulet-grande', 'Viande Poulet — Grande', 8.0, 'oui', 'barquette', ''],
  ['barquette-frite-petite', 'Frite — Petite', 3.0, 'oui', 'barquette', ''],
  ['barquette-frite-grande', 'Frite — Grande', 4.0, 'oui', 'barquette', ''],
  ['barquette-bulgur-petite', 'Bulgur — Petite', 3.5, 'oui', 'barquette', ''],
  ['barquette-bulgur-grande', 'Bulgur — Grande', 4.5, 'oui', 'barquette', ''],

  ['side-tenders-x4', 'Tenders x4', 5.5, 'oui', 'side', ''],
  ['side-tenders-x6', 'Tenders x6', 7.5, 'oui', 'side', ''],
  ['side-tenders-x9', 'Tenders x9', 9.5, 'oui', 'side', ''],
  ['side-tenders-x12', 'Tenders x12', 13.5, 'oui', 'side', ''],
  ['side-nuggets-x6', 'Nuggets x6', 5.0, 'oui', 'side', ''],
  ['side-nuggets-x9', 'Nuggets x9', 7.0, 'oui', 'side', ''],
  ['side-nuggets-x12', 'Nuggets x12', 9.0, 'oui', 'side', ''],
  ['side-falafel-x6', 'Falafel x6', 5.5, 'oui', 'side', ''],
  ['side-falafel-x9', 'Falafel x9', 8.0, 'oui', 'side', ''],
  ['side-falafel-x12', 'Falafel x12', 9.5, 'oui', 'side', ''],
  ['side-mozza-stick-x6', 'Mozza Stick x6', 5.5, 'oui', 'side', ''],
  ['side-mozza-stick-x9', 'Mozza Stick x9', 7.0, 'oui', 'side', ''],
  ['side-mozza-stick-x12', 'Mozza Stick x12', 9.5, 'oui', 'side', ''],
  ['side-jalapenos-x6', 'Jalapeños x6', 5.5, 'oui', 'side', ''],
  ['side-jalapenos-x9', 'Jalapeños x9', 7.0, 'oui', 'side', ''],
  ['side-jalapenos-x12', 'Jalapeños x12', 9.5, 'oui', 'side', ''],
  ['side-onion-rings-x6', 'Onion Rings x6', 5.0, 'oui', 'side', ''],
  ['side-onion-rings-x9', 'Onion Rings x9', 7.0, 'oui', 'side', ''],
  ['side-onion-rings-x12', 'Onion Rings x12', 9.9, 'oui', 'side', ''],

  ['menu-enfant', 'Kebab ou Nuggets + Frites + Boisson + Surprise', 7.0, 'oui', 'menu_enfant', ''],

  ['dessert-tiramisu', 'Tiramisu', 3.0, 'oui', 'dessert', ''],
  ['dessert-baklava', 'Baklava (3 pièces)', 4.0, 'oui', 'dessert', ''],
  ['dessert-cheesecake', 'Cheese Cake', 4.0, 'oui', 'dessert', ''],

  ['boisson-33cl', 'Boisson 33 cl', 2.0, 'oui', 'boisson', ''],
  ['boisson-50cl', 'Boisson 50 cl', 3.0, 'oui', 'boisson', ''],
  ['boisson-150cl', 'Boisson 1,5 L', 4.0, 'oui', 'boisson', ''],
  ['boisson-eau', 'Eau', 2.0, 'oui', 'boisson', ''],
  ['boisson-cafe', 'Café', 2.0, 'oui', 'boisson', ''],
  ['boisson-redbull', 'Red Bull', 3.0, 'oui', 'boisson', ''],
]

const supplements: (string | number)[][] = [
  ['Sauce Blanche', 0, 'sauce', ''],
  ['Sauce Algérienne', 0, 'sauce', ''],
  ['Sauce Samouraï', 0, 'sauce', ''],
  ['Sauce Harissa', 0, 'sauce', ''],
  ['Sauce Barbecue', 0, 'sauce', ''],
  ['Sauce Ketchup', 0, 'sauce', ''],
  ['Sauce Mayonnaise', 0, 'sauce', ''],
  ['Sauce Fromagère', 0, 'sauce', ''],

  ['salade', 0, 'legume', ''],
  ['tomate', 0, 'legume', ''],
  ['oignon', 0, 'legume', ''],
  ['Oignons Crispy', 0.5, 'legume', ''],
  ['Cornichons', 0, 'legume', ''],
  ['Chou', 0, 'legume', ''],

  ['Fromage Râpé', 0, 'fromage', ''],
  ['Fromage Fondu', 0, 'fromage', ''],
  ['Cheddar Tranche', 0.5, 'fromage', ''],

  ['Bacon', 1.0, 'extra', ''],
  ['Œuf', 1.0, 'extra', ''],

  ['Menu (+frites+boisson)', 3.5, 'menu', 'durum'],
  ['Menu (+frites+boisson)', 3.0, 'menu', 'sandwich'],
  ['Frites seules', 1.5, 'menu', 'durum,sandwich'],
]

async function main() {
  // On écrit l'en-tête (ligne 1) puis les données (ligne 2+) en un seul appel
  // par onglet, pour qu'un déploiement neuf sur des onglets vides obtienne des
  // colonnes correctement alignées sans étape manuelle. Ce script reste
  // à usage unique : le relancer sur un Sheet déjà rempli duplique les lignes
  // (y compris l'en-tête), voir DEPLOY.md.
  await appendSheetRows('produits!A1', [ENTETE_PRODUITS, ...produits])
  await appendSheetRows('supplements!A1', [ENTETE_SUPPLEMENTS, ...supplements])
  console.log(`Seed terminé: en-têtes + ${produits.length} produits, en-têtes + ${supplements.length} suppléments.`)
}

main().catch(erreur => {
  console.error('Échec seed:', erreur)
  process.exit(1)
})
