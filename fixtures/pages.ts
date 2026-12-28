import { test as roles } from './roles';

/**
 * Toutes les pages objets que reçoit un test d'écran, prêtes à l'emploi (passe 2). Une entrée par page :
 *   projetListe: async ({ page }, use) => use(new ProjetListePage(page, …)),
 * Les libellés de l'interface viennent de data/textes.json, jamais du code.
 */
type Pages = Record<string, never>;

export const test = roles.extend<Pages>({});
