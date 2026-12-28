import { test, expect } from '../../fixtures/e2e';

test('La liste montre les produits du catalogue, et chacun s’ajoute au panier', { tag: ['@pr', '@critique', '@journey-liste-produits'] }, async ({ produits, catalogue, textes }) => {
  await test.step('Ouvrir la liste des produits', async () => {
    await produits.ouvrir();
    await expect(produits.titreText).toHaveText(textes.titreProduits);
  });

  await test.step('Vérifier le nom, le prix, la description et l’image de chaque produit', async () => {
    await expect.poll(() => produits.lireProduits()).toEqual(catalogue);
    for (const produit of catalogue) await expect(produits.image(produit.nom)).toBeVisible();
  });

  await test.step('Cliquer sur « Add to cart » pour chaque produit', async () => {
    await expect(produits.compteurPanierText).toHaveCount(0);
    for (const [index, produit] of catalogue.entries()) {
      await expect(produits.bouton(produit.nom)).toHaveText(textes.boutonAjouter);
      await produits.ajouterAuPanier(produit.nom);
      await expect(produits.bouton(produit.nom)).toHaveText(textes.boutonRetirer);
      await expect(produits.compteurPanierText).toHaveText(String(index + 1));
    }
  });
});
