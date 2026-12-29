# Suite Playwright de SauceDemo

## En bref

- **5 parcours critiques**, choisis par le client, joués par l'écran (`tests/e2e/`).
- **Trois couches** : `pages/` (ce que l'on voit à l'écran), `fixtures/` (ce que reçoit un test), `outils/`
  (le reste). Un test ne contient que les étapes du parcours et ses vérifications.
- **Les défauts de l'application** trouvés en écrivant la suite sont dans [`CONSTATS.md`](CONSTATS.md).

## Lancer en local

```bash
npm ci
npx playwright install chromium
cp .env.example .env   # puis remplir les valeurs (jamais dans Git)
npx playwright test
```

| Commande | Ce qu'elle lance |
|---|---|
| `npx playwright test` | toute la suite |
| `npx playwright test --project=e2e` | les tests d'écran |
| `npx playwright test --grep @pr` | les tests de chaque PR |
| `npx playwright test --grep @journey-connexion-profils` | un parcours seul |
| `npx playwright show-report` | le rapport du dernier passage |
| `npm run types` | réécrit les types des jeux de données (`data/types/`) depuis leurs schémas |
| `npm run typecheck` | vérifie les types de toute la suite, et que `data/types/` est à jour (la CI le lance avant les tests) |
| `npm run allure` | le rapport Allure du dernier passage (demande Java) |

Les variables à remplir sont listées dans [`.env.example`](.env.example).

## Structure du projet

```
tests/
  setup/            préparation de la session du compte standard (lancée avant tout le reste)
  e2e/              un fichier par parcours critique, joué par l'écran
pages/              une page objet par écran traversé : ses éléments et ses gestes
fixtures/           ce que reçoit un test, prêt à l'emploi
  e2e.ts            le point d'entrée : un test importe ce fichier, rien d'autre
  pages.ts          toutes les pages objets
  roles.ts          les comptes, et le blocage de la télémétrie
  data.ts           les jeux de données (`data.<domaine>`), en lecture seule
  parcours/         les valeurs attendues de chaque parcours
outils/             le reste : variables d’environnement, chargement des jeux de données
data/               les jeux de données, un JSON par domaine, vérifié par son schéma (data/schemas/), dont vient son type (data/types/)
scripts/            types des jeux de données
```

Trois règles tiennent l'ensemble :

1. **Aucune donnée en dur.** Les titres, préfixes et libellés de l'interface viennent de `data/`. Les secrets
   viennent des variables d'environnement.
2. **Chaque test part d'un navigateur neuf.** Le panier et la session y vivent : rien n'est à ranger.
3. **La valeur attendue vient de `data/`**, jamais de ce que la page affiche.

## Comment un test est construit : un exemple suivi de bout en bout

Exemple : le parcours `suppression-panier` (`tests/e2e/suppression-panier.spec.ts`).

1. **Le test** reçoit `produits`, `panier` et `suppression`, et déroule ses étapes, chacune dans un `test.step` nommé.
2. **Chaque nom reçu vient d'une fixture** : les pages objets (`fixtures/pages.ts`) et les valeurs attendues
   (`fixtures/parcours/suppression-panier.ts`), lues dans `data/commande.json` et `data/catalogue.json`.
3. **La page objet cache les détails de l'écran** : le test ne voit jamais un sélecteur.
4. **La vérification** : le produit retiré a disparu, l'autre reste avec son prix, le compteur passe de 2 à 1, et tout
   reste juste après un rechargement.

**Écrire un nouveau parcours**, dans cet ordre :
1. les pages objets manquantes dans `pages/`, ajoutées à `fixtures/pages.ts` ;
2. les données dans `data/<domaine>.json` et leur schéma, puis `npm run types` ;
3. une fixture dans `fixtures/parcours/<id>.ts` qui donne les valeurs attendues, ajoutée à `fixtures/e2e.ts` ;
4. le test d'écran `tests/e2e/<id>.spec.ts`.

## Les parcours critiques

Ils viennent du client (fiche de cadrage).

