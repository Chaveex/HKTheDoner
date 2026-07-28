# Déploiement HK Snack

## Prérequis

- Compte Vercel (gratuit) : vercel.com
- Google Sheet + service account déjà configurés (voir Task 6 du plan d'implémentation, ou demande au développeur).
- Domaine `hksnack.fr` (à acheter/configurer séparément si pas déjà fait).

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

- Lance `npm run seed` une seule fois (en local, avec les vraies variables d'env dans `.env.local`) pour peupler le Google Sheet avec le menu réel — ne pas relancer ensuite, ça dupliquerait les lignes.
- Toute modification de prix/dispo se fait ensuite directement dans le Google Sheet (voir `README.md`), aucun redéploiement nécessaire.
