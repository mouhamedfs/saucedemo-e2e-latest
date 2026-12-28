import { test, expect } from '../../fixtures/e2e';

test.describe('Se connecter avec chaque profil et vérifier son comportement', { tag: ['@pr', '@critique', '@journey-connexion-profils'] }, () => {
  // Chaque profil se connecte lui-même : aucune session gardée.
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ connexion }) => {
    await connexion.ouvrir();
  });

  test('standard_user arrive sur la liste des produits', async ({ connexion, produits, comptes, catalogue, textes }) => {
    await connexion.seConnecter(comptes.standard());
    await expect(produits.titreText).toHaveText(textes.titreProduits);
    await expect(produits.lignes).toHaveCount(catalogue.length);
  });

  test('locked_out_user est refusé avec le message du compte bloqué', async ({ connexion, produits, comptes, textes }) => {
    await connexion.seConnecter(comptes['locked-out']());
    await expect(connexion.erreurText).toHaveText(textes.compteBloque);
    await expect(connexion.connexionButton).toBeVisible();
    await expect(produits.titreText).toHaveCount(0);
  });

  test('problem_user voit la même image d’erreur sur tous les produits', async ({ connexion, produits, comptes, catalogue, textes, profils }) => {
    await connexion.seConnecter(comptes.problem());
    await expect(produits.titreText).toHaveText(textes.titreProduits);
    await expect(produits.lignes).toHaveCount(catalogue.length);
    const images = await produits.lireImages();
    expect(images).toHaveLength(catalogue.length);
    expect(images.filter((source) => !source.includes(profils.imageErreur)), 'images autres que l’image d’erreur').toEqual([]);
    expect(new Set(images).size, 'nombre d’images différentes').toBe(1);
  });

  test('performance_glitch_user attend plusieurs secondes la liste des produits', async ({ connexion, produits, comptes, catalogue, textes, profils }) => {
    const depart = Date.now();
    await connexion.seConnecter(comptes['performance-glitch']());
    await expect(produits.lignes).toHaveCount(catalogue.length, { timeout: profils.lenteur.maximumMs });
    const duree = Date.now() - depart;
    await expect(produits.titreText).toHaveText(textes.titreProduits);
    expect(duree, 'durée entre la connexion et la liste, en ms').toBeGreaterThan(profils.lenteur.minimumMs);
  });

  test('error_user voit une alerte quand il trie', async ({ connexion, produits, comptes, catalogue, textes }) => {
    await connexion.seConnecter(comptes.error());
    await expect(produits.titreText).toHaveText(textes.titreProduits);
    await expect(produits.lignes).toHaveCount(catalogue.length);
    await produits.trierPar(textes.tris.nomDecroissant);
    await expect.poll(() => produits.alertes).toEqual([textes.alerteTri]);
  });

  test('visual_user voit des prix qui ne sont pas ceux du catalogue', async ({ connexion, produits, comptes, catalogue, textes, profils }) => {
    await connexion.seConnecter(comptes.visual());
    await expect(produits.titreText).toHaveText(textes.titreProduits);
    await expect(produits.lignes).toHaveCount(catalogue.length);
    const affiches = await produits.lireProduits();
    expect(affiches.map((p) => p.nom)).toEqual(catalogue.map((p) => p.nom));
    // Les prix sont tirés au hasard à chaque chargement : aucun n'est figé. L'un d'eux peut tomber par hasard sur le vrai
    // prix (vu une fois sur 12 chargements) : un seul est donc toléré.
    for (const { nom, prix } of affiches) expect(prix, `prix affiché de ${nom}`).toMatch(new RegExp(profils.motifPrix));
    const faux = affiches.filter((p, i) => p.prix !== catalogue[i].prix);
    expect(faux.length, 'nombre de prix différents du catalogue').toBeGreaterThanOrEqual(catalogue.length - 1);
  });
});
