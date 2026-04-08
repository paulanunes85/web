import type { Page, Locator } from '@playwright/test';

export class RegisterPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly displayNameInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.displayNameInput = page.getByLabel(/display name|name/i);
    this.submitButton = page.getByRole('button', {
      name: /register|sign up|create account/i,
    });
  }

  async goto() {
    await this.page.goto('/register');
  }

  async register(email: string, password: string, displayName: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.displayNameInput.fill(displayName);
    await this.submitButton.click();
  }
}
