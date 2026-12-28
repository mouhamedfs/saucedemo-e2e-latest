import { test as base } from '@playwright/test';
import { chargerData } from '../../outils/chargement-data';
import { Produit, produitNomme } from '../data';

export type Suppression = { retire: Produit; garde: Produit; compteurAvant: string; compteurApres: string };

export const test = base.extend<{ suppression: Suppression }>({
  suppression: async ({}, use) => {
    const d = chargerData<{ produitRetire: string; produitGarde: string }>('commande');
    const retire = produitNomme(d.produitRetire);
    const garde = produitNomme(d.produitGarde);
    await use({ retire, garde, compteurAvant: String([retire, garde].length), compteurApres: String([garde].length) });
  },
});
