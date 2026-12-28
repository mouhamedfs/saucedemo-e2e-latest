import { test as base } from '@playwright/test';
import { chargerData } from '../../outils/chargement-data';
import { Acheteur, Produit, produitNomme } from '../data';

export type Achat = { acheteur: Acheteur; produit: Produit; sousTotal: string; taxe: string; total: string; compteur: string };

export const test = base.extend<{ achat: Achat }>({
  achat: async ({}, use) => {
    const d = chargerData<{ acheteur: Acheteur; produit: string; sousTotal: string; taxe: string; total: string }>('commande');
    await use({ acheteur: d.acheteur, produit: produitNomme(d.produit), sousTotal: d.sousTotal, taxe: d.taxe, total: d.total, compteur: String([d.produit].length) });
  },
});
