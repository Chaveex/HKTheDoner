# HK Snack — Site vitrine + commande en ligne — Design

Date: 2026-07-27

## Contexte

HK Snack by Hakan, kebab/snack à Audun-le-Roman (54560). Objectif: site vitrine + commande en ligne pour laisser les clients commander leurs plats pré-configurés (dürüm, tacos, sandwichs, pizza, assiettes, barquettes, sides, menu enfant, desserts, boissons) et ajuster légèrement sauces/légumes/fromage/extras, sans passer par le téléphone. Budget très limité, stack 100% gratuite, mise en place rapide. Spec complète source: `CLAUDE_README.md` à la racine du projet. Menu réel complet fourni par le commerçant — voir Annexe.

## Contraintes de départ

- Pas de vraie base de données — Google Sheets comme backend.
- Pas de vrai paiement en ligne en V1.
- Pas de connexion à la caisse enregistreuse (double saisie manuelle, standard du secteur).
- Pas d'interface admin custom — le commerçant gère tout dans Google Sheets avec son compte Gmail.
- Assets (logo, photos produits) fournis plus tard par le commerçant — placeholders CSS en attendant.
- Hébergement (Vercel) et domaine (hksnack.fr) pas encore configurés — livraison = projet prêt à déployer + instructions.

## Architecture

```
Client (mobile-first) → Next.js App Router (Vercel, gratuit)
  ├─ Pages statiques: accueil, /menu (commande), /contact
  ├─ Server Actions (jamais d'appel Sheets depuis le client) :
  │   ├─ getProduits() / getSupplements() — lecture Google Sheets API, cache/revalidate 60s
  │   └─ createCommande() — écrit une ligne dans la feuille `commandes`, construit le message
  │       récapitulatif, retourne l'URL wa.me pré-remplie
  └─ Google Sheets (via compte de service Google Cloud) — 3 feuilles :
      produits, supplements, commandes
```

**Connexion Google Sheets : API officielle Google Sheets (compte de service GCP).** Choisie plutôt que Sheet.best/SheetDB pour éviter tout quota gratuit limité qui deviendrait payant si le commerce marche bien — gratuit sans limite pratique pour ce volume, robuste long terme. Setup initial : activer l'API Sheets sur un projet GCP, créer des credentials JSON de compte de service, partager le Google Sheet avec l'email du compte de service en éditeur.

Credentials jamais exposées côté client — uniquement utilisées dans les Server Actions Next.js, via variables d'environnement (`.env.example` fourni).

Cache 60s sur la lecture produits/supplements pour ne pas taper l'API Sheets à chaque chargement de page (quotas lecture/écriture par minute).

## Modèle de données

Menu réel fourni par le commerçant (voir liste complète en annexe) — les plats sont **pré-configurés avec un prix fixe**, pas construits pièce par pièce. Le client peut ensuite ajuster (ajout/retrait) sauces, légumes, fromage, extras sur son article, mais ce n'est pas le principe de base de la commande.

### Feuille `produits`
Une ligne par item vendable. Quand un plat a plusieurs variantes de prix (taille, quantité de viande, format), **chaque combo est une ligne séparée** — pas de logique de calcul cachée, le commerçant édite un prix en changeant une cellule.

| colonne | rôle |
|---|---|
| id | identifiant technique |
| nom_affiche | nom vu par le client, incluant la variante (ex: "Tacos Simple — Viande x2") |
| prix | prix affiché, en euros |
| disponible | oui/non |
| categorie | `durum` / `tacos` / `sandwich` / `pizza` / `assiette` / `barquette` / `side` / `menu_enfant` / `dessert` / `boisson` |
| ingredients_defaut | liste séparée par virgules des noms de `supplements` pré-cochés dans le configurateur (ex: `salade,tomate,oignon`) — renseigné seulement pour durum/tacos/sandwich/assiette, vide sinon |

Exemples de lignes (extrait, prix complets fournis par le commerçant — voir annexe) :
`tacos-simple-x1` / "Tacos Simple — Viande x1" / 7.00 / oui / tacos / (vide)
`sandwich-kebab` / "Kebab" / 6.00 / oui / sandwich / salade,tomate,oignon
`barquette-viande-kebab-petite` / "Barquette Viande Kebab — Petite" / 5.00 / oui / barquette / (vide)
`side-tenders-x6` / "Tenders x6" / 7.50 / oui / side / (vide)