| Parcours (`@journey-…`) | But | Résultat attendu | Écran |
|---|---|---|---|
| `connexion-profils` | Se connecter avec chaque profil et vérifier son comportement | standard_user arrive sur la page « Products » avec 6 produits ; locked_out_user reste sur la page de connexion avec « Epic sadface: Sorry, this user has been locked out. » ; les quatre autres profils arrivent sur « Products » et chacun montre son défaut connu. | `tests/e2e/connexion-profils.spec.ts` |
| `liste-produits` | Lister les produits avec leur nom, leur prix et un bouton utilisable | La liste montre exactement les 6 produits du catalogue, chacun avec son nom et son prix ; cliquer sur « Add to cart » change le bouton en « Remove » et le compteur du panier augmente de un. | `tests/e2e/liste-produits.spec.ts` |
| `tri-produits` | Trier les produits par nom et par prix | Pour « Name (A to Z) », « Name (Z to A) », « Price (low to high) » et « Price (high to low) », les 6 produits restent présents et sont dans l’ordre choisi. | `tests/e2e/tri-produits.spec.ts` |
| `achat-complet` | Acheter un produit, du panier à la confirmation | Le récapitulatif montre le produit choisi et son prix, puis la page finale affiche « Thank you for your order! » et « Your order has been dispatched, and will arrive just as fast as the pony can get there! ». | `tests/e2e/achat-complet.spec.ts` |
| `suppression-panier` | Supprimer un produit du panier | Le produit supprimé n’est plus dans le panier, l’autre y reste avec son prix, et le compteur du panier passe de 2 à 1. | `tests/e2e/suppression-panier.spec.ts` |

Les tests vérifient un peu plus que ces phrases : la description et l'image de chaque produit, et le sous-total, la taxe et
le total de la commande.

## Isolation des données

L'application n'a pas d'API : la session (un cookie) et le panier vivent dans le navigateur. Chaque test ouvre un
navigateur neuf, donc deux tests en parallèle ne se voient jamais, même avec le même compte, et rien ne reste après eux.

## Les tags

| Tag | Sens | Quand ça tourne |
|---|---|---|
| `@pr` | test de chaque PR : les parcours critiques | à chaque PR, et chaque nuit |
| `@regression` | tout le reste | chaque nuit |
| `@critique` | un parcours critique du client | avec `@pr` |
| `@journey-<id>` | le parcours auquel le test appartient | pour lancer un parcours seul (`--grep`) |
| `@bug-constat-<n>` | le test garde visible le constat n de `CONSTATS.md` | avec son tag `@pr` ou `@regression` |

Chaque test porte exactement un tag `@pr` ou `@regression`. Les tags d'un `test.describe` valent pour tous ses
tests. Les tags s'écrivent en clair dans le fichier, pour se lire sans lancer la suite.

## La CI

La CI choisie (`github-actions`) lance `@pr` sur chaque PR, et `@pr` et `@regression` chaque nuit. Les secrets à déclarer sont les
mêmes variables que `.env.example`. Avant les tests, elle vérifie les types (`npm run typecheck`). Aucune relance automatique d'un test qui échoue (`retries: 0`) : un test
instable se répare, ou part en `test.fixme` avec sa raison. Aucun test n'est encore `@regression` : la nuit rejoue donc
les mêmes tests que les PR. Une PR venue d'un fork ne reçoit pas les secrets : sa CI échoue.

**Les rapports publiés par la CI contiennent le mot de passe saisi.** C'est sans gravité ici, car SauceDemo l'affiche sur sa
page de connexion. Avec un vrai mot de passe, il ne faudrait pas les publier.

## Ce qu'il faut savoir sur l'application

- **La session dure 10 minutes.** Le projet `setup` la réutilise s'il lui reste plus de 5 minutes, sinon il se reconnecte.
- **Les profils défectueux le sont exprès.** Leurs tests vérifient le défaut connu : ils échouent s'il disparaît.
- **Les prix de `visual_user` sont tirés au hasard** à chaque chargement : le test vérifie qu'ils diffèrent du
  catalogue, jamais une valeur. Un seul peut coïncider, par hasard.
- **`performance_glitch_user`** : la liste doit mettre plus de 4 s et moins de 15 s (`data/profils.json`).
- **L'ordre d'arrivée est déjà « Name (A to Z) »** : ce tri se vérifie après un autre.
- **Deux produits coûtent $15.99** : pour un tri par prix, seule la suite des prix est imposée.

## Défauts vus et non testés

Le client a choisi de vérifier **un seul défaut par profil**. Les autres défauts vus sont dans [`CONSTATS.md`](CONSTATS.md),
et aucun test ne les surveille.

## Ajouter un test

Les règles sont dans [`AGENTS.md`](AGENTS.md), et la méthode dans
[`.claude/skills/doctest-ajouter-test/`](.claude/skills/doctest-ajouter-test/SKILL.md). Elles valent pour une personne comme
pour un agent.
