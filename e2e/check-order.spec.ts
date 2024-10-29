import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.route('**/api/users/data/true', route => {
    route.continue();
  });

  await page.goto('/');

  const response = await page.waitForResponse('**/api/users/data/true', {
    timeout: 2000
  });

  expect(response.status()).toBe(200);

  await page.getByText('Пароль').click();
  await page.getByLabel('Пароль').click();
  await page.getByLabel('Пароль').fill('54321');

  await page.route('**/api/auth/login', route => {
    route.continue();
  });

  await page.getByRole('button', { name: 'Войти' }).click();

  const responseAuth = await page.waitForResponse('**/api/auth/login', {
    timeout: 2000
  });

  console.log('responseAuth: ', await responseAuth.json());

  await page.waitForTimeout(2000);

  await page.locator('li').filter({ hasText: 'Склад' }).click();

  await page.route('**/api/assemble/asstoplan', route => {
    route.continue();
  });

  await page.getByText('Комплектация сборок на план').click();

  const res = await page.waitForResponse('**/api/assemble/asstoplan', {
    timeout: 2000
  });
  expect(res.status()).toBe(201);

  await page.waitForTimeout(1000);

  await page.route('**/api/cbed/one', route => {
    route.continue();
  });
  await page.route('**/api/cbed/getinclude/*', route => {
    route.continue();
  });

  await page
    .getByRole('row', { name: '1 117-000' })
    .getByRole('img')
    .first()
    .click();

  const resGetOne = await page.waitForResponse('**/api/cbed/one');
  expect(resGetOne.status()).toBe(201);

  await page.waitForTimeout(3000);
});
