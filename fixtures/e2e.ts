import { mergeTests } from '@playwright/test';
import { test as data } from './data';
import { test as pages } from './pages';
import { test as achatComplet } from './parcours/achat-complet';
import { test as suppressionPanier } from './parcours/suppression-panier';
import { test as triProduits } from './parcours/tri-produits';

/**
 * Point d'entrée des tests d'écran : `import { test, expect } from '../../fixtures/e2e'`.
 * Un test y reçoit les pages objets (pages.ts), les comptes (roles.ts), les jeux de données (data.ts) et les valeurs
 * attendues de chaque parcours (parcours/<id>.ts). Une spec importe ce point d'entrée seulement, rien d'autre.
 */
export const test = mergeTests(pages, data, triProduits, achatComplet, suppressionPanier);
export { expect } from '@playwright/test';
