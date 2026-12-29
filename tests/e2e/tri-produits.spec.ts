import { test, expect } from '../../fixtures/e2e';

// L'ordre d'arrivée est déjà « Name (A to Z) » : ce tri se vérifie après « Name (Z to A) », sinon il ne prouverait rien.
test('Chaque tri range les produits dans l’ordre choisi, sans en perdre', { tag: ['@pr', '@critique', '@journey-tri-produits'] }, async ({ produits, data, ordres }) => {
  const parNom = (a: { nom: string }, b: { nom: string }) => (a.nom < b.nom ? -1 : 1);
  const tousPresents = async () => expect([...(await produits.lireProduits())].sort(parNom)).toEqual([...data.catalogue.produits].sort(parNom));

  await produits.ouvrir();
  await expect(produits.lignes).toHaveCount(data.catalogue.produits.length);

  await test.step('Name (Z to A)', async () => {
    await produits.trierPar(data.textes.tris.nomDecroissant);
    await expect.poll(() => produits.lireNoms()).toEqual(ordres.nomsDecroissants);
    await tousPresents();
  });

  await test.step('Name (A to Z)', async () => {
    await produits.trierPar(data.textes.tris.nomCroissant);
    await expect.poll(() => produits.lireNoms()).toEqual(ordres.nomsCroissants);
    await tousPresents();
  });

  await test.step('Price (low to high)', async () => {
    await produits.trierPar(data.textes.tris.prixCroissant);
    await expect.poll(() => produits.lirePrix()).toEqual(ordres.prixCroissants);
    await tousPresents();
  });

  await test.step('Price (high to low)', async () => {
    await produits.trierPar(data.textes.tris.prixDecroissant);
    await expect.poll(() => produits.lirePrix()).toEqual(ordres.prixDecroissants);
    await tousPresents();
  });
});
