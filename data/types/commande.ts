// Généré par `npm run types` depuis data/schemas/ : ne pas modifier à la main.

export interface Commande {
  acheteur: Acheteur;
  produit: string;
  sousTotal: string;
  taxe: string;
  total: string;
  produitRetire: string;
  produitGarde: string;
}
export interface Acheteur {
  prenom: string;
  nom: string;
  codePostal: string;
}
