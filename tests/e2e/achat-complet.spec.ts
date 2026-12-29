import { test, expect } from '../../fixtures/e2e';

test('Acheter un produit, du panier à la confirmation', { tag: ['@pr', '@critique', '@journey-achat-complet'] }, async ({ produits, panier, informations, recapitulatif, confirmation, achat, data }) => {
  await test.step('Ajouter un produit au panier', async () => {
    await produits.ouvrir();
    await produits.ajouterAuPanier(achat.produit.nom);
    await expect(produits.compteurPanierText).toHaveText(achat.compteur);
  });

  await test.step('Ouvrir le panier', async () => {
    await produits.ouvrirPanier();
    await expect(panier.noms).toHaveText([achat.produit.nom]);
    await expect(panier.prix).toHaveText([achat.produit.prix]);
  });

  await test.step('Saisir ses informations', async () => {
    await panier.commander();
    await informations.saisir(achat.acheteur);
    await informations.continuer();
  });

  await test.step('Vérifier le récapitulatif', async () => {
    await expect(recapitulatif.noms).toHaveText([achat.produit.nom]);
    await expect(recapitulatif.prix).toHaveText([achat.produit.prix]);
    await expect(recapitulatif.sousTotalText).toHaveText(achat.sousTotal);
    await expect(recapitulatif.taxeText).toHaveText(achat.taxe);
    await expect(recapitulatif.totalText).toHaveText(achat.total);
  });

  await test.step('Terminer la commande', async () => {
    await recapitulatif.terminer();
    await expect(confirmation.titreText).toHaveText(data.textes.commandeTitre);
    await expect(confirmation.messageText).toHaveText(data.textes.commandeTexte);
  });
});
