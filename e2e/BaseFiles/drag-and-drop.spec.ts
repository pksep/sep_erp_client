import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test.describe('Base-file-edit', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Пароль').fill('54321');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('База файлов').click();
  });

  test('Загрузка через drag and drop', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');
  });
});
