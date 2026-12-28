import { mergeTests } from '@playwright/test';
import { test as pages } from './pages';

/**
 * Point d'entrée des tests d'écran : `import { test, expect } from '../../fixtures/e2e'`.
 * Un test y reçoit les pages objets (pages.ts), les comptes (roles.ts) et les données préparées de chaque
 * parcours (parcours/<id>.ts, ajoutées ici avec mergeTests). Une spec importe ce point d'entrée seulement, rien
 * d'autre (`pnpm onboarding lint`, règle `import-hors-fixture`) : une valeur attendue (échéance, libellé,
 * nombre de lignes) est un champ de la fixture du parcours, calculé une fois à partir de data/.
 */
export const test = mergeTests(pages);
export { expect } from '@playwright/test';
