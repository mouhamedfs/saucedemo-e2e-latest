import { test as base } from '@playwright/test';
import { chargerData } from '../../outils/chargement-data';

export type Profils = { imageErreur: string; motifPrix: string; lenteur: { minimumMs: number; maximumMs: number } };

/** Ce que montre chaque profil défectueux, validé par le client le 28/12/2026. */
export const test = base.extend<{ profils: Profils }>({
  profils: async ({}, use) => use(chargerData<Profils>('profils')),
});
