---
name: doctest-ajouter-test
description: >
  Ajoute un test Playwright à la suite de ce dépôt, quelle qu'elle soit. Sur une suite livrée par le Setup
  Doctests, il suit ses règles (page objet par fichier, fixtures découpées, données dans data/, nettoyage,
  contrat de l'OpenAPI, défauts notés). Sur une autre suite, il lit d'abord le dépôt et écrit dans son style.
  Dans les deux cas : parcours et résultat attendu donnés par le client, preuve en 3 passages, le test
  rougit quand on retire son action. À utiliser pour écrire, ajouter ou étendre un test d'écran ou d'API.
---

# Ajouter un test à la suite du client

Lis `AGENTS.md` d'abord, s'il existe. Les règles de la section « Dans les deux cas » ne s'assouplissent jamais.

## 0. Quelle suite est-ce ?

Regarde le dépôt avant d'écrire quoi que ce soit. C'est une **suite livrée par le Setup** si les deux
éléments suivants existent : `data/schemas/` avec des fichiers `*.schema.json` (à côté de `data/*.json`),
et `fixtures/parcours/`. Alors les sections 1 à 4 s'appliquent telles quelles.

Sinon, c'est une **autre suite** : lis la section « Sur une autre suite » et ignore les sections 1 à 4. Si un seul des deux éléments existe,
traite la suite comme une autre suite et dis-le dans ta note.

## Suite livrée par le Setup (sections 1 à 4)

## 1. Choisir le type de test

- **API, contrat** si ce qu'on vérifie est une opération (un refus, un calcul, un droit d'accès) : c'est
  plus rapide et plus stable. Une opération qu'un parcours critique appelle : `tests/api/operations/<domaine>.api.spec.ts`.
  Une autre : `tests/api/<domaine>/` (cas nominaux, refus ou contrat strict). Tag `@op:` dans les deux cas.
- **API, parcours** pour un parcours critique joué sans écran, enchaîné comme l'écran le fait, avec le même
  résultat attendu que son test d'écran. Fichier `tests/api/parcours/<parcours>.api.spec.ts`.
- **Écran** seulement pour un parcours qu'un utilisateur fait vraiment de bout en bout. Fichier
  `tests/e2e/<parcours>.spec.ts`.
- **Tags** (règle 11 d'`AGENTS.md`) : exactement un tag « quand » par test, `@pr` (les plus critiques,
  chaque PR) ou `@regression` (le reste, chaque nuit) ; un nouveau test est `@regression` sauf décision de
  l'équipe, et un test qui attend plus de 30 s l'est toujours. Les deux tests d'un même parcours portent le
  même `@journey-<id>`.

## 2. Test d'écran

1. **Pars du code de la suite.** Pour chaque écran et chaque geste du parcours, cherche d'abord dans
   `pages/` (une page objet par écran ; celles que reçoivent les tests sont dans `fixtures/pages.ts`),
   `fixtures/` et les tests existants. Ce
   qui existe se réutilise tel quel : l'écran est déjà connu, inutile de l'explorer.
2. **Liste où le résultat doit se voir**, avant d'écrire : la fiche ou le détail, la liste, l'accueil ou
   le tableau de bord, l'écran d'un autre compte ou d'un autre rôle, après rechargement, par l'API. Garde
   les écrans que la phrase du parcours désigne (« ce compte voit le projet » : là où ce compte le voit),
   pas davantage.
3. **Explore seulement ce qui manque** : un écran ou un geste absent de `pages/`. Ouvre-le dans un
   navigateur (script Playwright jetable, ou `npx playwright codegen --target playwright-test <url>`) et
   note les éléments, leurs libellés et ce qui se passe. Si quelqu'un de l'équipe a enregistré le parcours
   avec codegen, chacune de ses vérifications devient un `expect` : tu peux en ajouter, jamais en retirer.
   Une valeur vraie seulement le jour de l'enregistrement (« la corbeille est vide ») ne se recopie pas :
   la fixture la rend sûre, ou elle devient un second test.
