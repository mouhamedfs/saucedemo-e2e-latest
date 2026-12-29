// Généré par `npm run types` depuis data/schemas/ : ne pas modifier à la main.
import type { Catalogue } from './catalogue';
import type { Commande } from './commande';
import type { Profils } from './profils';
import type { Textes } from './textes';

/** Chaque jeu de données (`data/<domaine>.json`) et son type. */
export interface Domaines {
  catalogue: Catalogue;
  commande: Commande;
  profils: Profils;
  textes: Textes;
}

export const DOMAINES = ['catalogue', 'commande', 'profils', 'textes'] as const;
