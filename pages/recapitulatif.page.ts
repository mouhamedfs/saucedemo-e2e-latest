import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class RecapitulatifPage extends BasePage {
  readonly noms: Locator;
  readonly prix: Locator;
  readonly sousTotalText: Locator;
  readonly taxeText: Locator;
  readonly totalText: Locator;
  private readonly terminerButton: Locator;

  constructor(page: Page, name = 'RecapitulatifPage') {
    super(page, name);
    this.noms = page.getByTestId('inventory-item-name');
    this.prix = page.getByTestId('inventory-item-price');
    this.sousTotalText = page.getByTestId('subtotal-label');
    this.taxeText = page.getByTestId('tax-label');
    this.totalText = page.getByTestId('total-label');
    this.terminerButton = page.getByTestId('finish');
  }

  async terminer() {
    await this.terminerButton.click();
  }
}
