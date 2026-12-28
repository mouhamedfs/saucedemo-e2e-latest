import { defineConfig } from '@playwright/test';
import { BASE_URL } from './outils/env';

/**
 * Suite SauceDemo. Aucun retry : un test instable se répare ou part en test.fixme. En parallèle :
 * `workers: 1` seulement pour un constat cité (défaut de l'application), jamais sur un seul projet.
 * Le rapport JSON (rapports/report.json) sert à l'envoi des runs et aux contrôles de livraison.
 */
export default defineConfig({
  testDir: './tests',
  retries: 0,
  // Le rapport dit quel commit il a joué : la restitution refuse un rapport sans commit, ou d'un autre commit.
  captureGitInfo: { commit: true },
  fullyParallel: true,
  reporter: [['html', { open: 'never' }], ['allure-playwright', { resultsDir: 'allure-results' }], ['json', { outputFile: 'rapports/report.json' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    // Validation du chemin par le client : VIDEO_CHEMIN=on filme chaque test (premier passage du parcours).
    video: process.env.VIDEO_CHEMIN === 'on' ? 'on' : 'off',
    testIdAttribute: 'data-test',
    locale: 'en-US',
  },
  projects: [
    // Connexion une fois par rôle (tests/setup/<rôle>.setup.ts), session dans .auth/ (ignoré par Git). Sur un refus
    // 429, outils/http.ts attend la fin de la limite (jusqu'à 90 s) : le délai du projet le couvre, avec une marge.
    { name: 'setup', testMatch: /.*\.setup\.ts/, timeout: 180_000 },
    { name: 'e2e', testDir: './tests/e2e', dependencies: ['setup'], use: { storageState: '.auth/standard.json' } },
  ],
});
