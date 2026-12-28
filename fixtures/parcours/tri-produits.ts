import { test as base } from '@playwright/test';
import { lireCatalogue } from '../data';

const montant = (prix: string) => Number(prix.replace('$', ''));

/**
 * Ordres attendus, calculés depuis data/catalogue.json et jamais lus à l'écran. Deux produits ont le même prix :
 * pour un tri par prix, seule la suite des prix est imposée, pas l'ordre des deux ex æquo.
 */
export type OrdresAttendus = { nomsCroissants: string[]; nomsDecroissants: string[]; prixCroissants: string[]; prixDecroissants: string[] };

export const test = base.extend<{ ordres: OrdresAttendus }>({
  ordres: async ({}, use) => {
    const noms = lireCatalogue().map((p) => p.nom).sort();
    const prix = lireCatalogue().map((p) => p.prix).sort((a, b) => montant(a) - montant(b));
    await use({ nomsCroissants: noms, nomsDecroissants: [...noms].reverse(), prixCroissants: prix, prixDecroissants: [...prix].reverse() });
  },
});
