import { Expect, Page } from '@playwright/test';

// test('Авторизация', async ({ page }) => {
//   await page.goto('/');

//   await checkResponseStatus(page, '/api/users/data/true', 200);
//   await page.waitForSelector('#tabel');

//   await page.getByLabel('Пароль').fill('54321');
//   await page.getByRole('button', { name: 'Войти' }).click();

//   await checkResponseStatus(page, '/api/auth/login', 201);
//   await checkResponseStatus(page, '/api/issue', 200);
//   await checkResponseStatus(
//     page,
//     '/api/operation/typeoperation/static/metall',
//     200
//   );

//   await page.waitForLoadState('domcontentloaded');
// });

import { test as setup, expect } from '@playwright/test';
import { checkResponseStatus } from './Launch into production/utils/functions';
import path from 'path';

const authFile = path.join(__dirname, './user.json');

setup('authenticate', async ({ page }) => {
  await page.goto('/');

  await checkResponseStatus(page, '/api/users/data/true', 200);
  await page.waitForSelector('#tabel');
  await page.getByLabel('Пароль').fill('54321');
  await page.getByRole('button', { name: 'Войти' }).click();

  await checkResponseStatus(page, '/api/auth/login', 201);
  await checkResponseStatus(page, '/api/issue', 200);
  await checkResponseStatus(
    page,
    '/api/operation/typeoperation/static/metall',
    200
  );

  await page.waitForLoadState('domcontentloaded');

  await page.context().storageState({ path: authFile });
});
