# Prompt pour Claude Code — Site de commande en ligne HK Snack

## Contexte du projet

Créer un site web vitrine + commande en ligne pour **HK Snack by Hakan**, un kebab/snack situé à Audun-le-Roman (54560). Le site doit permettre aux clients de configurer leur sandwich en ligne (sandwich, sauces, suppléments/retraits d'ingrédients) pour réduire le temps passé au téléphone à gérer les hésitations des clients.

**Contraintes : budget très limité, stack 100% gratuite, mise en place rapide.**

## Identité visuelle (à respecter strictement)

- **Nom** : HK Snack — Kebab by Hakan
- **Logo** : monogramme "HK" stylisé en blanc et orange, avec "Snack" écrit en blanc à côté et "by Hakan" en orange dessous. Le mot "Kebab" apparaît en petit en orange sous le K.
- **Palette** : fond noir profond (#000000 / #0a0a0a), orange vif comme couleur d'accent (#F5821F ou proche — à extraire précisément du logo fourni), blanc pour le texte principal.
- **Style graphique** : moderne, contrasté, un peu urbain/street-food, avec des touches de peinture/éclaboussures orange en arrière-plan comme sur le flyer.
- **Coordonnées à intégrer dans le footer et une page contact** :
  - Téléphone : 07 66 50 83 83
  - Adresse : 71 Rue Lucien Michel, 54560 Audun-le-Roman
  - Site : www.hksnack.fr

Je fournis en pièce jointe la photo du flyer du restaurant (logo, couleurs, exemples de plats : lahmacun, sandwich poulet galette, burger) — utilise-la comme référence de direction artistique, ne pas la reproduire telle quelle mais s'en inspirer pour le thème du site (couleurs, ambiance, typographie sans-serif arrondie moderne proche de celle du logo).

## Stack technique

- **Frontend** : Next.js (App Router) + React + Tailwind CSS
- **Hébergement cible** : Vercel (gratuit)
- **Base de données** : Google Sheets utilisé comme base de données légère via l'API Google Sheets (ou service type Sheet.best), avec 3 feuilles :
  1. `produits` : id, nom_affiche, prix, disponible (oui/non), categorie (sandwich/boisson/assiette)
  2. `supplements` : nom, prix, categorie (sauce/legume/extra)
  3. `commandes` : date_heure, detail_commande (JSON ou texte), prix_total, telephone_client, statut (en attente/confirmée/récupérée)
- **Notification de commande (MVP)** : à la validation d'une commande, génération d'un lien `wa.me` pré-rempli avec le récapitulatif de la commande, envoyé/ouvert vers le WhatsApp du commerçant. Prévoir une architecture modulaire pour pouvoir remplacer cette étape plus tard par une interface tablette temps réel (Firebase), sans tout refaire.
- Pas de vrai backend/serveur à gérer pour la V1 : tout passe par des Server Actions Next.js qui lisent/écrivent dans le Google Sheet.

## Fonctionnalités à développer

### 1. Page d'accueil / vitrine
- Header avec logo HK Snack, navigation (Menu, Commander, Contact)
- Section héro avec accroche + CTA "Commander en ligne"
- Présentation rapide du concept, photos des produits phares (façon flyer)
- Footer avec coordonnées (téléphone, adresse, réseaux sociaux si fournis plus tard)

### 2. Page Menu / Commande
- Liste des produits récupérés dynamiquement depuis la feuille `produits` (uniquement ceux marqués disponibles)
- Pour chaque sandwich/assiette : un configurateur permettant de :
  - choisir la sauce (liste depuis `supplements`, catégorie "sauce")
  - ajouter/retirer des ingrédients (catégorie "legume", "extra")
  - voir le prix total se mettre à jour en direct
- Panier simple (plusieurs articles), récapitulatif avant validation
- Formulaire final : nom, numéro de téléphone (obligatoire), heure de retrait souhaitée
- Bouton "Valider ma commande" → génère le message récapitulatif et redirige vers WhatsApp du commerçant (numéro 07 66 50 83 83) + enregistre la commande dans la feuille `commandes`

### 3. Anti "commandes fantômes"
- Numéro de téléphone obligatoire à la commande
- Message clair affiché : "Toute commande non récupérée sous 20 minutes après l'heure indiquée pourra être annulée"
- Prévoir un emplacement pour ajouter plus tard une caution symbolique (lien Lydia/Stripe) sans bloquer la V1

### 4. Interface "admin" simplifiée
- Pas d'interface admin custom à coder : le commerçant gère tout directement dans Google Sheets (prix, disponibilité, suppléments) avec son compte Gmail
- Documenter dans un fichier README comment il doit s'y prendre (langage simple, pas technique)

### 5. Responsive & performance
- Mobile-first (la majorité des clients commanderont depuis leur téléphone)
- Chargement rapide, pas de dépendances lourdes inutiles

## Livrables attendus de Claude Code
1. Projet Next.js fonctionnel avec la structure ci-dessus
2. Connexion au Google Sheet (avec instructions claires pour configurer les credentials/API key)
3. README simple à destination du commerçant expliquant comment modifier ses prix et produits
4. Un fichier `.env.example` pour les clés nécessaires (Google Sheets API, numéro WhatsApp)

## Ce qu'il ne faut PAS faire
- Pas de vrai système de paiement en ligne intégré pour l'instant (V2 seulement)
- Pas de vraie base de données (Postgres/Mongo) — Google Sheets suffit pour le volume attendu
- Pas de connexion à la caisse enregistreuse (hors scope, se fait manuellement comme pour Uber Eats/Deliveroo)
