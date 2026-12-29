import type { Donnees } from './chargement-data';

export type Produit = Donnees['catalogue']['produits'][number];

/** Produit du catalogue par son nom : une faute dans data/ casse ici, avec le nom cherché. */
export function produitNomme(produits: readonly Produit[], nom: string): Produit {
  const produit = produits.find((p) => p.nom === nom);
  if (!produit) throw new Error(`Produit absent de data/catalogue.json : ${nom}`);
  return produit;
}