### Feuille `supplements`

| categorie | exemples | comportement configurateur |
|---|---|---|
| sauce | blanche, algérienne, samouraï, harissa, bbq, ketchup, mayo, fromagère | choix multiple, gratuit, non pré-coché |
| legume | salade, tomate, oignons, oignons crispy, cornichons, chou | choix multiple ; salade/tomate/oignon pré-cochés si dans `ingredients_defaut` du produit, reste non coché |
| fromage | râpé, fondu, cheddar tranche | choix multiple, gratuit sauf mention extra |
| extra | bacon, œuf | choix multiple, +prix |
| menu | "Menu (+frites+boisson)", "Frites seules" | add-on optionnel, voir ci-dessous |

Colonne ajoutée `categorie_associee` (renseignée uniquement pour categorie=`menu`) : scope quels produits peuvent proposer cet add-on.

Lignes `menu` attendues :
- "Menu (+frites+boisson)" — prix 3.50 — categorie_associee=`durum`
- "Menu (+frites+boisson)" — prix 3.00 — categorie_associee=`sandwich`
- "Frites seules" — prix 1.50 — categorie_associee=`durum,sandwich`

Configurateur : n'affiche l'add-on menu que si `categorie_associee` du supplement contient la `categorie` du produit affiché.

Données de seed au livrable : le vrai menu et les vrais prix fournis par le commerçant (pas de placeholders fictifs sur cette partie) — pain/viande/sauce/legume/fromage restent basés sur la liste d'ingrédients réelle donnée précédemment.

### Feuille `commandes`

| colonne | rôle |
|---|---|
| date_heure | horodatage |
| detail_commande | JSON ou texte résumant articles + choix |
| prix_total | recalculé côté serveur dans `createCommande()` à partir des prix produits/suppléments lus depuis Sheets (jamais le total envoyé par le client) |
| telephone_client | obligatoire |
| statut | en attente / confirmée / récupérée / annulée |

## Composants & pages

- `/` — accueil vitrine : header (logo placeholder "HK" stylisé), hero + CTA "Commander en ligne", présentation rapide, footer (tél 07 66 50 83 83, adresse 71 Rue Lucien Michel 54560 Audun-le-Roman).
- `/menu` — liste des produits disponibles groupés par catégorie (Dürüm, Tacos, Sandwichs, Pizza, Assiettes, Barquettes, Sides, Menu Enfant, Desserts, Boissons). Chaque carte affiche le plat pré-configuré avec son prix fixe ; un configurateur optionnel permet d'ajuster (checkboxes sauce/legume/fromage/extra, pré-cochés selon `ingredients_defaut`) et d'ajouter le combo "+Menu"/"+Frites" si applicable. Prix total live.
- `/contact` — coordonnées, emplacement carte.
- Panier (drawer ou section) : plusieurs articles, récapitulatif éditable avant validation.
- Formulaire final : nom, téléphone (obligatoire), heure de retrait souhaitée. Message anti no-show affiché : "Toute commande non récupérée sous 20 minutes après l'heure indiquée pourra être annulée."

## Flow commande

