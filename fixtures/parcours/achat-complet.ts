import { Produit, produitNomme } from '../../outils/catalogue';
import type { Donnees } from '../../outils/chargement-data';
import { test as base } from '../data';

type Commande = Donnees['commande'];
export type Achat = Pick<Commande, 'acheteur' | 'sousTotal' | 'taxe' | 'total'> & { produit: Produit; compteur: string };

export const test = base.extend<{ achat: Achat }>({
  achat: async ({ data }, use) => {
    const { acheteur, produit, sousTotal, taxe, total } = data.commande;
    await use({ acheteur, produit: produitNomme(data.catalogue.produits, produit), sousTotal, taxe, total, compteur: String([produit].length) });
  },
});
