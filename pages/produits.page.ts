import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProduitsPage extends BasePage {
  readonly titreText: Locator;
  readonly lignes: Locator;
  readonly compteurPanierText: Locator;
  private readonly noms: Locator;
  private readonly prix: Locator;
  private readonly images: Locator;
  private readonly triSelect: Locator;
  private readonly panierLink: Locator;
  /** Textes des alertes du navigateur, dans l'ordre d'arrivée ; chaque alerte est fermée. */
  readonly alertes: string[] = [];

  constructor(page: Page, name = 'ProduitsPage') {
    super(page, name);
    this.titreText = page.getByTestId('title');
    this.lignes = page.getByTestId('inventory-item');
    this.compteurPanierText = page.getByTestId('shopping-cart-badge');
    this.noms = this.lignes.getByTestId('inventory-item-name');
    this.prix = this.lignes.getByTestId('inventory-item-price');
    this.images = this.lignes.getByRole('img');
    this.triSelect = page.getByTestId('product-sort-container');
    this.panierLink = page.getByTestId('shopping-cart-link');
    page.on('dialog', async (alerte) => {
      this.alertes.push(alerte.message());
      await alerte.dismiss();
    });
  }

  async ouvrir() {
    await this.page.goto('/inventory.html');
  }

  /** Bouton d'un produit, retrouvé par le nom affiché sur sa ligne (« Add to cart » ou « Remove »). */
  bouton(produit: string): Locator {
    return this.ligne(produit).getByRole('button', { name: /^(add to cart|remove)$/i });
  }

  private ligne(produit: string): Locator {
    return this.lignes.filter({ has: this.page.getByText(produit, { exact: true }) });
  }

  async ajouterAuPanier(produit: string) {
    await this.bouton(produit).click();
  }

  async trierPar(libelle: string) {
    await this.triSelect.selectOption({ label: libelle });
  }

  async ouvrirPanier() {
    await this.panierLink.click();
  }

  /** Nom et prix de chaque ligne, dans l'ordre affiché : le prix est lu sur la ligne de son produit. */
  async lireProduits(): Promise<{ nom: string; prix: string }[]> {
    return this.lignes.evaluateAll((lignes) =>
      lignes.map((ligne) => ({
        nom: ligne.querySelector('[data-test="inventory-item-name"]')?.textContent ?? '',
        prix: ligne.querySelector('[data-test="inventory-item-price"]')?.textContent ?? '',
      })),
    );
  }

  async lireNoms(): Promise<string[]> {
    return this.noms.allTextContents();
  }

  async lirePrix(): Promise<string[]> {
    return this.prix.allTextContents();
  }

  async lireImages(): Promise<string[]> {
    return this.images.evaluateAll((images) => images.map((image) => image.getAttribute('src') ?? ''));
  }
}
