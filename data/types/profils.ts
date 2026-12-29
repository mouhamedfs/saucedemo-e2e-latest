// Généré par `npm run types` depuis data/schemas/ : ne pas modifier à la main.

/**
 * Ce que montre chaque profil défectueux, validé par le client le 28/12/2026.
 */
export interface Profils {
  imageErreur: string;
  lenteur: {
    minimumMs: number;
    maximumMs: number;
  };
  motifPrix: string;
}
