import { test as base } from '../data';

const montant = (prix: string) => Number(prix.replace('$', ''));

/**
 * Ordres attendus, calculés depuis data/catalogue.json et jamais lus à l'écran. Deux produits ont le même prix :
 * pour un tri par prix, seule la suite des prix est imposée, pas l'ordre des deux ex æquo.
 */
export type OrdresAttendus = { nomsCroissants: string[]; nomsDecroissants: string[]; prixCroissants: string[]; prixDecroissants: string[] };

export const test = base.extend<{ ordres: OrdresAttendus }>({
  ordres: async ({ data }, use) => {
    const { produits } = data.catalogue;
    const noms = produits.map((p) => p.nom).sort();
    const prix = produits.map((p) => p.prix).sort((a, b) => montant(a) - montant(b));
    await use({ nomsCroissants: noms, nomsDecroissants: [...noms].reverse(), prixCroissants: prix, prixDecroissants: [...prix].reverse() });
  },
});
