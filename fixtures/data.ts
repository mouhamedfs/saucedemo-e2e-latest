import { chargerTout, type Donnees } from '../outils/chargement-data';
import { test as roles } from './roles';

/**
 * Fixture `data` : le seul accès des tests et des fixtures aux jeux de données (`data.<domaine>`, un par fichier de
 * data/). Types générés depuis les schémas (`npm run types`), valeurs en lecture seule. Une fixture de parcours part de
 * celle-ci : `import { test as base } from '../data'`, puis `base.extend<…>({ commande: async ({ data }, use) => … })`.
 */
export const test = roles.extend<{ data: Donnees }>({
  data: async ({}, use) => use(chargerTout()),
});
