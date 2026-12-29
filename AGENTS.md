# Suite Playwright — consignes pour les agents

Cette suite a été livrée par un Setup Doctests. Ces règles valent pour tout test ajouté ensuite, par une
personne ou par un agent (Claude Code, Cursor, Copilot, Codex). Pour écrire un test : skill
`.claude/skills/doctest-ajouter-test/`.

1. **Un test vérifie un vrai résultat de l'action** : ce qui apparaît ou change parce que l'action a eu
   lieu (une ligne dans la liste, un total, un statut, une réponse de l'API). Un titre de page ou une
   adresse seule ne suffisent pas. Si on retire l'action, le test doit rougir sur son `expect`. **La
   valeur attendue ne vient jamais de la réponse que la page affiche** : elle vient d'une donnée créée par
   le test (le mieux), sinon de `data/`. Une lecture par l'API d'une donnée que le test n'a pas créée est
   un dernier recours (« oracle partagé ») : un bug du serveur fausse la page et l'attendu ensemble ; dis-le
   en commentaire dans le test. Une action confirmée à l'écran se vérifie dans la ressource créée, et la
   ressource doit être nouvelle (son identifiant, ou un compte qui augmente de un).
2. **Jamais d'assertion affaiblie pour faire passer un test.** Un test qu'on ne sait pas rendre fiable part
   en `test.fixme(true, 'raison')`.
3. **Aucun retry, aucun délai fixe** (`waitForTimeout`). On attend ce qui rend l'écran juste. La suite
   tourne en parallèle : des erreurs qui n'apparaissent qu'à plusieurs tests simultanés sont un défaut de
   l'application, à reproduire dans son propre test (`test.fail`) et à écrire dans `CONSTATS.md`. Pas de
   `workers: 1` sans décision de l'équipe ; si elle la prend, en global dans `playwright.config.ts`, constat
   cité en commentaire, jamais sur un seul projet ni par `--workers` dans la CI.
4. **Une page objet par fichier** dans `pages/`, pour les pages réellement traversées, qui hérite de
   `BasePage` (`pages/base.page.ts`) : chaque élément fixe est un champ `private readonly <nom>: Locator`
   déclaré en tête et assigné dans le constructeur (`public readonly` si une spec le vérifie) ; un élément
   qui dépend d'une valeur est une méthode qui la reçoit. **Trois
   couches** : `pages/` (ce que l'on voit), `fixtures/` (ce que reçoit un test : `roles.ts`, `pages.ts`,
   `parcours/<id>.ts`, et `terrains-api/<domaine>.ts` si la suite a des tests API par domaine, assemblées
   par `mergeTests` dans `fixtures/e2e.ts` et
   `fixtures/api.ts`) et `outils/` (le reste). Les tests importent ces deux points d'entrée seulement (types
   compris : ce dont un test a besoin se réexporte par la fixture), et écrivent chaque étape dans un `test.step`
   nommé. Une étape qui écrit suit toujours le même gabarit : le geste, `expect.poll` sur la ressource côté
   serveur, l'écran, puis le rechargement et le même écran. Un nombre attendu (`toHaveCount`) vient de la
   fixture, jamais d'un chiffre écrit dans le test. Une spec ne navigue pas elle-même : `page.goto` est une
   méthode de page (`ouvrir()`), comme les sélecteurs. Le README de la suite explique tout cela, avec un
   parcours suivi de bout en bout.
5. **Aucune donnée en dur** dans un test, une page objet ou une fixture : les valeurs sont dans `data/`
   (un JSON par domaine, un schéma par fichier), lues par la fixture `data` (`data.<domaine>`, dans
   `fixtures/data.ts`), en lecture seule : pour trier, on copie. Le type d'une donnée vient de son schéma, jamais
   écrit à la main : après un changement dans `data/schemas/`, `npm run types`, puis `data/types/` se commite avec.
   `npm run typecheck` passe avant toute PR (la CI le lance). Une page objet reçoit les valeurs en paramètre. Jamais de secret dans un JSON.
6. **Chaque test crée ses données par l'API et les supprime**, suppression vérifiée
   (`supprimerOuSignaler`). Aucun identifiant en dur, aucune dépendance entre tests. Une ressource que le
   test consomme sans pouvoir la recréer (stock, quota, créneau…) se prend une par worker
   (`testInfo.parallelIndex`) et se vérifie avant usage, jamais « la première disponible » pour tous. Une
   donnée créée se retrouve par son identifiant, un filtre, ou en lisant toutes les pages : jamais dans la
   première page d'une liste, qui grossit avec le temps. Une seule aide de `outils/` lit les listes, page
   après page.
