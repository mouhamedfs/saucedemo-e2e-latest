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
| `npx tsx scripts/donnees-restantes.ts` | les données de test restées dans l'application, doit rendre `Total : 0` (script écrit en passe 2) |

Les variables à remplir sont listées dans [`.env.example`](.env.example). `npx tsx` télécharge `tsx` au premier lancement.

## Structure du projet

```
tests/
  setup/            préparation de la session de chaque compte (lancée avant tout le reste)
  e2e/              un fichier par parcours critique, joué par l'écran
pages/              une page objet par écran traversé : ses éléments et ses gestes
fixtures/           ce que reçoit un test, prêt à l'emploi
  e2e.ts           les points d'entrée : un test importe l'un ou l'autre, rien d'autre
  pages.ts          toutes les pages objets
  roles.ts          les comptes : accès à l'API, vérifications côté serveur
  parcours/         les données préparées (puis rangées) de chaque parcours
outils/             le reste : appels HTTP, session, dates, double authentification…
data/               les jeux de données, un JSON par domaine, vérifié par son schéma (data/schemas/)
scripts/            données restées
```

Trois règles tiennent l'ensemble :

1. **Aucune donnée en dur.** Les titres, préfixes et libellés de l'interface viennent de `data/`. Les secrets
   viennent des variables d'environnement.
2. **Chaque test range ce qu'il crée**, même s'il échoue. Toutes les données de test portent le même préfixe.
3. **L'écran ne suffit pas.** Un test d'écran relit toujours le résultat dans l'application. Un message
   « c'est fait » à l'écran ne prouve pas que c'est enregistré.

## Comment un test est construit : un exemple suivi de bout en bout

Exemple : le parcours `connexion-profils` (`tests/e2e/connexion-profils.spec.ts`). *(À compléter en passe 2 avec le
premier parcours écrit : ses étapes, d'où vient chaque nom reçu, la page objet, la vérification côté serveur, le
rangement.)*

1. **Le test** déclare ce qu'il reçoit et déroule les étapes du parcours, chacune dans un `test.step` nommé.
2. **Chaque nom reçu vient d'une fixture** : `page`, les pages objets (`fixtures/pages.ts`), les comptes et les
   vérifications côté serveur (`fixtures/roles.ts`), les données préparées (`fixtures/parcours/connexion-profils.ts`, passe 2).
3. **La page objet cache les détails de l'écran** : le test ne voit jamais un sélecteur.
4. **La vérification lit le serveur**, et dit en clair ce qui manquait.
5. **La fixture du parcours range après le test**, même s'il a échoué.

**Écrire un nouveau parcours**, dans cet ordre :
1. les pages objets manquantes dans `pages/`, ajoutées à `fixtures/pages.ts` ;
2. les données dans `data/<domaine>.json` et leur schéma ;
3. une fixture dans `fixtures/parcours/<id>.ts` qui prépare et range, ajoutée à `fixtures/e2e.ts` ;
4. le test d'écran `tests/e2e/<id>.spec.ts`.

## Les parcours critiques

Ils viennent du client (fiche de cadrage).

| Parcours (`@journey-…`) | But | Résultat attendu | Écran |
|---|---|---|---|
| `connexion-profils` | Se connecter avec chaque profil et vérifier son comportement | standard_user arrive sur la page « Products » avec 6 produits ; locked_out_user reste sur la page de connexion avec « Epic sadface: Sorry, this user has been locked out. » ; les quatre autres profils arrivent sur « Products » et chacun montre son défaut connu. | `tests/e2e/connexion-profils.spec.ts` (passe 2) |
| `liste-produits` | Lister les produits avec leur nom, leur prix et un bouton utilisable | La liste montre exactement les 6 produits du catalogue, chacun avec son nom et son prix ; cliquer sur « Add to cart » change le bouton en « Remove » et le compteur du panier augmente de un. | `tests/e2e/liste-produits.spec.ts` (passe 2) |
| `tri-produits` | Trier les produits par nom et par prix | Pour « Name (A to Z) », « Name (Z to A) », « Price (low to high) » et « Price (high to low) », les 6 produits restent présents et sont dans l’ordre choisi. | `tests/e2e/tri-produits.spec.ts` (passe 2) |
| `achat-complet` | Acheter un produit, du panier à la confirmation | Le récapitulatif montre le produit choisi et son prix, puis la page finale affiche « Thank you for your order! » et « Your order has been dispatched, and will arrive just as fast as the pony can get there! ». | `tests/e2e/achat-complet.spec.ts` (passe 2) |
| `suppression-panier` | Supprimer un produit du panier | Le produit supprimé n’est plus dans le panier, l’autre y reste avec son prix, et le compteur du panier passe de 2 à 1. | `tests/e2e/suppression-panier.spec.ts` (passe 2) |

## Isolation des données

Chaque test crée ses propres données (un projet, ses tâches…, avec un nom unique), ne travaille que
dedans, puis les supprime, même s'il échoue. La base du client n'est **jamais vidée** : aucune remise à zéro, aucune
donnée de démo modifiée. `scripts/donnees-restantes.ts` (passe 2) vérifie après chaque passage qu'il ne reste rien.

**Limite** : tous les workers partagent le même compte de test. Une vue qui lit tout le compte (accueil, recherche,
listes) voit aussi les données des autres tests en cours : un test n'y vérifie que ses propres données, retrouvées
par leur nom unique, jamais un nombre total ni « la première ligne ». Un compte par worker lève cette limite
(`workerAccounts` de la fiche).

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
mêmes variables que `.env.example`. Aucune relance automatique d'un test qui échoue (`retries: 0`) : un test
instable se répare, ou part en `test.fixme` avec sa raison.

## Ce qu'il faut savoir sur l'application

*(Pièges trouvés en écrivant la suite, à compléter : limites de connexion, durée des sessions, données cachées
par l'interface, corbeille…)*
