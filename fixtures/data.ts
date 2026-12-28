import { test as base } from '@playwright/test';
import { chargerData } from '../outils/chargement-data';

/** `image` : nom du fichier sans l'empreinte ajoutée à chaque publication du site. */
export type Produit = { nom: string; prix: string; description: string; image: string };
export type Acheteur = { prenom: string; nom: string; codePostal: string };
export type Textes = {
  titreProduits: string;
  boutonAjouter: string;
  boutonRetirer: string;
  compteBloque: string;
  alerteTri: string;
  commandeTitre: string;
  commandeTexte: string;
  tris: { nomCroissant: string; nomDecroissant: string; prixCroissant: string; prixDecroissant: string };
};

export const lireCatalogue = () => chargerData<{ produits: Produit[] }>('catalogue').produits;

/** Produit du catalogue par son nom : une faute dans data/ casse ici, avec le nom cherché. */
export function produitNomme(nom: string): Produit {
  const produit = lireCatalogue().find((p) => p.nom === nom);
  if (!produit) throw new Error(`Produit absent de data/catalogue.json : ${nom}`);
  return produit;
}

/** Données communes à tous les parcours : le catalogue (dans l'ordre d'arrivée, nom A à Z) et les textes. */
export const test = base.extend<{ catalogue: Produit[]; textes: Textes }>({
  catalogue: async ({}, use) => use(lireCatalogue()),
  textes: async ({}, use) => use(chargerData<Textes>('textes')),
});
