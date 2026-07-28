# Guide HK Snack — gérer ton menu

Ton menu et tes prix sont dans un Google Sheet (comme un fichier Excel), pas besoin de toucher au code.

## Changer un prix

1. Ouvre le Google Sheet (lien donné par le développeur).
2. Va dans l'onglet "produits".
3. Trouve la ligne du plat, change la colonne "prix".
4. Le site se met à jour tout seul dans la minute qui suit (pas besoin de rien redémarrer).

## Retirer un plat de la vente (rupture de stock)

1. Onglet "produits", trouve la ligne du plat.
2. Colonne "disponible" : mets "non" au lieu de "oui".
3. Le plat disparaît du site en moins d'une minute. Remets "oui" quand il revient en stock.

## Ajouter une sauce ou un supplément

1. Onglet "supplements".
2. Ajoute une nouvelle ligne : nom (ex: "Sauce Poivre"), prix (0 si gratuit), categorie (sauce / legume / fromage / extra).
3. Elle apparaît automatiquement dans le configurateur de tous les plats concernés.

**Note sur la catégorie « menu »:** Tu verras peut-être des lignes avec la catégorie "menu" (ex: "Menu (+frites+boisson)"). C'est pour les combos ou suppléments à la carte qui sont liés à des plats spécifiques. N'en ajoute pas toi-même — signale au développeur si tu veux créer un nouveau combo.

## Attention en éditant

- Ne renomme pas "salade", "tomate", "oignon" dans l'onglet "supplements" sans le signaler au développeur — ce sont les ingrédients pré-cochés par défaut sur les kebabs/tacos/sandwichs/assiettes, et ils doivent avoir exactement le même nom dans la colonne "ingredients_defaut" de l'onglet "produits".
- Ne supprime pas la ligne d'en-tête (ligne 1) de chaque onglet.

## Suivre les commandes

Onglet "commandes" : chaque commande validée par un client y ajoute une ligne (date, détail, prix, téléphone, statut). Tu peux marquer une commande "récupérée" ou "annulée" en changeant la colonne "statut" — c'est juste pour ton suivi, ça n'affecte pas le site.

## Numéro WhatsApp de réception des commandes

Configuré par le développeur (variable `WHATSAPP_NUMERO_COMMERCANT`). Préviens-le si ce numéro doit changer.
