import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ConfirmationPage extends BasePage {
  readonly titreText: Locator;
  readonly messageText: Locator;

  constructor(page: Page, name = 'ConfirmationPage') {
    super(page, name);
    this.titreText = page.getByTestId('complete-header');
    this.messageText = page.getByTestId('complete-text');
  }
}
