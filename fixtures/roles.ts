import { test as base } from '@playwright/test';

/**
 * Les comptes (standard, locked-out, problem, performance-glitch, error, visual) : un contexte HTTP par rôle, écrit en passe 2 avec
 * outils/http.ts, et les vérifications côté serveur. C'est aussi la fixture que le banc de preuve modifie
 * (--patch-import) : elle importe `test` de @playwright/test, et toutes les autres fixtures partent d'elle.
 */
export const test = base;
export { expect } from '@playwright/test';