7. **Tests API** : chaque réponse passe par `expectContrat` (schéma de `openapi/`). Un test API par domaine
   porte le tag `@op:<MÉTHODE>:<chemin>` des opérations qu'il couvre ; un parcours joué par l'API porte
   `@journey-<id>` et appelle les mêmes routes que l'écran. Un écart avec l'OpenAPI est un constat, pas
   une raison de retirer le contrôle : il se tolère à un pointeur JSON complet (`/bucket/created_by`), jamais
   par un nom de champ. Un pointeur par forme de réponse : la même ressource seule, dans une liste ou
   enveloppée a un chemin différent (exemples : `/reactions`, `/items/*/reactions`, `/task/reactions`).
8. **Défauts de l'application** trouvés en écrivant un test : dans `CONSTATS.md`, reproduits, avec la
   réponse obtenue. Un défaut couvert porte un `test.fail` qui décrit le bon comportement. Une faille de
   sécurité n'est jamais figée par un test qui « réussit » ; son `test.fail` est `@pr`, pour que chaque PR
   joue la sentinelle.
9. **Aucun secret** dans un fichier suivi par Git : les mots de passe sont dans `.env` (ignoré) et dans
   les secrets de la CI.
10. **Preuve avant de dire « fini »** : le test passe 3 fois sur 3 sans retry, et l'on donne la commande et
   sa sortie.
11. **Tags** : chaque test porte exactement un tag « quand » : `@pr` pour les plus critiques (lancés
   sur chaque PR, dans le budget de temps de la PR), `@regression` pour tout le reste (lancés chaque
   nuit). `@critique`, `@journey-<id>` et `@bug-<référence>` disent pourquoi le test existe, `@op:` ce
   qu'il couvre. Un test sans tag « quand » ne tourne nulle part : c'est une erreur. Un nouveau test est
   `@regression`, sauf décision de l'équipe. Un test qui attend plus de 30 s (tâche de fond) est
   `@regression`. La CI et les scripts qu'elle appelle ne choisissent que par `@pr` et `@regression`.
12. **Un parcours critique se joue deux fois** : à l'écran (`tests/e2e/`) et par l'API
   (`tests/api/parcours/`), avec le même résultat attendu et le même `@journey-<id>`. Chaque opération de l'API qu'il
   appelle a aussi son test à elle (`tests/api/operations/`, tag `@op:`) : réponse attendue, refus, sans session, autre
   client. Autour des ressources
   d'un parcours, `tests/api/voisinage/` vérifie le reste : sans session, autre compte, créations simultanées,
   contrat des listes ; une ressource nouvelle d'un parcours y ajoute ses lignes. Un parcours qui choisit une donnée
   existante en la tapant a sa variante : la valeur saisie d'un coup, puis Entrée ; l'existante est choisie, et
   côté serveur aucun doublon n'est créé (`tests/e2e/variantes/`). Le geste est celui d'un collage : `fill`, une
   touche relâchée (`press('End')`), la suggestion attendue, puis Entrée. Les tests de
   contrat par domaine, quand la suite couvre toute l'OpenAPI (sur demande), sont rangés dans
   `tests/api/<domaine>/` (`operations.ts`, cas nominaux, refus, contrat strict). Un service sans OpenAPI n'a
   jamais de contrat inventé ; un service tiers (paiement) ne se teste qu'en mode test, jamais pour de vrai.
13. **Serveur d'abord** : juste après chaque action qui écrit, le test lit la ressource par l'API avec les
   valeurs attendues (`expect.poll`), puis seulement l'écran. **Le résultat se vérifie là où il se voit** : sur chaque écran que la phrase du parcours désigne
   (fiche, liste, accueil, écran d'un autre compte), sans recharger puis après rechargement. Une absence
   se vérifie sur une liste prouvée chargée (une donnée témoin visible d'abord). Un droit refusé se vérifie
   aussi par l'API avec le compte concerné. Aucune vérification sous condition lue pendant le test : un
   test vérifie toujours la même chose.

## Propre à cette suite

L'application SauceDemo **n'a pas d'API** (confirmé par le client) : la session et le panier vivent dans le navigateur.

- Les dossiers et outils d'API cités plus haut (`openapi/`, `tests/api/`, `fixtures/api.ts`, `terrains-api/`,
  `scripts/donnees-restantes.ts`) n'existent pas ici. Les règles 6, 7, 12 et 13 s'appliquent à l'écran seul.
- Rien à créer ni à ranger : chaque test part d'un navigateur neuf. Un nouveau test qui change le panier vérifie l'écran,
  puis recharge la page et vérifie encore (modèle : `tests/e2e/suppression-panier.spec.ts`).
- Si l'application reçoit un jour une API, ces règles s'appliquent en entier.
