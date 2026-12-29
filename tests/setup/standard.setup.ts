import { existsSync, readFileSync } from 'node:fs';
import { test as setup, expect } from '../../fixtures/e2e';

const SESSION = '.auth/standard.json';
/** La session de l'application est un cookie de 10 minutes : en dessous de 5 minutes, elle se refait. */
const MARGE_SECONDES = 5 * 60;

function encoreValable(): boolean {
  if (!existsSync(SESSION)) return false;
  const { cookies } = JSON.parse(readFileSync(SESSION, 'utf8')) as { cookies: { name: string; expires: number }[] };
  const session = cookies.find((c) => c.name === 'session-username');
  return !!session && session.expires - Date.now() / 1000 > MARGE_SECONDES;
}

setup('session du compte standard', async ({ page, connexion, produits, comptes, data }) => {
  if (encoreValable()) return;
  await connexion.ouvrir();
  await connexion.seConnecter(comptes.standard());
  await expect(produits.titreText).toHaveText(data.textes.titreProduits);
  await page.context().storageState({ path: SESSION });
});