4. Pour chaque page traversée : sa page objet existe dans `pages/` ? Sinon crée `pages/<page>.page.ts`
   (une classe par fichier, qui hérite de `BasePage`) et sa fixture. Chaque élément fixe de la page est un
   champ `private readonly <nom>: Locator` déclaré en tête et assigné dans le constructeur (`public` si une
   spec le vérifie) ; un élément qui dépend d'une valeur est une méthode qui la reçoit. Une méthode par
   action de l'utilisateur, nommée par l'intention (`ajouterAuPanier()`), sélecteurs par rôle, libellé ou
   attribut de test.
5. Les données : les valeurs connues vont dans `data/<domaine>.json` (ajoute le champ au schéma
   `data/schemas/<domaine>.schema.json`, puis `npm run types` : le type vient du schéma), jamais dans la spec ni dans la page objet. La fixture du
   parcours (`fixtures/parcours/<id>.ts`) ou le terrain API (`fixtures/terrains-api/`) les lit par la fixture `data` (`import { test as base } from '../data'`), crée la donnée par l'API, et la
   supprime à la fin avec `supprimerOuSignaler`. La page objet reçoit les valeurs en paramètre ; un nom de
   champ se type par l'union des noms acceptés (`champ(nom: 'ville' | 'pays')`). Une ressource consommée
   que le test ne peut pas recréer se prend une par worker (`testInfo.parallelIndex`).
6. La valeur attendue vient de la donnée créée à l'étape 5 (nom, prix, statut connus), sinon du jeu de données ;
   jamais de la réponse réseau que la page affiche. Une lecture par l'API d'une donnée que le test n'a
   pas créée est un dernier recours, dit en commentaire. Un texte attendu de l'application (message
   d'erreur) va dans `data/textes.json`.
7. Vérifie là où le résultat se voit (étape 2), avec ces quatre règles :
   - **change d'écran par la navigation de l'application, sans recharger, puis recharge** : vérifie les
     deux. Le premier passage montre un affichage en retard, le second ce qui est enregistré ;
   - **une absence se vérifie sur une liste prouvée chargée** : une donnée témoin créée par la fixture est
     visible d'abord, puis la donnée attendue absente (`toHaveCount(0)`) ;
   - **un droit refusé que le parcours promet se vérifie aussi par l'API**, avec le compte concerné : un
     bouton caché ne prouve pas que le serveur refuse ;
   - **aucune vérification sous condition** lue pendant le test (`if (await …) await expect(…)`) : le
     test ne vérifierait pas toujours la même chose. Un attendu qui dépend de l'état du jour se rend sûr
     par la fixture, ou devient un second test.
