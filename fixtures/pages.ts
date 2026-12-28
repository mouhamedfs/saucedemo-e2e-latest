import { ConfirmationPage } from '../pages/confirmation.page';
import { ConnexionPage } from '../pages/connexion.page';
import { InformationsPage } from '../pages/informations.page';
import { PanierPage } from '../pages/panier.page';
import { ProduitsPage } from '../pages/produits.page';
import { RecapitulatifPage } from '../pages/recapitulatif.page';
import { test as roles } from './roles';

/** Toutes les pages objets que reçoit un test d'écran, prêtes à l'emploi. Une entrée par page. */
type Pages = {
  connexion: ConnexionPage;
  produits: ProduitsPage;
  panier: PanierPage;
  informations: InformationsPage;
  recapitulatif: RecapitulatifPage;
  confirmation: ConfirmationPage;
};

export const test = roles.extend<Pages>({
  connexion: async ({ page }, use) => use(new ConnexionPage(page)),
  produits: async ({ page }, use) => use(new ProduitsPage(page)),
  panier: async ({ page }, use) => use(new PanierPage(page)),
  informations: async ({ page }, use) => use(new InformationsPage(page)),
  recapitulatif: async ({ page }, use) => use(new RecapitulatifPage(page)),
  confirmation: async ({ page }, use) => use(new ConfirmationPage(page)),
});
