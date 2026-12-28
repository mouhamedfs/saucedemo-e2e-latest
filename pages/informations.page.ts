import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class InformationsPage extends BasePage {
  private readonly prenomTextbox: Locator;
  private readonly nomTextbox: Locator;
  private readonly codePostalTextbox: Locator;
  private readonly continuerButton: Locator;

  constructor(page: Page, name = 'InformationsPage') {
    super(page, name);
    this.prenomTextbox = page.getByTestId('firstName');
    this.nomTextbox = page.getByTestId('lastName');
    this.codePostalTextbox = page.getByTestId('postalCode');
    this.continuerButton = page.getByTestId('continue');
  }

  async saisir(acheteur: { prenom: string; nom: string; codePostal: string }) {
    await this.prenomTextbox.fill(acheteur.prenom);
    await this.nomTextbox.fill(acheteur.nom);
    await this.codePostalTextbox.fill(acheteur.codePostal);
  }

  async continuer() {
    await this.continuerButton.click();
  }
}
