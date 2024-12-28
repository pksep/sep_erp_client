import { test, expect } from '@playwright/test';
const FILE_NAME = '1.png';

test.describe.serial('Работа с архивом', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Пароль').fill('54321');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('База файлов').click();
    await expect(page).toHaveURL('/filebase');
  });

  test('Перенос в архив', async ({ page }) => {
    // Проверяем активность вкладки "Все"
    const switcher = page.locator('.type-issue', { hasText: 'Все' });
    const color = await switcher.evaluate(
      el => window.getComputedStyle(el).color
    );
    expect(color).toBe('rgb(0, 0, 0)');
    // Ищем файл в таблице
    await page.getByPlaceholder('Поиск по Наименованию').click();
    await page.getByPlaceholder('Поиск по Наименованию').fill(FILE_NAME);
    await page.getByPlaceholder('Поиск по Наименованию').press('Enter');
    await page.getByText(FILE_NAME, { exact: true }).first().click();
    // await page.locator('input[placeholder="Поиск"]').fill(FILE_NAME);
    // await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);

    // Кликаем по найденному файлу
    // await page.locator('tr td', { hasText: FILE_NAME }).click();
    // await page.waitForTimeout(500);

    // Переносим в архив
    await page.locator('.btn-small', { hasText: 'В архив' }).click();
    await page.locator('.mini-modal', { hasText: 'Подтвердить' }).click();
  });

  test('Восстановление файла из архива', async ({ page }) => {
    await page.route(
      '**/api/documents/param?page=1&ban=true&param=ban&searchString=',
      async route => {
        const response = await route.fetch();
        expect(response.status()).toBe(200);
        await route.fulfill({ response });
      }
    );

    const archiveTab = await page.getByText('Архив').nth(1);
    await archiveTab.click();
    await expect(archiveTab).toHaveCSS('color', 'rgb(12, 64, 221)');
    await page.waitForTimeout(1500);

    await page.getByPlaceholder('Поиск по Наименованию').click();
    await page.getByPlaceholder('Поиск по Наименованию').fill(FILE_NAME);
    await page.getByPlaceholder('Поиск по Наименованию').press('Enter');
    await page.getByRole('cell', { name: 'Примечание' }).click();

    await page.getByText(FILE_NAME, { exact: true }).click();
    await page.waitForTimeout(1500);

    await page.getByRole('cell', { name: FILE_NAME }).first().click();

    await page.waitForTimeout(1500);

    await page.locator('.btn-small', { hasText: 'Вернуть из архива' }).click();
    await page.locator('.mini-modal', { hasText: 'Подтвердить' }).click();
  });
});
