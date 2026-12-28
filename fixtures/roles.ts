import { test as base } from '@playwright/test';
import { comptes } from '../outils/env';

/** Télémétrie d'un tiers : bloquée, elle ne fait pas partie de l'application testée. */
const TELEMETRIE = /^https:\/\/[^/]*backtrace\.io\//;

/**
 * Les comptes de démonstration et le contexte du navigateur. L'application n'a pas d'API : session et panier vivent
 * dans le navigateur, donc un contexte neuf par test suffit à isoler les données, et rien n'est à ranger.
 * C'est aussi la fixture que le banc de preuve modifie (--patch-import) : elle importe `test` de @playwright/test.
 */
export const test = base.extend<{ comptes: typeof comptes }>({
  context: async ({ context }, use) => {
    await context.route(TELEMETRIE, (route) => route.abort());
    await use(context);
  },
  comptes: async ({}, use) => use(comptes),
});
export { expect } from '@playwright/test';
