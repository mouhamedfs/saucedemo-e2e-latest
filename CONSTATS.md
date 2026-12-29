# Défauts et écarts relevés sur SauceDemo

> Un constat n'entre que s'il a été reproduit par un vrai appel ou un vrai parcours, avec la réponse obtenue.
> Sa gravité est un avis, écrit comme tel. Un défaut couvert porte un `test.fail` ; une faille n'est jamais figée par un test.
> Un constat de droits ou de sécurité le dit dans « Domaine » ou « Gravité » (droits, sécurité, accès) : son `test.fail` tourne en `@pr`.

| # | Domaine | Constat (reproduit) | Gravité (avis) | Test | Pour le client |
|---|---|---|---|---|---|
| 1 | Tri, « problem_user » | Choisir « Name (Z to A) », « Price (low to high) » ou « Price (high to low) » ne change pas l'ordre | voulu par la démo | aucun : un seul défaut testé par profil (choix du client) | Avec le profil « problem_user », changer le tri ne change pas l’ordre des produits. |
| 2 | Panier, « problem_user » et « error_user » | « Add to cart » est sans effet pour Bolt T-Shirt, Fleece Jacket et Test.allTheThings() | voulu par la démo | aucun : un seul défaut testé par profil (choix du client) | Avec les profils « problem_user » et « error_user », trois produits ne peuvent pas être ajoutés au panier : Bolt T-Shirt, Fleece Jacket et Test.allTheThings(). |
| 3 | Panier, « problem_user » et « error_user » | Sur la liste des produits, « Remove » est sans effet ; il marche dans la page du panier | voulu par la démo | aucun : un seul défaut testé par profil (choix du client) | Avec les profils « problem_user » et « error_user », le bouton « Remove » de la liste ne retire pas le produit. Il marche dans la page du panier. |
| 4 | Commande, « problem_user » | Le nom de famille ne peut pas être saisi : « Error: Last Name is required », commande impossible | voulu par la démo | aucun : un seul défaut testé par profil (choix du client) | Avec le profil « problem_user », le nom de famille ne peut pas être saisi : la commande est impossible. |
| 5 | Commande, « error_user » | Le nom de famille reste vide, mais « Continue » l'accepte | voulu par la démo | aucun : un seul défaut testé par profil (choix du client) | Avec le profil « error_user », la commande continue sans nom de famille. |
| 6 | Commande, « error_user » | « Finish » ne termine pas la commande : la page reste sur le récapitulatif | voulu par la démo | aucun : un seul défaut testé par profil (choix du client) | Avec le profil « error_user », le bouton « Finish » ne termine pas la commande. |
| 7 | Liste, « visual_user » | L'image du Backpack est l'image d'erreur `sl-404` | voulu par la démo | aucun : un seul défaut testé par profil (choix du client) | Avec le profil « visual_user », la photo du sac à dos est remplacée par une image d’erreur. |
