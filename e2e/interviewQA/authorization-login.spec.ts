import { expect, test } from 'playwright/test';
import { faker } from '@faker-js/faker'; // Импортируем faker

function generateRandomEmail() {
  return faker.internet.email(); // Генерируем случайный адрес электронной почты
}

const AuthRandomEmail = require('./data/auth-random-email');
test.setTimeout(10000);
test.describe('Регистрация нового пользователя и вход в систему', () => {
  test.only('Регистрация нового пользователя и вход в систему', async ({
    page
  }) => {
    await page.goto('https://gymlog.ru/');
    await page
      .locator('.registration-button', { hasText: 'Регистрация' })
      .click();

    const randomEmail = generateRandomEmail();
    console.log(randomEmail);

    const placeholder = page.locator('input[type="text"]');
    await placeholder.scrollIntoViewIfNeeded();
    await placeholder.fill(randomEmail);
    await placeholder.press('Enter');

    await expect(page).toHaveURL(/https:\/\/gymlog\.ru\/profile\/\d+/);
    await page.getByRole('list', { name: 'Мой Профиль' }).isVisible();
  });

  test('Сокращение кода примера выше', async ({ page }) => {
    const authRandomEmail = new AuthRandomEmail(page);
    const randomEmail = generateRandomEmail();
    console.log(randomEmail);

    await authRandomEmail.open();

    await authRandomEmail.registrationButtonClick();

    await authRandomEmail.inputRandomEmailAndRegistation(randomEmail);

    await authRandomEmail.checkingPage();
  });
});
