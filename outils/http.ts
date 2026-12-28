import { expect, APIRequestContext, request as playwrightRequest } from '@playwright/test';
import { API_URL } from './env';
import { codeTotpFrais } from './totp';

/**
 * Socle HTTP de la suite : connexion, noms uniques, nettoyage vérifié.
 * Seules la route de connexion et la forme du jeton changent d'une
 * application à l'autre : elles sont dans `jeton()`.
 */

/**
 * Contexte HTTP vers l'API, avec ou sans jeton. API à préfixe (`http://hôte/api/v2`) : la baseURL finit par « / »
 * et les chemins de la suite sont relatifs (`users/login`, pas `/users/login`) ; un chemin qui commence par « / »
 * repart de la racine du site et perd le préfixe.
 */
export async function contexte(jeton?: string): Promise<APIRequestContext> {
  return playwrightRequest.newContext({
    baseURL: API_URL.endsWith('/') ? API_URL : `${API_URL}/`,
    extraHTTPHeaders: { Accept: 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) },
  });
}

/**
 * Jeton neuf pour un compte : chaque appel fait une connexion. Cette fonction ne garde rien. C'est à la fixture
 * de rôle de garder le résultat le temps de sa validité (un jeton par compte et par worker) et de rappeler
 * `jeton()` seulement quand il approche de son expiration : appelée à chaque test, elle atteint vite la limite
 * de débit des connexions.
 * Adapter la route, le champ du code et le champ du jeton à l'application (lus dans l'OpenAPI ou dans
 * l'enregistrement). Double facteur : `totpSecret` vient d'une variable d'environnement, jamais d'un fichier.
 */
export async function jeton(email: string, password: string, totpSecret?: string): Promise<string> {
  const ctx = await contexte();
  // Un code à double facteur ne sert qu'une fois : chaque envoi en tire un neuf.
  const envoyer = async () => {
    const data: Record<string, string> = { email, password };
    if (totpSecret) data.totp_passcode = await codeTotpFrais(totpSecret);
    return ctx.post('users/login', { data });
  };
  let res = await envoyer();
  // Limite de débit des connexions : sur 429, le serveur dit combien attendre (`Retry-After`). On réessaie à cet
  // intervalle tant qu'il rend 429, au plus une minute et demie : c'est la limite du serveur qu'on respecte, pas un
  // nouvel essai du test.
  const attente = Number(res.headers()['retry-after']);
  if (res.status() === 429 && attente > 0 && attente <= 60) {
    await expect.poll(async () => (res = await envoyer()).status(), { intervals: [attente * 1000], timeout: (attente + 30) * 1000 }).not.toBe(429);
  }
  if (res.status() !== 200) throw new Error(`Connexion impossible pour ${email} : ${res.status()}`);
  const { access_token } = await res.json();
  await ctx.dispose();
  return access_token as string;
}

/**
 * Nom unique et lisible : préfixe, horodatage, hasard. Sans tiret (certaines recherches le lisent comme
 * une exclusion). `donnees-restantes.ts` retrouve les données de test par leur horodatage.
 */
export function nomUnique(prefixe: string): string {
  return `${prefixe}${Date.now()}${Math.floor(Math.random() * 1e6)}`;
}

/**
 * Nettoyage vérifié : une suppression en fin de test doit répondre 204 (supprimé) ou 404 (déjà supprimé
 * par le test). Sinon la donnée reste en base : on le dit, au lieu de la laisser en silence.
 */
export async function supprimerOuSignaler(api: APIRequestContext, chemin: string): Promise<void> {
  const res = await api.delete(chemin);
  if (![204, 404].includes(res.status())) {
    throw new Error(`Nettoyage impossible : DELETE ${chemin} → ${res.status()} ${await res.text()}`);
  }
}
