import { existsSync } from 'node:fs';

// .env en local (ignoré par Git) ; en CI, les secrets de la CI.
if (existsSync('.env')) process.loadEnvFile('.env');

/** Variable obligatoire : la suite refuse de partir sans elle, avec un message clair. */
export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d'environnement manquante : ${name} (voir .env.example).`);
  return value;
}

export const BASE_URL = requiredEnv('BASE_URL');
export const API_URL = BASE_URL;

/** Comptes de test par rôle, lus à l'usage (jamais au chargement : un rôle inutilisé n'exige rien). */
export const comptes = {
  "standard": () => ({ identifiant: requiredEnv('SAUCE_STANDARD_USER'), motDePasse: requiredEnv('SAUCE_PASSWORD') }),
  "locked-out": () => ({ identifiant: requiredEnv('SAUCE_LOCKED_OUT_USER'), motDePasse: requiredEnv('SAUCE_PASSWORD') }),
  "problem": () => ({ identifiant: requiredEnv('SAUCE_PROBLEM_USER'), motDePasse: requiredEnv('SAUCE_PASSWORD') }),
  "performance-glitch": () => ({ identifiant: requiredEnv('SAUCE_PERFORMANCE_GLITCH_USER'), motDePasse: requiredEnv('SAUCE_PASSWORD') }),
  "error": () => ({ identifiant: requiredEnv('SAUCE_ERROR_USER'), motDePasse: requiredEnv('SAUCE_PASSWORD') }),
  "visual": () => ({ identifiant: requiredEnv('SAUCE_VISUAL_USER'), motDePasse: requiredEnv('SAUCE_PASSWORD') }),
};
