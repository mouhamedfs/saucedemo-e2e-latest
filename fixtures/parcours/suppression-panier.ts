import { Produit, produitNomme } from '../../outils/catalogue';
import { test as base } from '../data';

export type Suppression = { retire: Produit; garde: Produit; compteurAvant: string; compteurApres: string };

export const test = base.extend<{ suppression: Suppression }>({
  suppression: async ({ data }, use) => {
    const retire = produitNomme(data.catalogue.produits, data.commande.produitRetire);
    const garde = produitNomme(data.catalogue.produits, data.commande.produitGarde);
    await use({ retire, garde, compteurAvant: String([retire, garde].length), compteurApres: String([garde].length) });
  },
});