8. Attends ce qui rend l'écran juste : la réponse réseau de l'action (filtrée sur un paramètre propre à
   cette action, et pour une écriture sur le champ qu'elle change : `r.request().postDataJSON()?.done === true`),
   la valeur chargée. Jamais `waitForTimeout`.
9. **Gabarit d'une étape qui écrit**, toujours le même : le geste ; `expect.poll` sur la ressource côté serveur,
   avec les champs attendus venus de la fixture ; l'écran, sans recharger ; le rechargement, puis le même écran.
   La spec n'importe que `fixtures/e2e` ou `fixtures/api` ; un nombre attendu vient de la fixture
   (`liste.length`). Relis ce gabarit à la main avant la PR : la vérification automatique utilisée pendant
   la construction de la suite est un outil de Doctests, qui n'est pas livré avec elle.

## 3. Test d'API

1. Trouve l'opération dans `openapi/` : méthode, chemin, statuts déclarés.
2. Écris le cas nominal et les refus attendus : sans session, mauvais rôle, donnée invalide, ressource
   absente ; et, si la route touche des données personnelles, l'accès par un autre client.
3. Chaque réponse passe par `expectContrat(reponse, { methode, chemin }, statut)`.
4. Tag `@op:<MÉTHODE>:<chemin>` sur le test ; si la suite a `scripts/couverture-api.ts` (couverture
   complète de l'OpenAPI), lance-le pour voir la couverture monter.

## 4. Défaut de l'application

Le test révèle un comportement faux ? Reproduis-le par un vrai appel, puis écris-le dans `CONSTATS.md`
(ce qui est attendu, ce qui arrive, la réponse obtenue). Le test décrit le **bon** comportement et porte
`test.fail(true, 'constat n° X')`. Une faille de sécurité n'est jamais figée par un test qui « réussit ».

## Sur une autre suite

Cette suite n'a pas été écrite par le Setup : elle a ses propres habitudes. Ton test doit y ressembler,
dans le style de la suite. Ce skill n’impose pas `data/*.json` et leurs schémas, `fixtures/parcours/`, les tags
`@pr` et `@regression` ni `supprimerOuSignaler` : n'en crée aucun, et si la suite en a l'équivalent, utilise le sien.

1. **Lis avant d'écrire.** Dans le dépôt, repère :
   - la structure des dossiers (où vivent les specs, les pages, les outils) et le nom des fichiers ;
   - les pages objet : une classe par page ou non, comment les éléments sont déclarés, comment sont nommées
     les actions ;
   - les fixtures : ce qu'elles fournissent (connexion, données, pages) et comment un test s'y branche ;
   - les appels à l’API : un client, des helpers, ou des appels directs ;
   - les tags et titres de test, et ce qu'ils déclenchent en CI ;
   - le nettoyage des données : qui crée, qui supprime, quand ;
   - la config Playwright (projets, reprises, délais, `baseURL`) ;
   - les scripts de types et de lint (`package.json`, config du linter) : ils fixent des règles à respecter.
   Prends comme modèle les deux ou trois tests les plus proches du parcours demandé.
2. **Écris dans ce style** : mêmes dossiers, mêmes noms, mêmes façons de choisir un élément, de préparer une
   donnée, de la nettoyer et d'attendre. Si la suite se contredit, suis le plus récent et le mieux relu,
   et dis lequel.
3. **Ne corrige pas la suite** : si tu vois un défaut de la suite (attente fixe, nettoyage absent), ne le
   répare pas dans ce test ; note-le, et ne le recopie pas dans le tien.
4. **Si le style ne permet pas une règle de la section « Dans les deux cas »** (par exemple aucun moyen de
   nettoyer une donnée), arrête-toi et dis lequel, ne contourne pas.
5. **Note ce que tu as lu et le style retenu** (cinq à dix lignes, dans la PR ou le message au client) : les
   dossiers et fichiers lus, les tests pris comme modèle, les choix faits, ce que tu n'as pas pu lire.

## Dans les deux cas

- **Le parcours et son résultat attendu viennent du client.** Ni le crawl de l'application, ni ta déduction,
  ni ce que l'écran affiche aujourd'hui ne les remplacent. Arrête-toi et demande si l'un des deux manque.
- **Jamais d’assertion affaiblie** pour faire passer un test. Un test que tu ne sais pas faire passer
  se pose en `test.fixme(true, 'raison')`.
- **Rien n'est écrit chez le client sans accord du client** : formulaire, compte, commande, PR, message. Un
  test qui crée des données le fait sur l'environnement de test prévu, jamais sur la production.
- **Un défaut de l’application trouvé en écrivant le test** : reproduis-le par un vrai appel, note-le pour le
  client (ce qui est attendu, ce qui arrive), et écris le test du **bon** comportement avec
  `test.fail(true, 'raison')`. Une faille de sécurité n'est jamais figée par un test qui « réussit » : signale-la.
- **Dis ce qui n’est pas vérifié** : ce que tu n'as pas lancé, pas lu, ou supposé.

### Preuve (règle Q6)

```bash
npx playwright test <fichier> --repeat-each=3 --retries=0
npx tsx scripts/donnees-restantes.ts   # seulement si ce script existe (absent d'une suite sans API)
```

**Le test rougit quand on retire son action** : commente le geste qui provoque le résultat attendu
(le clic, l'appel d'API), relance : il doit échouer sur la vérification, pas sur un plantage. Remets le
geste. Un test qui reste vert sans son action ne prouve rien : renforce-le ou ne le livre pas.

Attendu : 3 sur 3, aucune donnée restée (sur une autre suite : le contrôle de données restantes que la
suite a, sinon dis qu'il n'y en a pas). Sinon : cause trouvée et corrigée, ou `test.fixme(true, 'raison')`. Donne les
commandes et leur sortie, et dis ce qui n'a pas été vérifié.
