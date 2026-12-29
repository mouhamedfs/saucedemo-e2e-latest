import { test, expect } from '../../fixtures/e2e';

test.describe('Se connecter avec chaque profil et vérifier son comportement', { tag: ['@pr', '@critique', '@journey-connexion-profils'] }, () => {
  // Chaque profil se connecte lui-même : aucune session gardée.
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ connexion }) => {
    await connexion.ouvrir();
  });

  test('standard_user arrive sur la liste des produits', async ({ connexion, produits, comptes, data }) => {
    await connexion.seConnecter(comptes.standard());
    await expect(produits.titreText).toHaveText(data.textes.titreProduits);
    await expect(produits.lignes).toHaveCount(data.catalogue.produits.length);
  });

  test('locked_out_user est refusé avec le message du compte bloqué', async ({ connexion, produits, comptes, data }) => {
    await connexion.seConnecter(comptes['locked-out']());
    await expect(connexion.erreurText).toHaveText(data.textes.compteBloque);
    await expect(connexion.connexionButton).toBeVisible();
    await expect(produits.titreText).toHaveCount(0);
  });

  test('problem_user voit la même image d’erreur sur tous les produits', async ({ connexion, produits, comptes, data }) => {
    await connexion.seConnecter(comptes.problem());
    await expect(produits.titreText).toHaveText(data.textes.titreProduits);
    await expect(produits.lignes).toHaveCount(data.catalogue.produits.length);
    const images = await produits.lireImages();
    expect(images).toHaveLength(data.catalogue.produits.length);
    expect(images.filter((source) => !source.includes(data.profils.imageErreur)), 'images autres que l’image d’erreur').toEqual([]);
    expect(new Set(images).size, 'nombre d’images différentes').toBe(1);
  });

  test('performance_glitch_user attend plusieurs secondes la liste des produits', async ({ connexion, produits, comptes, data }) => {
    const depart = Date.now();
    await connexion.seConnecter(comptes['performance-glitch']());
    await expect(produits.lignes).toHaveCount(data.catalogue.produits.length, { timeout: data.profils.lenteur.maximumMs });
    const duree = Date.now() - depart;
    await expect(produits.titreText).toHaveText(data.textes.titreProduits);
    expect(duree, 'durée entre la connexion et la liste, en ms').toBeGreaterThan(data.profils.lenteur.minimumMs);
  });

  test('error_user voit une alerte quand il trie', async ({ connexion, produits, comptes, data }) => {
    await connexion.seConnecter(comptes.error());
    await expect(produits.titreText).toHaveText(data.textes.titreProduits);
    await expect(produits.lignes).toHaveCount(data.catalogue.produits.length);
    await produits.trierPar(data.textes.tris.nomDecroissant);
    await expect.poll(() => produits.alertes).toEqual([data.textes.alerteTri]);
  });

  test('visual_user voit des prix qui ne sont pas ceux du catalogue', async ({ connexion, produits, comptes, data }) => {
    await connexion.seConnecter(comptes.visual());
    await expect(produits.titreText).toHaveText(data.textes.titreProduits);
    await expect(produits.lignes).toHaveCount(data.catalogue.produits.length);
    const affiches = await produits.lireProduits();
    expect(affiches.map((p) => p.nom)).toEqual(data.catalogue.produits.map((p) => p.nom));
    // Les prix sont tirés au hasard à chaque chargement : aucun n'est figé. L'un d'eux peut tomber par hasard sur le vrai
    // prix (vu une fois sur 12 chargements) : un seul est donc toléré.
    for (const { nom, prix } of affiches) expect(prix, `prix affiché de ${nom}`).toMatch(new RegExp(data.profils.motifPrix));
    const faux = affiches.filter((p, i) => p.prix !== data.catalogue.produits[i].prix);
    expect(faux.length, 'nombre de prix différents du catalogue').toBeGreaterThanOrEqual(data.catalogue.produits.length - 1);
  });
});