1. Client configure un article → "Ajouter au panier" → répète pour d'autres articles.
2. Panier → récap + total.
3. Formulaire final (nom, tél, heure retrait).
4. "Valider ma commande" → `createCommande()` : recalcule le prix total côté serveur à partir des prix produits/suppléments lus depuis Sheets (le total affiché client sert d'affichage seulement, jamais de source de vérité), écrit la ligne dans `commandes` (statut "en attente"), construit le message récapitulatif, retourne l'URL `wa.me/33766508383?text=<message encodé>`.
5. Redirection du client vers WhatsApp avec message pré-rempli.

Architecture modulaire sur ce point d'entrée "envoyer la commande" pour pouvoir brancher une V2 tablette Firebase sans réécrire le flow (cf. `gsheet-order-backend` skill).

## Gestion des erreurs

Si l'écriture dans Google Sheets échoue (quota, réseau) : ne jamais bloquer silencieusement — afficher un message clair au client ("Commande non enregistrée, réessaie ou appelle-nous directement au 07 66 50 83 83") plutôt que de rediriger vers WhatsApp sans trace.

## Anti no-show (V1)

- Téléphone obligatoire à la commande.
- Message clair affiché avant validation (délai 20 minutes).
- Emplacement prévu (non branché en V1) pour ajouter plus tard un lien de caution Lydia/Stripe Payment Link.

## Tests / validation

Pas de suite de tests automatisés pour ce MVP à faible volume. Validation manuelle via checklist fournie dans le README commerçant/dev : ajout produit au panier, calcul du prix en direct selon choix, commande complète de bout en bout → vérifier la ligne créée dans `commandes` et le contenu du lien WhatsApp généré.

## Livrables

1. Projet Next.js (App Router + Tailwind) fonctionnel, structure ci-dessus, mobile-first.
2. Connexion Google Sheets API (compte de service) avec instructions de configuration pas à pas.
3. README commerçant (langage non technique) : comment changer un prix, marquer un produit indisponible, ajouter une sauce/supplément.
4. `.env.example` (credentials Google Sheets API, numéro WhatsApp).
5. Seed de données avec le vrai menu et les vrais prix (voir Annexe) — pas de placeholders sur produits/prix, seul l'assortiment sauces/légumes/fromage/extra reste à affiner par le commerçant si besoin.
6. Instructions de déploiement Vercel + connexion du domaine hksnack.fr (non configurés à ce jour).

## Hors scope (explicitement exclu)

- Vrai système de paiement en ligne intégré.
- Vraie base de données (Postgres/Mongo).
- Connexion à la caisse enregistreuse physique.
- Interface admin custom (Google Sheets sert d'interface admin).
- Suite de tests automatisés lourde.
- Notification tablette temps réel Firebase (V2 future, non développée maintenant, mais l'architecture ne doit pas en bloquer l'ajout).

## Annexe — menu réel (source pour seed `produits`)

**DÜRÜM** — Kebab : 6,50 € — options : Menu +3,50 €, Frites seules +1,50 €

**TACOS**
Simple — Viande x1 : 7,00 € / x2 : 9,00 € / x3 : 12,00 €
Double — Viande x1 : 9,50 € / x2 : 12,00 € / x3 : 14,00 €

**SANDWICHS** (options : Menu +3,00 €, Frites seules +1,50 €)
Kebab : 6,00 € — Double Kebab : 10,00 € — Saucisse Turc : 6,00 € — Cheese : 6,00 € — Köfte : 6,00 € — Brochette : 6,00 € — Végétarien : 6,00 € — Falafel : 6,00 € — Spécial Köfte Maison : 7,50 € — Œufs Gruyère : 6,00 € — Hamburger : 6,00 €

**PIZZA** — Pizza Turc : 5,50 € — Pizza Kebab : 6,50 €

**ASSIETTES** — Kebab : 11,00 € — Köfte : 12,00 € — Saucisse Turc : 11,00 € — Poulet Brochette : 12,00 € — Mixte : 14,00 € — Hamburger : 11,00 € — Cheeseburger : 12,00 €

**BARQUETTES**
Box (Viande + Frite) : 7,50 €
Viande Kebab — Petite : 5,00 € / Grande : 7,00 €
Viande Poulet — Petite : 6,00 € / Grande : 8,00 €
Frite — Petite : 3,00 € / Grande : 4,00 €
Bulgur — Petite : 3,50 € / Grande : 4,50 €

**SIDES à la pièce**
Tenders : x4 5,50 € / x6 7,50 € / x9 9,50 € / x12 13,50 €
Nuggets : x6 5,00 € / x9 7,00 € / x12 9,00 €
Falafel : x6 5,50 € / x9 8,00 € / x12 9,50 €
Mozza Stick : x6 5,50 € / x9 7,00 € / x12 9,50 €
Jalapeños : x6 5,50 € / x9 7,00 € / x12 9,50 €
Onion Rings : x6 5,00 € / x9 7,00 € / x12 9,90 €

**MENU ENFANT** — Kebab ou Nuggets + Frites + Boisson + Surprise : 7,00 €

**DESSERTS** — Tiramisu : 3,00 € — Baklava (3 pièces) : 4,00 € — Cheese Cake : 4,00 €

**BOISSONS** — 33 cl : 2,00 € — 50 cl : 3,00 € — 1,5 L : 4,00 € — Eau : 2,00 € — Café : 2,00 € — Red Bull : 3,00 €

Chaque ligne ci-dessus = une ligne `produits` distincte au seed (id technique généré, categorie correspondante, `ingredients_defaut`=`salade,tomate,oignon` pour durum/sandwich/tacos/assiette uniquement).
