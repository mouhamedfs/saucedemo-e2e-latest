// Généré par `npm run types` depuis data/schemas/ : ne pas modifier à la main.

export interface Catalogue {
  /**
   * @minItems 1
   */
  produits: Produit[];
}
/**
 * `image` : nom du fichier sans l'empreinte ajoutée à chaque publication du site.
 */
export interface Produit {
  nom: string;
  prix: string;
  description: string;
  image: string;
}
