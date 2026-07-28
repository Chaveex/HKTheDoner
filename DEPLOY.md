# Déploiement HK Snack

## Prérequis

- Compte Vercel (gratuit) : vercel.com
- Google Sheet + service account configurés (voir "Configurer le Google Sheet" ci-dessous).
- Domaine `hksnack.fr` (à acheter/configurer séparément si pas déjà fait).

## Configurer le Google Sheet

1. Crée un Google Sheet avec trois onglets nommés exactement : `produits`, `supplements`, `commandes`.
2. Le schéma attendu (ligne 1 = en-tête, données à partir de la ligne 2) :

   **Onglet `produits`** (`A1:F1`) :

   | A  | B             | C    | D          | E         | F                  |
   |----|---------------|------|------------|-----------|--------------------|
   | id | nom_affiche   | prix | disponible | categorie | ingredients_defaut |

   **Onglet `supplements`** (`A1:D1`) :

   | A   | B    | C         | D                  |
   |-----|------|-----------|--------------------|
   | nom | prix | categorie | categorie_associee |

   **Onglet `commandes`** (`A1:E1`) :

   | A          | B               | C          | D                | E      |
   |------------|-----------------|------------|------------------|--------|
   | date_heure | detail_commande | prix_total | telephone_client | statut |

   `npm run seed` écrit automatiquement la ligne d'en-tête ci-dessus pour `produits` et `supplements` (laisse ces deux onglets complètement vides avant de lancer le seed, voir "Après déploiement"). L'onglet `commandes` n'est pas seedé (les commandes clients y sont ajoutées une par une au fil de l'eau) : crée sa ligne d'en-tête **manuellement**, à la main, avant le premier déploiement.

3. Crée un compte de service Google Cloud avec accès à l'API Google Sheets, partage le Sheet avec son email (accès "Éditeur"), et récupère l'email + la clé privée pour les variables d'environnement ci-dessous. Demande au développeur si tu n'as pas ces accès.

## Déployer sur Vercel

1. Pousse ce projet sur un repo GitHub.
2. Sur vercel.com, "Add New Project" → importe le repo.
3. Dans les paramètres du projet Vercel → "Environment Variables", ajoute les 4 variables de `.env.example` avec les vraies valeurs :
   - `GOOGLE_SHEETS_CLIENT_EMAIL`
   - `GOOGLE_SHEETS_PRIVATE_KEY` (garde les `\n` littéraux, Vercel les gère correctement dans le champ texte)
   - `GOOGLE_SHEETS_SPREADSHEET_ID`
   - `WHATSAPP_NUMERO_COMMERCANT`
4. Déploie. Vercel donne une URL `*.vercel.app` — vérifie que `/`, `/menu`, `/panier`, `/contact` fonctionnent dessus.

## Connecter le domaine hksnack.fr

1. Vercel → Project → Settings → Domains → ajoute `hksnack.fr`.
2. Vercel indique les enregistrements DNS à créer (A/CNAME) chez le registrar du domaine.
3. Ajoute-les côté registrar, attends la propagation (jusqu'à 24-48h), Vercel confirme automatiquement une fois actif.

## Après déploiement

- Lance `npm run seed` une seule fois (en local, avec les vraies variables d'env dans `.env.local`), sur les onglets `produits` et `supplements` complètement vides (pas même l'en-tête), pour les peupler avec le menu réel — le script écrit l'en-tête puis les données. Ne pas relancer ensuite, ça dupliquerait les lignes (en-tête compris).
- Toute modification de prix/dispo se fait ensuite directement dans le Google Sheet (voir `README.md`), aucun redéploiement nécessaire.
