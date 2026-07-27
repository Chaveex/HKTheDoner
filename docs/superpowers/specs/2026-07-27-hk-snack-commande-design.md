# HK Snack — Site vitrine + commande en ligne — Design

Date: 2026-07-27

## Contexte

HK Snack by Hakan, kebab/snack à Audun-le-Roman (54560). Objectif: site vitrine + commande en ligne pour laisser les clients configurer leur sandwich/burger/tacos (viande, pain, sauces, légumes, fromage, extras) sans passer par le téléphone. Budget très limité, stack 100% gratuite, mise en place rapide. Spec complète source: `CLAUDE_README.md` à la racine du projet.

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

### Feuille `produits`
Formules de base : Kebab, Tacos, Burger, Panini, Assiette, Boisson.

| colonne | rôle |
|---|---|
| id | identifiant technique |
| nom_affiche | nom vu par le client |
| prix | prix de base (placeholder ~6-9€, à ajuster par le commerçant) |
| disponible | oui/non |
| categorie | sandwich / boisson / assiette |

### Feuille `supplements` (catégories étendues par rapport au README de base, pour coller à la vraie carte)

| categorie | exemples | comportement configurateur |
|---|---|---|
| pain | galette kebab, tacos, brioché burger, panini | choix unique, généralement inclus (prix 0) |
| viande | poulet, kebab bœuf/veau/dinde, merguez, steak haché, cordon bleu, nuggets | choix unique, certaines +prix (ex: cordon bleu) |
| sauce | blanche, algérienne, samouraï, harissa, bbq, ketchup, mayo, fromagère | choix multiple, gratuit |
| legume | salade, tomate, oignons, oignons crispy, cornichons, chou | choix multiple, gratuit |
| fromage | râpé, fondu, cheddar tranche | choix multiple, généralement gratuit sauf mention extra |
| extra | bacon, œuf | choix multiple, +prix |
| accompagnement | frites, riz | ajout séparé (option assiette ou article panier distinct) |

Colonnes : nom, prix, categorie (comme README, catégorie étendue avec les 4 valeurs supplémentaires ci-dessus).

Données de seed au livrable : placeholders basés sur la vraie liste d'ingrédients donnée par le commerçant (pas de noms fictifs), prix approximatifs à corriger dans Google Sheets avant mise en ligne réelle.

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
- `/menu` — liste des produits disponibles, chaque carte ouvre un configurateur (radio pain, radio viande, checkboxes sauce/legume/fromage/extra), prix total live.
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
5. Seed de données placeholder basé sur la vraie liste d'ingrédients fournie, prix approximatifs à ajuster.
6. Instructions de déploiement Vercel + connexion du domaine hksnack.fr (non configurés à ce jour).

## Hors scope (explicitement exclu)

- Vrai système de paiement en ligne intégré.
- Vraie base de données (Postgres/Mongo).
- Connexion à la caisse enregistreuse physique.
- Interface admin custom (Google Sheets sert d'interface admin).
- Suite de tests automatisés lourde.
- Notification tablette temps réel Firebase (V2 future, non développée maintenant, mais l'architecture ne doit pas en bloquer l'ajout).
