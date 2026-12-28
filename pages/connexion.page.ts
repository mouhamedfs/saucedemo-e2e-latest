import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ConnexionPage extends BasePage {
  private readonly identifiantTextbox: Locator;
  private readonly motDePasseTextbox: Locator;
  readonly connexionButton: Locator;
  readonly erreurText: Locator;

  constructor(page: Page, name = 'ConnexionPage') {
    super(page, name);
    this.identifiantTextbox = page.getByTestId('username');
    this.motDePasseTextbox = page.getByTestId('password');
    this.connexionButton = page.getByTestId('login-button');
    this.erreurText = page.getByTestId('error');
  }

  async ouvrir() {
    await this.page.goto('/');
  }

  async seConnecter(compte: { identifiant: string; motDePasse: string }) {
    await this.identifiantTextbox.fill(compte.identifiant);
    await this.motDePasseTextbox.fill(compte.motDePasse);
    await this.connexionButton.click();
  }
}
