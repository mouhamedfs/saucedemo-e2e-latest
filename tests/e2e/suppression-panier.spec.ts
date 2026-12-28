import { test, expect } from '../../fixtures/e2e';

test('Supprimer un produit du panier garde l’autre', { tag: ['@pr', '@critique', '@journey-suppression-panier'] }, async ({ produits, panier, suppression }) => {
  await test.step('Ajouter deux produits au panier', async () => {
    await produits.ouvrir();
    await produits.ajouterAuPanier(suppression.retire.nom);
    await produits.ajouterAuPanier(suppression.garde.nom);
    await expect(produits.compteurPanierText).toHaveText(suppression.compteurAvant);
  });

  await test.step('Ouvrir le panier', async () => {
    await produits.ouvrirPanier();
    await expect(panier.noms).toHaveText([suppression.retire.nom, suppression.garde.nom]);
  });

  await test.step('Retirer l’un des deux', async () => {
    await panier.retirer(suppression.retire.nom);
    await expect(panier.noms).toHaveText([suppression.garde.nom]);
    await expect(panier.prix).toHaveText([suppression.garde.prix]);
    await expect(panier.compteurPanierText).toHaveText(suppression.compteurApres);
  });

  await test.step('Le panier reste juste après un rechargement', async () => {
    await panier.recharger();
    await expect(panier.noms).toHaveText([suppression.garde.nom]);
    await expect(panier.prix).toHaveText([suppression.garde.prix]);
    await expect(panier.compteurPanierText).toHaveText(suppression.compteurApres);
  });
});
