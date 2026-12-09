import { expect, type Locator, type Page } from '@playwright/test';

import type { LoginCredentials } from '../../data/users/test-user';
import { BasePage } from '../basePage';

export class LoginPage extends BasePage {
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;
  private readonly profileEmail: Locator;

  constructor(page: Page) {
    super(page, '/login.html');

    this.emailInput = page.getByTestId('email-input');
    this.passwordInput = page.getByTestId('password-input');
    this.submitButton = page.getByTestId('login-submit-btn');
    this.profileEmail = page.getByTestId('email-value');
  }

  async login(credentials: LoginCredentials): Promise<void> {
    await this.emailInput.fill(credentials.email);
    await this.passwordInput.fill(credentials.password);
    await this.submitButton.click();
  }

  async checkLoginToApp(expectedEmail: string): Promise<void> {
    await expect(this.page).toHaveURL((url) => url.pathname === '/profile.html');
    await expect(this.profileEmail).toBeVisible();
    await expect(this.profileEmail).toHaveText(expectedEmail);
  }
}
