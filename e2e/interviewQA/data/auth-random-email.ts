import { Page, expect } from 'playwright/test';

class AuthRandomEmail {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('https://gymlog.ru/');
  }

  async registrationButtonClick() {
    await this.page
      .locator('.registration-button', { hasText: 'Регистрация' })
      .click();
  }

  async inputRandomEmailAndRegistation(randomEmail) {
    const placeholder = this.page.locator('input[type="text"]');
    await placeholder.scrollIntoViewIfNeeded();
    await placeholder.fill(randomEmail);
    await placeholder.press('Enter');
  }

  async checkingPage() {
    await expect(this.page).toHaveURL(/https:\/\/gymlog\.ru\/profile\/\d+/);
    await this.page.getByRole('list', { name: 'Мой Профиль' }).isVisible();
  }
}
