import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class PanierPage extends BasePage {
  readonly noms: Locator;
  readonly prix: Locator;
  readonly compteurPanierText: Locator;
  private readonly lignes: Locator;
  private readonly commanderButton: Locator;

  constructor(page: Page, name = 'PanierPage') {
    super(page, name);
    this.lignes = page.getByTestId('inventory-item');
    this.noms = this.lignes.getByTestId('inventory-item-name');
    this.prix = this.lignes.getByTestId('inventory-item-price');
    this.compteurPanierText = page.getByTestId('shopping-cart-badge');
    this.commanderButton = page.getByTestId('checkout');
  }

  async retirer(produit: string) {
    await this.lignes.filter({ hasText: produit }).getByRole('button', { name: 'Remove' }).click();
  }

  async commander() {
    await this.commanderButton.click();
  }

  async recharger() {
    await this.page.reload();
  }
}
